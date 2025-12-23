import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as React from 'react';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes - data won't refetch unless older than this
      refetchOnWindowFocus: false, // Disable refetch when window regains focus
      refetchOnMount: false, // Disable automatic refetch when component mounts
      refetchOnReconnect: false, // Disable refetch on reconnection
      retry: 0,
    },
  },
});

export function APIProvider({ children }: { children: React.ReactNode }) {
  return (
    // Provide the client to your App
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

// First time -> create OSS(check old data? replace ) -> create Payment ->

// 1hur -> pending -> fail: create OSS
// fail/cancel/success :from apple/google library
