'use client';

import { SWRConfig } from 'swr';

interface SWRProviderProps {
    children: React.ReactNode;
}

export function SWRProvider({ children }: SWRProviderProps) {
    return <SWRConfig value={{}}>{children}</SWRConfig>;
}