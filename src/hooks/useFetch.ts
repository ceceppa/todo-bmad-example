import useSWR from 'swr';

const DEFAULT_HEADERS: Record<string, string> = {
  'Accept-Version': '1.x',
  'Content-Type': 'application/json',
};

const fetcher = async (url: string) => {
  const response = await fetch(url, { headers: DEFAULT_HEADERS });
  
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  
  return response.json();
};

interface UseFetchConfig {
  path: string;
  immediate?: boolean;
}

export function useFetch<ReturnType>({ path, immediate = true }: UseFetchConfig) {
  const url = `${process.env.NEXT_PUBLIC_API_URL}/${path}`;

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