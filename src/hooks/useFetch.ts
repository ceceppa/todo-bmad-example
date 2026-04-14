import { useEffect, useState } from 'react';

type FetchState = 'idle' | 'loading' | 'refetching' | 'success' | 'error';
type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

interface UseFetchState<ResponseType> {
  data: ResponseType | null;
  loading: boolean;
  refetching: boolean;
  error: Error | null;
}

type RefetchResult<ResponseType> = Pick<UseFetchState<ResponseType>, 'data' | 'error'>

interface UseFetchResult<ResponseType, BodyType> extends UseFetchState<ResponseType> {
  refetch: (args?: BodyType) => Promise<RefetchResult<ResponseType>>;
}

interface UseFetchConfig {
  method?: HttpMethod;
  headers?: Record<string, string>;
  immediate?: boolean;
  path: string;
}

const DEFAULT_HEADERS: Record<string, string> = {
  'Accept-Version': '1.x',
  'Content-Type': 'application/json',
};

export function useFetch<ReturnType, BodyType = null>(
  {
    method = 'GET',
    headers,
    immediate = false,
    path
  }: UseFetchConfig
): UseFetchResult<ReturnType, BodyType> {
  const mergedHeaders = { ...DEFAULT_HEADERS, ...headers };

  const [state, setState] = useState<FetchState>(immediate ? 'loading' : 'idle');
  const [data, setData] = useState<ReturnType | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const refetch = async (body?: BodyType) => {
    setState(state === 'success' || state === 'error' ? 'refetching' : 'loading');
    setError(null);

    try {
      const url = `${process.env.NEXT_PUBLIC_API_URL}/${path}`;
      const fetchOptions: RequestInit = {
        method,
        headers: {
          ...mergedHeaders,
        }
      };

      if (body) {
        fetchOptions.body = JSON.stringify(body);
      }

      const response = await fetch(url, fetchOptions);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result: ReturnType = await response.json();
      setData(result);
      setState('success');

      return { data: result, error: null };
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error('Unknown error');
      setError(errorObj);
      setData(null);
      setState('error');

      return { data: null, error: errorObj };
    }
  };

  useEffect(() => {
    if (immediate) {
      refetch();
    }
  }, []);

  const loading = state === 'loading';
  const hasError = state === 'error';

  return {
    data,
    loading,
    refetching: state === 'refetching',
    error: hasError ? error : null,
    refetch,
  };
}
