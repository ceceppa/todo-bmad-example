import useSWRMutation from 'swr/mutation';

type HttpMethod = 'POST' | 'PUT' | 'DELETE' | 'PATCH';

interface UseMutationConfig {
  path: string;
  method?: HttpMethod;
}

// A specialized fetcher for mutations that accepts extra arguments (the body)
const mutationFetcher = async (
  url: string, 
  { arg }: { arg: { body: any; method: HttpMethod } }
) => {
  const response = await fetch(url, {
    method: arg.method,
    headers: {
      'Accept-Version': '1.x',
      'Content-Type': 'application/json',
    },
    body: arg.body ? JSON.stringify(arg.body) : undefined,
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  return response.json();
};

export function useMutation<ReturnType, BodyType>({ path, method = 'POST' }: UseMutationConfig) {
  const url = `${process.env.NEXT_PUBLIC_API_URL}/${path}`;

  const { trigger, data, error, isMutating } = useSWRMutation<
    ReturnType,
    Error,
    string,
    { body: BodyType; method: HttpMethod }
  >(url, mutationFetcher);

  return {
    data: data ?? null,
    loading: isMutating,
    error: error ?? null,
    execute: (body: BodyType) => trigger({ body, method }),
  };
}