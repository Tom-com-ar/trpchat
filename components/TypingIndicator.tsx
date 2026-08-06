'use client';

interface TypingIndicatorProps {
  typingUsers: string[];
}

export default function TypingIndicator({ typingUsers }: TypingIndicatorProps) {
  if (typingUsers.length === 0) return null;

  const text =
    typingUsers.length === 1
      ? `${typingUsers[0]} esta escribiendo...`
      : `${typingUsers.join(', ')} estan escribiendo...`;

  return (
    <div className="px-4 py-2 text-sm text-gray-500 italic bg-gray-50">
      <span className="animate-pulse">{text}</span>
    </div>
  );
}