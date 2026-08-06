'use client';

import { trpc } from '../trpc/client';
import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';

interface MessageListProps {
  roomId: string;
  currentUserId: string;
}

function formatDate(date: Date) {
  const today = new Date();
  const messageDate = new Date(date);

  if (messageDate.toDateString() === today.toDateString()) {
    return 'Hoy';
  }

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (messageDate.toDateString() === yesterday.toDateString()) {
    return 'Ayer';
  }

  return messageDate.toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function DateDivider({ date }: { date: Date }) {
  return (
    <div className="flex items-center gap-4 my-4">
      <div className="flex-1 h-px bg-gray-300"></div>
      <span className="text-xs text-gray-500 font-medium">
        {formatDate(date)}
      </span>
      <div className="flex-1 h-px bg-gray-300"></div>
    </div>
  );
}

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

export default function MessageList({ roomId, currentUserId }: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const lastMsgIdRef = useRef<string>('');

  const { data, isLoading, refetch } = trpc.message.getMessages.useQuery(
    { roomId, limit: 50 },
    {
      refetchInterval: 1000,
      refetchOnWindowFocus: true,
      staleTime: 0,
    }
  );

  useEffect(() => {
    if (data?.messages && data.messages.length > 0) {
      const latestMsg = data.messages[data.messages.length - 1];
      if (lastMsgIdRef.current && latestMsg.id !== lastMsgIdRef.current) {
        if (latestMsg.user.id !== currentUserId) {
          playNotificationSound();
        }
      }
      lastMsgIdRef.current = latestMsg.id;
      setMessages(data.messages);
    }
  }, [data, currentUserId]);

  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 1000);
    return () => clearInterval(interval);
  }, [refetch]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (isLoading && messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500">
        Cargando mensajes...
      </div>
    );
  }

  const groupedMessages: { date: string; messages: any[] }[] = [];
  let currentDate = '';

  messages.forEach((msg: any) => {
    const msgDate = new Date(msg.createdAt).toDateString();
    if (msgDate !== currentDate) {
      currentDate = msgDate;
      groupedMessages.push({ date: msgDate, messages: [] });
    }
    groupedMessages[groupedMessages.length - 1].messages.push(msg);
  });

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-1">
      {messages.length === 0 && (
        <div className="text-center text-gray-400 mt-10">
          No hay mensajes aun. Se el primero en escribir!
        </div>
      )}

      {groupedMessages.map((group) => (
        <div key={group.date}>
          <DateDivider date={new Date(group.date)} />

          {group.messages.map((message: any) => {
            const isOwn = message.user.id === currentUserId;
            return (
              <div
                key={message.id}
                className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-2`}
              >
                <div
                  className={`max-w-[70%] rounded-lg p-3 ${
                    isOwn ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'
                  }`}
                >
                  {!isOwn && (
                    <div className="text-xs font-semibold mb-1 opacity-75">
                      {message.user.displayName || message.user.username}
                    </div>
                  )}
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
                        a: ({ children, ...props }) => (
                          <a
                            className="text-blue-300 underline"
                            target="_blank"
                            rel="noopener noreferrer"
                            {...props}
                          >
                            {children}
                          </a>
                        ),
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                  </div>
                  <div className={`text-xs mt-1 ${isOwn ? 'text-blue-100' : 'text-gray-400'}`}>
                    {new Date(message.createdAt).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ))}

      <div ref={messagesEndRef} />
    </div>
  );
}