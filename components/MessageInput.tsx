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

  const toolBtn =
    'flex items-center justify-center w-8 h-8 text-sm font-semibold text-slate-500 bg-slate-100 rounded-lg hover:bg-brand-100 hover:text-brand-600 transition-colors';

  return (
    <div className="bg-white/80 backdrop-blur-xl border-t border-slate-200/70 px-4 py-3 shrink-0">
      <div className="flex gap-1 mb-2 flex-wrap items-center">
        <button
          type="button"
          onClick={() => wrapText('**', '**')}
          className={toolBtn}
          title="Negrita"
        >
          B
        </button>
        <button
          type="button"
          onClick={() => wrapText('*', '*')}
          className={`${toolBtn} italic`}
          title="Cursiva"
        >
          I
        </button>
        <button
          type="button"
          onClick={() => wrapText('`', '`')}
          className={`${toolBtn} font-mono text-xs`}
          title="Código"
        >
          {'</>'}
        </button>
        <button
          type="button"
          onClick={() => wrapText('**_', '_**')}
          className={`${toolBtn} font-bold italic text-xs`}
          title="Negrita y cursiva"
        >
          B/I
        </button>
        <button
          type="button"
          onClick={() => wrapLine('> ')}
          className={toolBtn}
          title="Cita"
        >
          ❝
        </button>
        <button
          type="button"
          onClick={() => wrapLine('- ')}
          className={toolBtn}
          title="Lista"
        >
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
          placeholder="Escribe un mensaje..."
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
  );
}