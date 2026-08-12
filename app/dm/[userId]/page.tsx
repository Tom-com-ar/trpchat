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

  const receiverName = receiverUser?.displayName || receiverUser?.username || 'Usuario';
  const receiverInitial = receiverName[0]?.toUpperCase() || '?';
  const toolBtn =
    'flex items-center justify-center w-8 h-8 text-sm font-semibold text-slate-500 bg-slate-100 rounded-lg hover:bg-brand-100 hover:text-brand-600 transition-colors';

  return (
    <div className="h-screen flex flex-col">
      <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200/70 px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/dm')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 rounded-lg hover:bg-slate-100 hover:text-brand-600 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Volver
          </button>
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white font-bold shadow-sm">
                {receiverUser?.avatar ? (
                  <img
                    src={receiverUser.avatar}
                    alt={receiverName}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  receiverInitial
                )}
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white"></span>
            </div>
            <div>
              <h1 className="font-bold text-slate-900 leading-tight">{receiverName}</h1>
              <p className="text-xs text-slate-500">Chat privado</p>
            </div>
          </div>
        </div>
        <span className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-full px-2.5 py-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          En línea
        </span>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4 md:px-6 space-y-2.5">
        {!messages || messages.length === 0 ? (
          <div className="text-center text-slate-400 mt-10">
            <p className="text-4xl mb-2">💬</p>
            <p>No hay mensajes. Escribí el primero!</p>
          </div>
        ) : (
          messages.map((msg: any) => {
            const isOwn = msg.senderId === user.id;
            return (
              <div
                key={msg.id}
                className={`flex ${isOwn ? 'justify-end' : 'justify-start'} animate-bubble-in`}
              >
                <div
                  className={`max-w-[75%] md:max-w-[65%] rounded-2xl px-4 py-2.5 ${
                    isOwn
                      ? 'gradient-brand text-white shadow-lg shadow-brand-500/20 rounded-br-md'
                      : 'bg-white border border-slate-200/80 shadow-sm text-slate-800 rounded-bl-md'
                  }`}
                >
                  <div className="break-words whitespace-pre-wrap prose prose-sm max-w-none prose-p:my-1">
                    <ReactMarkdown
                      components={{
                        p: ({ children }) => (
                          <div className="my-0">{children}</div>
                        ),
                        code: ({ children, ...props }) => (
                          <code
                            className={`px-1.5 py-0.5 rounded-md text-xs ${
                              isOwn
                                ? 'bg-white/20 text-white'
                                : 'bg-brand-50 text-brand-700 border border-brand-100'
                            }`}
                            {...props}
                          >
                            {children}
                          </code>
                        ),
                        pre: ({ children, ...props }) => (
                          <pre
                            className={`p-3 rounded-lg text-xs overflow-x-auto my-1 ${
                              isOwn
                                ? 'bg-black/20 text-white'
                                : 'bg-slate-800 text-slate-100'
                            }`}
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
                        a: ({ children, ...props }) => (
                          <a
                            className={isOwn ? 'text-white underline underline-offset-2' : 'text-brand-600 underline underline-offset-2'}
                            target="_blank"
                            rel="noopener noreferrer"
                            {...props}
                          >
                            {children}
                          </a>
                        ),
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                  <div
                    className={`text-[10px] mt-1 ${
                      isOwn ? 'text-white/70 text-right' : 'text-slate-400'
                    }`}
                  >
                    {new Date(msg.createdAt).toLocaleTimeString('es-AR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="bg-white/80 backdrop-blur-xl border-t border-slate-200/70 px-4 py-3 shrink-0">
        <div className="flex gap-1 mb-2 flex-wrap items-center">
          <button type="button" onClick={() => wrapText('**', '**')} className={toolBtn} title="Negrita">
            B
          </button>
          <button type="button" onClick={() => wrapText('*', '*')} className={`${toolBtn} italic`} title="Cursiva">
            I
          </button>
          <button type="button" onClick={() => wrapText('`', '`')} className={`${toolBtn} font-mono text-xs`} title="Código">
            {'</>'}
          </button>
          <button type="button" onClick={() => wrapText('**_', '_**')} className={`${toolBtn} font-bold italic text-xs`} title="Negrita y cursiva">
            B/I
          </button>
          <button type="button" onClick={() => wrapLine('> ')} className={toolBtn} title="Cita">
            ❝
          </button>
          <button type="button" onClick={() => wrapLine('- ')} className={toolBtn} title="Lista">
            ☰
          </button>
          <span className="ml-auto hidden sm:block text-[11px] text-slate-400">
            Enter para enviar · Shift+Enter para nueva línea
          </span>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2 items-end">
          <textarea
            ref={inputRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escribe un mensaje privado..."
            rows={2}
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 resize-none transition-shadow"
            disabled={sendMessage.isPending}
          />
          <button
            type="submit"
            disabled={sendMessage.isPending || !message.trim()}
            className="flex items-center gap-2 px-5 py-2.5 gradient-brand text-white rounded-xl font-semibold hover:opacity-95 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none transition shadow-lg shadow-brand-500/25 shrink-0"
          >
            {sendMessage.isPending ? (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            )}
            <span className="hidden md:inline">{sendMessage.isPending ? 'Enviando' : 'Enviar'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}