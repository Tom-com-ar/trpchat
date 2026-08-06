'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { trpc } from '../trpc/client';

interface MessageInputProps {
  roomId: string;
}

export default function MessageInput({ roomId }: MessageInputProps) {
  const [message, setMessage] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);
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
            roomId,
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
      roomId,
      content: message.trim(),
    });
  };

  return (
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
          placeholder="Escribe un mensaje... (Enter para enviar, Shift+Enter para nueva linea)"
          rows={2}
          className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 resize-none"
          disabled={sendMessage.isPending}
        />
        <button
          type="submit"
          disabled={sendMessage.isPending || !message.trim()}
          className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed self-end"
        >
          {sendMessage.isPending ? '...' : 'Enviar'}
        </button>
      </form>
    </div>
  );
}