import useSWRMutation from 'swr/mutation';
import { useSWRConfig } from 'swr';
import {
  buildApiUrl,
  getApiErrorMessage,
  getDefaultApiHeaders,
} from '@/lib/apiClient';

type HttpMethod = 'POST' | 'PUT' | 'DELETE' | 'PATCH';

interface UseMutationConfig {
  path: string;
  method?: HttpMethod;
  revalidatePaths?: string[];
}

export function useMutation<ReturnType, BodyType>({
  path,
  method = 'POST',
  revalidatePaths = [],
}: UseMutationConfig) {
  const url = buildApiUrl(path);
  const { mutate } = useSWRConfig();

  const mutationFetcher = async (
    requestUrl: string,
    { arg }: { arg: { body?: BodyType; method: HttpMethod } }
  ): Promise<ReturnType> => {
    const response = await fetch(requestUrl, {
      method: arg.method,
      headers: getDefaultApiHeaders(),
      body: arg.body === undefined ? undefined : JSON.stringify(arg.body),
    });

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

  const { trigger, data, error, isMutating } = useSWRMutation<
    ReturnType,
    Error,
    string,
    { body?: BodyType; method: HttpMethod }
  >(url, mutationFetcher);

  return {
    data: data ?? null,
    loading: isMutating,
    error: error ?? null,
    execute: async (body?: BodyType) => {
      const result = await trigger({ body, method });

      await Promise.all(
        revalidatePaths.map((revalidatePath) => mutate(buildApiUrl(revalidatePath)))
      );

      return result;
    },
  };
}