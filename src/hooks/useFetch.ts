import { useEffect, useState } from 'react';

type FetchState = 'idle' | 'loading' | 'refetching' | 'success' | 'error';
type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

interface RequestArgs {
  path: string;
  method?: HttpMethod;
  headers?: Record<string, string>;
  body?: any;
}

interface UseFetchState<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
}

interface UseFetchResult<T> extends UseFetchState<T> {
  refetch: (args?: Partial<RequestArgs>) => Promise<T | null>;
}

interface UseFetchConfig {
  defaultMethod?: HttpMethod;
  predefinedHeaders?: Record<string, string>;
  immediate?: boolean;
  initialArgs?: RequestArgs;
}

const DEFAULT_HEADERS: Record<string, string> = {
  'Accept-Version': '1.x',
  'Content-Type': 'application/json',
};

export function useFetch<T>(
  config: UseFetchConfig = {}
): UseFetchResult<T> {
  const {
    defaultMethod = 'GET',
    predefinedHeaders = {},
    immediate = false,
    initialArgs,
  } = config;

  const mergedHeaders = { ...DEFAULT_HEADERS, ...predefinedHeaders };

  const [state, setState] = useState<FetchState>(immediate ? 'loading' : 'idle');
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const refetch = async (args?: Partial<RequestArgs>) => {
    const requestArgs: RequestArgs = {
      ...initialArgs,
      ...args,
      path: args?.path ?? initialArgs?.path ?? '/',
      method: args?.method ?? initialArgs?.method ?? defaultMethod,
      headers: {
        ...mergedHeaders,
        ...(initialArgs?.headers || {}),
        ...(args?.headers || {}),
      },
      body: args?.body ?? initialArgs?.body,
    };

    setState(state === 'success' || state === 'error' ? 'refetching' : 'loading');
    setError(null);

    try {
      const url = `${process.env.NEXT_PUBLIC_API_URL}/api/${requestArgs.path}`;
      const fetchOptions: RequestInit = {
        method: requestArgs.method,
        headers: requestArgs.headers,
      };

      if (requestArgs.body) {
        fetchOptions.body = JSON.stringify(requestArgs.body);
      }

      const response = await fetch(url, fetchOptions);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result: T = await response.json();
      setData(result);
      setState('success');
      return result;
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error('Unknown error');
      setError(errorObj);
      setData(null);
      setState('error');
      return null;
    }
  };

  useEffect(() => {
    if (immediate) {
      refetch();
    }
  }, []);

  const loading = state === 'loading' || state === 'refetching';
  const hasError = state === 'error';

  return {
    data,
    loading,
    error: hasError ? error : null,
    refetch,
  };
}
