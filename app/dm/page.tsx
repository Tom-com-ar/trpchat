'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { trpc } from '../../trpc/client';

export default function UsersPage() {
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  const { data: users, isLoading } = trpc.user.getAll.useQuery();

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) {
      router.push('/');
    } else {
      setUser(JSON.parse(stored));
    }
  }, [router]);

  if (!user) return null;

  const others = (users || []).filter((u: any) => u.id !== user.id);

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-6 animate-fade-in">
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
        <h1 className="text-2xl font-bold text-slate-900">Mensajes privados</h1>
      </div>

      <div className="bg-white/80 backdrop-blur-xl border border-white/60 shadow-xl shadow-brand-500/5 rounded-2xl p-5">
        <h2 className="font-semibold mb-4 text-slate-800 flex items-center gap-2">
          <span className="flex items-center justify-center w-7 h-7 rounded-lg gradient-brand text-white">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
            </svg>
          </span>
          Enviar mensaje a:
        </h2>

        {isLoading ? (
          <div className="space-y-2 animate-pulse">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-16 bg-slate-100 rounded-xl"></div>
            ))}
          </div>
        ) : others.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <p className="text-4xl mb-2">👥</p>
            <p className="text-sm">No hay otros usuarios todavía.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {others.map((u: any) => (
              <button
                key={u.id}
                onClick={() => router.push(`/dm/${u.id}`)}
                className="group w-full flex items-center gap-3 p-3 rounded-xl hover:bg-brand-50/70 hover:border-brand-200 border border-transparent transition-all text-left"
              >
                <div className="relative">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white font-bold shadow-sm shrink-0">
                    {u.avatar ? (
                      <img
                        src={u.avatar}
                        alt={u.displayName}
                        className="w-11 h-11 rounded-full object-cover"
                      />
                    ) : (
                      (u.displayName || u.username)[0].toUpperCase()
                    )}
                  </div>
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white"></span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-800 group-hover:text-brand-600 transition-colors truncate">
                    {u.displayName || u.username}
                  </p>
                  <p className="text-sm text-slate-400">@{u.username}</p>
                </div>
                <span className="flex items-center gap-1 text-xs font-medium text-brand-600 opacity-0 group-hover:opacity-100 transition-opacity">
                  Chatear
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}