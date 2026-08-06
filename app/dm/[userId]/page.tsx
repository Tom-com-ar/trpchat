'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { trpc } from '../../../trpc/client';
import ReactMarkdown from 'react-markdown';

let audioCtx: AudioContext | null = null;

function getAudioCtx() {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  return audioCtx;
}

function playNotificationSound() {
  try {
    const ctx = getAudioCtx();
    fetch('/beep.wav')
      .then(res => res.arrayBuffer())
      .then(buf => ctx.decodeAudioData(buf))
      .then(decoded => {
        const source = ctx.createBufferSource();
        source.buffer = decoded;
        source.connect(ctx.destination);
        source.start();
      })
      .catch(e => console.error('Sound error:', e));
  } catch (e) {
    console.error('Sound error:', e);
  }
}

export default function PrivateChatPage() {
  const [user, setUser] = useState<any>(null);
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const lastMsgIdRef = useRef<string>('');
  const router = useRouter();
  const params = useParams();
  const receiverId = params.userId as string;
  const utils = trpc.useUtils();

  const { data: users } = trpc.user.getAll.useQuery();
  const receiverUser = users?.find((u: any) => u.id === receiverId);

  const { data: messages } = trpc.message.getPrivateMessages.useQuery(
    { receiverId },
    { refetchInterval: 1000 }
  );

  const sendMessage = trpc.message.sendPrivateMessage.useMutation({
    onSuccess: () => {
      setMessage('');
      utils.message.getPrivateMessages.invalidate({ receiverId });
    },
  });

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) {
      router.push('/');
    } else {
      setUser(JSON.parse(stored));
    }
  }, [router]);

  useEffect(() => {
    if (messages && messages.length > 0) {
      const latestMsg = messages[messages.length - 1];
      if (lastMsgIdRef.current && latestMsg.id !== lastMsgIdRef.current) {
        if (latestMsg.senderId !== user?.id) {
          playNotificationSound();
        }
      }
      lastMsgIdRef.current = latestMsg.id;
    }
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, user?.id]);

  const wrapText = (before: string, after: string) => {
    const input = inputRef.current;
    if (!input) return;

    const start = input.selectionStart;
    const end = input.selectionEnd;
    const selectedText = message.substring(start, end);

    if (selectedText) {
      const newText =
        message.substring(0, start) +
        before +
        selectedText +
        after +
        message.substring(end);
      setMessage(newText);
    } else {
      const newText =
        message.substring(0, start) +
        before +
        'texto' +
        after +
        message.substring(end);
      setMessage(newText);
      setTimeout(() => {
        input.selectionStart = start + before.length;
        input.selectionEnd = start + before.length + 5;
        input.focus();
      }, 0);
    }
  };

  const wrapLine = (prefix: string) => {
    const input = inputRef.current;
    if (!input) return;

    const start = input.selectionStart;
    const newText = message.substring(0, start) + prefix + message.substring(start);
    setMessage(newText);
    setTimeout(() => {
      input.selectionStart = start + prefix.length;
      input.selectionEnd = start + prefix.length;
      input.focus();
    }, 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      if (e.shiftKey) {
        return;
      } else {
        e.preventDefault();
        if (message.trim()) {
          sendMessage.mutate({
            receiverId,
            content: message.trim(),
          });
        }
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    sendMessage.mutate({
      receiverId,
      content: message.trim(),
    });
  };

  if (!user) return null;

  return (
    <div className="h-screen flex flex-col">
      <div className="bg-white shadow p-4 flex items-center gap-4">
        <button
          onClick={() => router.push('/dm')}
          className="text-blue-500 hover:text-blue-700"
        >
          ← Volver
        </button>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-bold">
            {receiverUser?.avatar ? (
              <img
                src={receiverUser.avatar}
                alt={receiverUser.displayName || receiverUser.username}
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              (receiverUser?.displayName || receiverUser?.username || '?')[0].toUpperCase()
            )}
          </div>
          <div>
            <h1 className="font-bold text-gray-800">
              {receiverUser?.displayName || receiverUser?.username || 'Usuario'}
            </h1>
            <p className="text-xs text-gray-400">Chat privado</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {!messages || messages.length === 0 ? (
          <div className="text-center text-gray-400 mt-10">
            No hay mensajes. Escribi el primero!
          </div>
        ) : (
          messages.map((msg: any) => {
            const isOwn = msg.senderId === user.id;
            return (
              <div
                key={msg.id}
                className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[70%] rounded-lg p-3 ${
                    isOwn
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-800'
                  }`}
                >
                  <div className="break-words whitespace-pre-wrap prose prose-sm max-w-none">
                    <ReactMarkdown
                      components={{
                        code: ({ children, ...props }) => (
                          <code
                            className="bg-gray-300 text-gray-900 px-1 py-0.5 rounded text-xs"
                            {...props}
                          >
                            {children}
                          </code>
                        ),
                        pre: ({ children, ...props }) => (
                          <pre
                            className="bg-gray-300 text-gray-900 p-2 rounded text-xs overflow-x-auto my-1"
                            {...props}
                          >
                            {children}
                          </pre>
                        ),
                        strong: ({ children, ...props }) => (
                          <strong className="font-bold" {...props}>
                            {children}
                          </strong>
                        ),
                        em: ({ children, ...props }) => (
                          <em className="italic" {...props}>
                            {children}
                          </em>
                        ),
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                  <div
                    className={`text-xs mt-1 ${
                      isOwn ? 'text-blue-100' : 'text-gray-400'
                    }`}
                  >
                    {new Date(msg.createdAt).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t">
        <div className="flex gap-1 mb-2 flex-wrap">
          <button
            type="button"
            onClick={() => wrapText('**', '**')}
            className="px-3 py-1 text-sm font-bold text-gray-700 bg-gray-200 rounded hover:bg-gray-300"
            title="Negrita"
          >
            B
          </button>
          <button
            type="button"
            onClick={() => wrapText('*', '*')}
            className="px-3 py-1 text-sm italic text-gray-700 bg-gray-200 rounded hover:bg-gray-300"
            title="Cursiva"
          >
            I
          </button>
          <button
            type="button"
            onClick={() => wrapText('`', '`')}
            className="px-3 py-1 text-sm font-mono text-gray-700 bg-gray-200 rounded hover:bg-gray-300"
            title="Codigo"
          >
            {'</>'}
          </button>
          <button
            type="button"
            onClick={() => wrapText('**_', '_**')}
            className="px-3 py-1 text-sm font-bold italic text-gray-700 bg-gray-200 rounded hover:bg-gray-300"
            title="Negrita y cursiva"
          >
            B/I
          </button>
          <button
            type="button"
            onClick={() => wrapLine('> ')}
            className="px-3 py-1 text-sm text-gray-700 bg-gray-200 rounded hover:bg-gray-300"
            title="Cita"
          >
            ❝
          </button>
          <button
            type="button"
            onClick={() => wrapLine('- ')}
            className="px-3 py-1 text-sm text-gray-700 bg-gray-200 rounded hover:bg-gray-300"
            title="Lista"
          >
            ☰
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <textarea
            ref={inputRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escribe un mensaje privado... (Enter para enviar, Shift+Enter nueva linea)"
            rows={2}
            className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 resize-none"
            disabled={sendMessage.isPending}
          />
          <button
            type="submit"
            disabled={sendMessage.isPending || !message.trim()}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 self-end"
          >
            {sendMessage.isPending ? '...' : 'Enviar'}
          </button>
        </form>
      </div>
    </div>
  );
}