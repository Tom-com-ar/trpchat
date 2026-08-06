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
        <div className="text-gray-500">Entrando a la sala...</div>
      </div>
    );
  }

  const typingUsers = (typingData || [])
    .filter((t: any) => t.user.id !== user.id)
    .map((t: any) => t.user.displayName || t.user.username);

  return (
    <div className="h-screen flex flex-col">
      <div className="bg-white shadow p-4 flex items-center justify-between">
        <button
          onClick={() => router.push('/chat')}
          className="text-blue-500 hover:text-blue-700"
        >
          ← Volver
        </button>
        <div className="text-center">
          <h1 className="font-bold text-gray-800">{room?.name || 'Chat'}</h1>
          {room?.description && (
            <p className="text-xs text-gray-500">{room.description}</p>
          )}
        </div>
        <div className="w-16"></div>
      </div>

      <MessageList roomId={roomId} currentUserId={user.id} />

      <TypingIndicator typingUsers={typingUsers} />

      <MessageInput roomId={roomId} />
    </div>
  );
}