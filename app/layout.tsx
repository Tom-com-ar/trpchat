'use client';

import { trpc, trpcClient } from '../trpc/client';
import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './globals.css';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = useState(() => new QueryClient());
  const [trpcClientInstance] = useState(() => trpcClient());

  return (
    <html lang="es">
      <body className="bg-gray-100 min-h-screen">
        <trpc.Provider client={trpcClientInstance} queryClient={queryClient}>
          <QueryClientProvider client={queryClient}>
            {children}
          </QueryClientProvider>
        </trpc.Provider>
      </body>
    </html>
  );
}