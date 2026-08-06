'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { trpc } from '../../../trpc/client';

export default function UsersPage() {
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  const { data: users } = trpc.user.getAll.useQuery();

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) {
      router.push('/');
    } else {
      setUser(JSON.parse(stored));
    }
  }, [router]);

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => router.push('/chat')}
          className="text-blue-500 hover:text-blue-700"
        >
          ← Volver
        </button>
        <h1 className="text-2xl font-bold text-gray-800">Mensajes privados</h1>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <h2 className="font-semibold mb-3 text-gray-700">Enviar mensaje a:</h2>
        <div className="space-y-2">
          {users?.filter((u: any) => u.id !== user.id).map((u: any) => (
            <button
              key={u.id}
              onClick={() => router.push(`/chat/private/${u.id}`)}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 text-left transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                {u.avatar ? (
                  <img
                    src={u.avatar}
                    alt={u.displayName}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  (u.displayName || u.username)[0].toUpperCase()
                )}
              </div>
              <div>
                <p className="font-medium text-gray-800">
                  {u.displayName || u.username}
                </p>
                <p className="text-sm text-gray-400">@{u.username}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}