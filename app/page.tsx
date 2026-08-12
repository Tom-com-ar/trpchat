'use client';

import { useState } from 'react';
import { trpc } from '../trpc/client';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const loginMutation = trpc.user.login.useMutation({
    onSuccess: (data) => {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      router.push('/chat');
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const registerMutation = trpc.user.register.useMutation({
    onSuccess: (data) => {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      router.push('/chat');
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isLogin) {
      loginMutation.mutate({ email, password });
    } else {
      registerMutation.mutate({
        username,
        email,
        password,
        displayName,
      });
    }
  };

  const inputCls =
    'w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-shadow';
  const pending = loginMutation.isPending || registerMutation.isPending;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-brand shadow-lg shadow-brand-500/30 mb-4">
            <svg
              className="w-8 h-8 text-white"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M4.913 2.658c2.075-.27 4.19-.408 6.337-.408 2.147 0 4.262.139 6.337.408 1.922.25 3.291 1.861 3.405 3.727a4.403 4.403 0 00-1.032-.211 50.89 50.89 0 00-8.42 0c-2.358.196-4.04 2.19-4.04 4.434v4.286a4.47 4.47 0 002.433 3.984L7.28 23.297a.5.5 0 01-.634-.588.453.453 0 00.07-.207 5.41 5.41 0 01-.14-1.486v-1.889a6.04 6.04 0 01-2.77-4.97c-.004-.28.007-.558 0-.83-2.036.264-3.45 2.233-3.45 4.5v.745c0 .53.099 1.05.29 1.54l.09.223a.73.73 0 01-.123.719.44.44 0 01-.603.074 5.14 5.14 0 01-2.123-3.838C.99 15.956 1 15.48 1 15V10c0-4.305 2.507-7.12 3.913-7.342"></path>
            </svg>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            tRPChat
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Chatea en tiempo real con tus amistades
          </p>
        </div>

        <div className="bg-white/80 backdrop-blur-xl border border-white/60 shadow-xl shadow-brand-500/5 rounded-2xl p-8">
          <div className="flex mb-6 bg-slate-100 rounded-xl p-1">
            <button
              onClick={() => { setIsLogin(true); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                isLogin
                  ? 'bg-white text-brand-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Iniciar sesión
            </button>
            <button
              onClick={() => { setIsLogin(false); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                !isLogin
                  ? 'bg-white text-brand-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Registrarse
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm animate-fade-in">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wide">
                Email
              </label>
              <input
                type="email"
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
                required
              />
            </div>

            {!isLogin && (
              <>
                <div className="animate-fade-in">
                  <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wide">
                    Nombre de usuario
                  </label>
                  <input
                    type="text"
                    placeholder="ej: mastodonte123"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={inputCls}
                    required
                  />
                </div>
                <div className="animate-fade-in">
                  <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wide">
                    Nombre para mostrar
                  </label>
                  <input
                    type="text"
                    placeholder="Como te ven los demas"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className={inputCls}
                    required
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wide">
                Contraseña
              </label>
              <input
                type="password"
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls}
                required
                minLength={6}
              />
            </div>

            <button
              type="submit"
              disabled={pending}
              className="w-full py-2.5 gradient-brand text-white rounded-xl font-semibold hover:opacity-95 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none transition shadow-lg shadow-brand-500/25"
            >
              {pending
                ? 'Cargando...'
                : isLogin
                ? 'Iniciar sesión'
                : 'Crear cuenta'}
            </button>
          </form>
        </div>

        <p className="text-center mt-6 text-xs text-slate-400">
          Mensajes en salas y privados, markdown y notificaciones incluidas
        </p>
      </div>
    </div>
  );
}