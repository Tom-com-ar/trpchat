'use client';

import { trpc } from '../trpc/client';
import Link from 'next/link';

export default function RoomList() {
  const { data: rooms, isLoading } = trpc.room.getAll.useQuery(undefined);

  if (isLoading) {
    return <div className="p-4 text-gray-500">Cargando salas...</div>;
  }

  return (
    <div className="space-y-2">
      {rooms?.map((room: any) => (
        <Link
          key={room.id}
          href={`/chat/${room.id}`}
          className="block p-4 bg-white rounded-lg shadow hover:shadow-md transition-shadow"
        >
          <h3 className="font-semibold text-gray-800">{room.name}</h3>
          {room.description && (
            <p className="text-sm text-gray-500 mt-1">{room.description}</p>
          )}
          <div className="flex gap-4 mt-2 text-xs text-gray-400">
            <span>{room._count.messages} mensajes</span>
            <span>{room._count.members} miembros</span>
          </div>
        </Link>
      ))}
    </div>
  );
}