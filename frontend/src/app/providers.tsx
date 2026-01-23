'use client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode, useState } from 'react';
import { ConfirmProvider } from '@/components/ConfirmModal';

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1, // Only retry once (not 3 times) to avoid rate limiting
        retryDelay: 1000, // Wait 1 second between retries
        staleTime: 30000, // Data stays fresh for 30 seconds
        refetchOnWindowFocus: false, // Don't refetch when window regains focus (reduces requests)
      },
    },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      <ConfirmProvider>
        {children}
      </ConfirmProvider>
    </QueryClientProvider>
  );
}
