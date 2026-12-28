'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { FEATURE_OFF_EVENT } from '@/lib/api/api';
import { Toaster } from 'sonner';
import { ThemeProvider } from 'next-themes';

export default function Providers({ children }: { children: React.ReactNode }) {
    const [queryClient] = useState(() => new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: 60 * 1000,
                refetchOnWindowFocus: false,
            },
        },
    }));

    // FEATURE_OFF from any request: the feature was switched off by an admin; reload the switches so its
    // menu entries and buttons disappear.
    useEffect(() => {
        const refresh = () => queryClient.invalidateQueries({ queryKey: ['features'] });
        window.addEventListener(FEATURE_OFF_EVENT, refresh);
        return () => window.removeEventListener(FEATURE_OFF_EVENT, refresh);
    }, [queryClient]);

    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider attribute="class" defaultTheme="system" enableSystem storageKey="isanomed.theme" disableTransitionOnChange>
                {children}
                <Toaster position="top-right" richColors closeButton theme="system" />
            </ThemeProvider>
        </QueryClientProvider>
    );
}
