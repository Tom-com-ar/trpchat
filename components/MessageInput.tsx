'use client';

import { useState, useEffect, useCallback } from 'react';
import { trpc } from '../trpc/client';

interface MessageInputProps {
  roomId: string;
}

export default function MessageInput({ roomId }: MessageInputProps) {
  const [message, setMessage] = useState('');
  const utils = trpc.useUtils();

  const sendMessage = trpc.message.sendMessage.useMutation({
    onSuccess: () => {
      setMessage('');
      utils.message.getMessages.invalidate({ roomId });
      setTyping.mutate({ roomId, isTyping: false });
    },
  });

  const setTyping = trpc.message.setTyping.useMutation();

  const handleTyping = useCallback(() => {
    setTyping.mutate({ roomId, isTyping: true });

    const timeout = setTimeout(() => {
      setTyping.mutate({ roomId, isTyping: false });
    }, 2000);

    return () => clearTimeout(timeout);
  }, [roomId]);

  useEffect(() => {
    if (message.trim()) {
      handleTyping();
    }
  }, [message]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!message.trim()) return;

    sendMessage.mutate({
      roomId,
      content: message.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-white border-t">
      <div className="flex gap-2">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Escribe un mensaje..."
          className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
          disabled={sendMessage.isPending}
        />
        <button
          type="submit"
          disabled={sendMessage.isPending || !message.trim()}
          className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {sendMessage.isPending ? '...' : 'Enviar'}
        </button>
      </div>
    </form>
  );
}