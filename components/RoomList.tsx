'use client';

import { trpc } from '../trpc/client';
import Link from 'next/link';

export default function RoomList() {
  const { data: rooms, isLoading } = trpc.room.getAll.useQuery(undefined);

  if (isLoading) {
    return (
      <div className="space-y-2 animate-pulse">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-20 bg-slate-100 rounded-xl"></div>
        ))}
      </div>
    );
  }

  if (!rooms || rooms.length === 0) {
    return (
      <div className="text-center py-10 text-slate-400">
        <p className="text-4xl mb-2">💬</p>
        <p className="text-sm">No hay salas todavía. Crea la primera!</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {rooms?.map((room: any) => (
        <Link
          key={room.id}
          href={`/chat/${room.id}`}
          className="group block p-4 bg-white/70 border border-slate-200/70 rounded-xl hover:border-brand-300 hover:bg-white hover:shadow-lg hover:shadow-brand-500/10 transition-all"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center w-9 h-9 rounded-lg gradient-brand text-white shrink-0">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </span>
                <h3 className="font-semibold text-slate-800 group-hover:text-brand-600 transition-colors truncate">
                  {room.name}
                </h3>
              </div>
              {room.description && (
                <p className="text-sm text-slate-500 mt-1.5 line-clamp-1">
                  {room.description}
                </p>
              )}
              <div className="flex gap-4 mt-2.5 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zm-7-3a1 1 0 11-2 0 1 1 0 012 0zm-4 4a1 1 0 100-2 1 1 0 000 2zm8-1a1 1 0 11-2 0 1 1 0 012 0zm-4 2a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                  </svg>
                  {room._count.messages} mensajes
                </span>
                <span className="flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
                  </svg>
                  {room._count.members} miembros
                </span>
              </div>
            </div>
            <svg
              className="w-5 h-5 text-slate-300 group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all shrink-0 mt-2"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </Link>
      ))}
    </div>
  );
}