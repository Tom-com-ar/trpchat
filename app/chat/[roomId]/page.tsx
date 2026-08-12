'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { trpc } from '../../../trpc/client';
import MessageList from '../../../components/MessageList';
import MessageInput from '../../../components/MessageInput';
import TypingIndicator from '../../../components/TypingIndicator';

export default function ChatRoom() {
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const params = useParams();
  const roomId = params.roomId as string;

  const { data: room } = trpc.room.getById.useQuery({ roomId });

  const { data: typingData } = trpc.message.getTypingUsers.useQuery(
    { roomId },
    { refetchInterval: 1000 }
  );

  const joinMutation = trpc.room.join.useMutation({
    onSuccess: () => {
      setUser(JSON.parse(localStorage.getItem('user') || '{}'));
    },
  });

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) {
      router.push('/');
      return;
    }
    if (!joinMutation.data) {
      joinMutation.mutate({ roomId });
    }
  }, [router, roomId]);

  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-pulse text-slate-500">Entrando a la sala...</div>
      </div>
    );
  }

  const typingUsers = (typingData || [])
    .filter((t: any) => t.user.id !== user.id)
    .map((t: any) => t.user.displayName || t.user.username);

  return (
    <div className="h-screen flex flex-col">
      <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200/70 px-4 py-3 flex items-center justify-between shrink-0">
        <button
          onClick={() => router.push('/chat')}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 rounded-lg hover:bg-slate-100 hover:text-brand-600 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Salas
        </button>
        <div className="flex items-center gap-3 text-center">
          <span className="flex items-center justify-center w-9 h-9 rounded-xl gradient-brand text-white shadow-md shadow-brand-500/25">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </span>
          <div>
            <h1 className="font-bold text-slate-900 leading-tight">
              {room?.name || 'Chat'}
            </h1>
            {room?.description && (
              <p className="text-xs text-slate-500">{room.description}</p>
            )}
          </div>
        </div>
        <div className="w-24 flex justify-end">
          <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-full px-2.5 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            En línea
          </span>
        </div>
      </header>

      <MessageList roomId={roomId} currentUserId={user.id} />

      <TypingIndicator typingUsers={typingUsers} />

      <MessageInput roomId={roomId} />
    </div>
  );
}