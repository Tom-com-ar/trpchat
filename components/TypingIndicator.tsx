'use client';

interface TypingIndicatorProps {
  typingUsers: string[];
}

export default function TypingIndicator({ typingUsers }: TypingIndicatorProps) {
  if (typingUsers.length === 0) return null;

  const text =
    typingUsers.length === 1
      ? `${typingUsers[0]} está escribiendo`
      : `${typingUsers.join(', ')} están escribiendo`;

  return (
    <div className="px-4 py-1.5 text-sm text-brand-600 bg-brand-50/60 border-t border-brand-100/50">
      <span className="flex items-center gap-1.5">
        <span className="flex items-center gap-0.5">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce [animation-delay:-0.3s]"></span>
          <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce [animation-delay:-0.15s]"></span>
          <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce"></span>
        </span>
        <span className="font-medium">{text}</span>
      </span>
    </div>
  );
}