'use client';

import { trpc } from '../trpc/client';
import { useEffect, useRef, useState, useCallback } from 'react';

interface MessageListProps {
  roomId: string;
  currentUserId: string;
}

export default function MessageList({ roomId, currentUserId }: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<any[]>([]);

  const { data, isLoading, refetch } = trpc.message.getMessages.useQuery(
    { roomId, limit: 50 },
    {
      refetchInterval: 1000,
      refetchOnWindowFocus: true,
      staleTime: 0,
    }
  );

  useEffect(() => {
    if (data?.messages) {
      setMessages(data.messages);
    }
  }, [data]);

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

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.length === 0 && (
        <div className="text-center text-gray-400 mt-10">
          No hay mensajes aun. Se el primero en escribir!
        </div>
      )}

      {messages.map((message: any) => {
        const isOwn = message.user.id === currentUserId;
        return (
          <div
            key={message.id}
            className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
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
              <div className="break-words whitespace-pre-wrap">{message.content}</div>
              <div className={`text-xs mt-1 ${isOwn ? 'text-blue-100' : 'text-gray-400'}`}>
                {new Date(message.createdAt).toLocaleTimeString()}
              </div>
            </div>
          </div>
        );
      })}

      <div ref={messagesEndRef} />
    </div>
  );
}