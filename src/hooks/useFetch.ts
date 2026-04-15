import useSWR from 'swr';
import {
  buildApiUrl,
  getApiErrorMessage,
  getDefaultApiHeaders,
} from '@/lib/apiClient';

interface UseFetchConfig {
  path: string;
  immediate?: boolean;
}

export function useFetch<ReturnType>({ path, immediate = true }: UseFetchConfig) {
  const url = buildApiUrl(path);

  const fetcher = async (requestUrl: string): Promise<ReturnType> => {
    const response = await fetch(requestUrl, { headers: getDefaultApiHeaders() });
    let payload: unknown = null;

    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      payload = await response.json();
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
    data: data ?? null,
    loading: isLoading,
    refetching: isValidating,
    error: error ?? null,
    refetch: () => mutate(),
  };
}