'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { trpc } from '../../trpc/client';
import RoomList from '../../components/RoomList';

export default function ChatHome() {
  const [user, setUser] = useState<any>(null);
  const [roomName, setRoomName] = useState('');
  const [roomDesc, setRoomDesc] = useState('');
  const router = useRouter();
  const utils = trpc.useUtils();

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) {
      router.push('/');
    } else {
      setUser(JSON.parse(stored));
    }
  }, [router]);

  const createRoom = trpc.room.create.useMutation({
    onSuccess: (room) => {
      setRoomName('');
      setRoomDesc('');
      utils.room.getAll.invalidate();
      router.push(`/chat/${room.id}`);
    },
  });

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomName.trim()) return;
    createRoom.mutate({
      name: roomName.trim(),
      description: roomDesc.trim() || undefined,
    });
  };

  if (!user) return null;

  const inputCls =
    'w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-shadow';

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-6 animate-fade-in">
      <header className="flex flex-wrap items-center justify-between gap-3 mb-8 mt-2">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl gradient-brand flex items-center justify-center shadow-lg shadow-brand-500/25">
            <svg
              className="w-6 h-6 text-white"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M4.913 2.658c2.075-.27 4.19-.408 6.337-.408 2.147 0 4.262.139 6.337.408 1.922.25 3.291 1.861 3.405 3.727a4.403 4.403 0 00-1.032-.211 50.89 50.89 0 00-8.42 0c-2.358.196-4.04 2.19-4.04 4.434v4.286a4.47 4.47 0 002.433 3.984L7.28 23.297a.5.5 0 01-.634-.588.453.453 0 00.07-.207 5.41 5.41 0 01-.14-1.486v-1.889a6.04 6.04 0 01-2.77-4.97c-.004-.28.007-.558 0-.83-2.036.264-3.45 2.233-3.45 4.5v.745c0 .53.099 1.05.29 1.54l.09.223a.73.73 0 01-.123.719.44.44 0 01-.603.074 5.14 5.14 0 01-2.123-3.838C.99 15.956 1 15.48 1 15V10c0-4.305 2.507-7.12 3.913-7.342"></path>
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">tRPChat</h1>
            <span className="text-sm text-slate-500">
              Hola, {user.displayName || user.username}
            </span>
          </div>
        </div>

        <nav className="flex items-center gap-2">
          <button
            onClick={() => router.push('/dm')}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 bg-white/70 backdrop-blur border border-slate-200 rounded-xl hover:bg-white hover:text-brand-600 hover:border-brand-300 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            Privados
          </button>
          <button
            onClick={() => router.push('/chat/profile')}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 bg-white/70 backdrop-blur border border-slate-200 rounded-xl hover:bg-white hover:text-brand-600 hover:border-brand-300 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Perfil
          </button>
          <button
            onClick={() => {
              localStorage.clear();
              router.push('/');
            }}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-red-500 bg-white/70 backdrop-blur border border-red-100 rounded-xl hover:bg-red-50 hover:border-red-200 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Salir
          </button>
        </nav>
      </header>

      <div className="bg-white/80 backdrop-blur-xl border border-white/60 shadow-xl shadow-brand-500/5 rounded-2xl p-5 mb-6">
        <h2 className="font-semibold mb-4 text-slate-800 flex items-center gap-2">
          <span className="flex items-center justify-center w-7 h-7 rounded-lg gradient-brand text-white">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </span>
          Crear nueva sala
        </h2>
        <form onSubmit={handleCreateRoom} className="space-y-3">
          <input
            type="text"
            placeholder="Nombre de la sala"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            className={inputCls}
            required
          />
          <input
            type="text"
            placeholder="Descripción (opcional)"
            value={roomDesc}
            onChange={(e) => setRoomDesc(e.target.value)}
            className={inputCls}
          />
          <button
            type="submit"
            disabled={createRoom.isPending}
            className="px-5 py-2.5 gradient-brand text-white rounded-xl font-semibold hover:opacity-95 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none transition shadow-lg shadow-brand-500/25"
          >
            {createRoom.isPending ? 'Creando...' : 'Crear sala'}
          </button>
        </form>
      </div>

      <div className="bg-white/80 backdrop-blur-xl border border-white/60 shadow-xl shadow-brand-500/5 rounded-2xl p-5">
        <h2 className="font-semibold mb-4 text-slate-800">Salas disponibles</h2>
        <RoomList />
      </div>
    </div>
  );
}