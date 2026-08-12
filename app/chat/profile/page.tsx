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

  const inputCls =
    'w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-shadow';

  return (
    <div className="max-w-lg mx-auto p-4 md:p-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-6 mt-2">
        <button
          onClick={() => router.push('/chat')}
          className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 bg-white/70 backdrop-blur border border-slate-200 rounded-xl hover:bg-white hover:text-brand-600 hover:border-brand-300 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Volver
        </button>
        <h1 className="text-2xl font-bold text-slate-900">Mi perfil</h1>
      </div>

      <div className="bg-white/80 backdrop-blur-xl border border-white/60 shadow-xl shadow-brand-500/5 rounded-2xl overflow-hidden">
        <div className="h-24 gradient-brand"></div>

        <div className="px-6 pb-6">
          <div className="flex flex-col items-center -mt-10 mb-4">
            <div className="rounded-full ring-4 ring-white shadow-lg">
              {profile?.avatar ? (
                <img
                  src={profile.avatar}
                  alt="Avatar"
                  className="w-24 h-24 rounded-full object-cover"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white text-3xl font-bold">
                  {(profile?.displayName || profile?.username || '?')[0].toUpperCase()}
                </div>
              )}
            </div>
            <p className="mt-3 font-semibold text-slate-900 text-lg">
              {profile?.displayName || profile?.username}
            </p>
            <p className="text-sm text-slate-400">@{profile?.username}</p>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Miembro desde{' '}
              {profile?.createdAt
                ? new Date(profile.createdAt).toLocaleDateString('es-AR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })
                : ''}
            </p>
          </div>

          {success && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-xl text-sm animate-fade-in flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              {success}
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm animate-fade-in">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wide">
                Nombre para mostrar
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Tu nombre"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wide">
                URL del avatar
              </label>
              <input
                type="url"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="https://ejemplo.com/avatar.jpg"
                className={inputCls}
              />
              <p className="text-xs text-slate-400 mt-1.5">Pegá el link de una imagen</p>
            </div>

            <button
              type="submit"
              disabled={updateProfile.isPending}
              className="w-full py-2.5 gradient-brand text-white rounded-xl font-semibold hover:opacity-95 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none transition shadow-lg shadow-brand-500/25"
            >
              {updateProfile.isPending ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}