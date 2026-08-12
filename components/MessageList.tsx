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
    <div className="flex items-center gap-4 my-5">
      <div className="flex-1 h-px bg-slate-200/80"></div>
      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
        {formatDate(date)}
      </span>
      <div className="flex-1 h-px bg-slate-200/80"></div>
    </div>
  );
}

function Avatar({ message, isOwn }: { message: any; isOwn: boolean }) {
  if (isOwn) return null;
  const name = message.user.displayName || message.user.username || '?';
  return (
    <div className="w-8 h-8 rounded-full shrink-0 mt-0.5 flex items-center justify-center text-white text-sm font-bold bg-gradient-to-br from-brand-500 to-accent-500 shadow-sm">
      {message.user.avatar ? (
        <img
          src={message.user.avatar}
          alt={name}
          className="w-8 h-8 rounded-full object-cover"
        />
      ) : (
        name[0].toUpperCase()
      )}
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
      <div className="flex-1 flex items-center justify-center text-slate-400">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-brand-400 animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-2 h-2 rounded-full bg-brand-400 animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-2 h-2 rounded-full bg-brand-400 animate-bounce"></div>
        </div>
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
    <div className="flex-1 overflow-y-auto px-4 py-4 md:px-6 space-y-1">
      {messages.length === 0 && (
        <div className="text-center text-slate-400 mt-10">
          <p className="text-4xl mb-2">👋</p>
          <p>No hay mensajes todavía. Sé el primero en escribir!</p>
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
                className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-2.5 animate-bubble-in`}
              >
                {!isOwn && <Avatar message={message} isOwn={isOwn} />}
                <div
                  className={`max-w-[75%] md:max-w-[65%] mx-2 rounded-2xl px-4 py-2.5 ${
                    isOwn
                      ? 'gradient-brand text-white shadow-lg shadow-brand-500/20 rounded-br-md'
                      : 'bg-white border border-slate-200/80 shadow-sm text-slate-800 rounded-bl-md'
                  }`}
                >
                  {!isOwn && (
                    <div className="flex items-baseline gap-2 mb-0.5">
                      <span className="text-xs font-bold text-brand-600">
                        {message.user.displayName || message.user.username}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(message.createdAt).toLocaleTimeString('es-AR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  )}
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
                      {message.content}
                    </ReactMarkdown>
                  </div>
                  {isOwn && (
                    <div className="text-[10px] mt-1 text-white/70 text-right">
                      {new Date(message.createdAt).toLocaleTimeString('es-AR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  )}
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