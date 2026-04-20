import useSWR from 'swr';
import { useMemo } from 'react';
import {
  buildApiUrl,
  getApiErrorMessage,
  getDefaultApiHeaders,
} from '@/lib/apiClient';

interface UseFetchConfig {
  path: string;
  immediate?: boolean;
}

export function useFetch<ReturnType>(
  configOrPath: UseFetchConfig | string
) {
  const config: UseFetchConfig =
    typeof configOrPath === 'string'
      ? { path: configOrPath, immediate: true }
      : configOrPath;

  const { path, immediate = true } = config;
  const url = useMemo(() => buildApiUrl(path), [path]);

  const fetcher = async (requestUrl: string): Promise<ReturnType> => {
    const response = await fetch(requestUrl, { headers: getDefaultApiHeaders() });
    let payload: unknown = null;

    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      payload = await response.json();
    } else {
      const textPayload = await response.text();
      if (!textPayload) {
        payload = null;
      } else {
        try {
          payload = JSON.parse(textPayload);
        } catch {
          if (response.ok) {
            throw new Error('Invalid JSON response');
          }
        }
      }
    }

    if (!response.ok) {
      const apiMessage = getApiErrorMessage(payload);
      throw new Error(apiMessage ?? `HTTP ${response.status}: ${response.statusText}`);
    }

    return payload as ReturnType;
  };

  const { data, error, isLoading, isValidating, mutate } = useSWR<ReturnType>(
    immediate ? url : null,
    fetcher
  );

  return {
    data: immediate ? data : (data ?? null),
    isLoading,
    loading: isLoading,
    isValidating,
    refetching: isValidating,
    error: error ?? null,
    refetch: () => mutate(undefined, { revalidate: true }),
  };
}