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

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Salas de chat</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">
            Hola, {user.displayName || user.username}
          </span>
          <button
            onClick={() => router.push('/chat/usuarios')}
            className="text-sm text-blue-500 hover:text-blue-700"
          >
            Mensajes privados
          </button>
          <button
            onClick={() => router.push('/chat/profile')}
            className="text-sm text-blue-500 hover:text-blue-700"
          >
            Mi perfil
          </button>
          <button
            onClick={() => {
              localStorage.clear();
              router.push('/');
            }}
            className="text-sm text-red-500 hover:text-red-700"
          >
            Salir
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <h2 className="font-semibold mb-3 text-gray-700">Crear nueva sala</h2>
        <form onSubmit={handleCreateRoom} className="space-y-3">
          <input
            type="text"
            placeholder="Nombre de la sala"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
            required
          />
          <input
            type="text"
            placeholder="Descripcion (opcional)"
            value={roomDesc}
            onChange={(e) => setRoomDesc(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
          />
          <button
            type="submit"
            disabled={createRoom.isPending}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
          >
            {createRoom.isPending ? 'Creando...' : 'Crear sala'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <h2 className="font-semibold mb-3 text-gray-700">Salas disponibles</h2>
        <RoomList />
      </div>
    </div>
  );
}