'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { trpc } from '../../../trpc/client';

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [displayName, setDisplayName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();
  const utils = trpc.useUtils();

  const { data: profile } = trpc.user.getProfile.useQuery();

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) {
      router.push('/');
    } else {
      setUser(JSON.parse(stored));
    }
  }, [router]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setAvatar(profile.avatar || '');
    }
  }, [profile]);

  const updateProfile = trpc.user.updateProfile.useMutation({
    onSuccess: (data) => {
      setSuccess('Perfil actualizado!');
      setError('');
      localStorage.setItem('user', JSON.stringify(data));
      setUser(data);
    },
    onError: (err) => {
      setError(err.message);
      setSuccess('');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    setError('');

    updateProfile.mutate({
      displayName: displayName.trim() || undefined,
      avatar: avatar.trim() || undefined,
    });
  };

  if (!user) return null;

  return (
    <div className="max-w-lg mx-auto p-4">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => router.push('/chat')}
          className="text-blue-500 hover:text-blue-700"
        >
          ← Volver
        </button>
        <h1 className="text-2xl font-bold text-gray-800">Mi perfil</h1>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-center mb-6">
          {profile?.avatar ? (
            <img
              src={profile.avatar}
              alt="Avatar"
              className="w-24 h-24 rounded-full object-cover border-2 border-gray-200"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-blue-500 flex items-center justify-center text-white text-3xl font-bold">
              {(profile?.displayName || profile?.username || '?')[0].toUpperCase()}
            </div>
          )}
        </div>

        <div className="text-center mb-6">
          <p className="text-sm text-gray-500">@{profile?.username}</p>
          <p className="text-xs text-gray-400">
            Miembro desde {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : ''}
          </p>
        </div>

        {success && (
          <div className="mb-4 p-3 bg-green-100 text-green-700 rounded text-sm">
            {success}
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre para mostrar
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Tu nombre"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              URL del avatar
            </label>
            <input
              type="url"
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              placeholder="https://ejemplo.com/avatar.jpg"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
            />
            <p className="text-xs text-gray-400 mt-1">
              Pegá el link de una imagen
            </p>
          </div>

          <button
            type="submit"
            disabled={updateProfile.isPending}
            className="w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
          >
            {updateProfile.isPending ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </form>
      </div>
    </div>
  );
}