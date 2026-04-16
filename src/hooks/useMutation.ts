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
  cacheKeyPath?: string;
  method?: HttpMethod;
  revalidatePaths?: string[];
}

export function useMutation<ReturnType, BodyType>({
  path,
  cacheKeyPath,
  method = 'POST',
  revalidatePaths = [],
}: UseMutationConfig) {
  const requestUrl = buildApiUrl(path);
  const cacheKey = buildApiUrl(cacheKeyPath ?? path);
  const { mutate } = useSWRConfig();

  type MutationArg = { body?: BodyType; method: HttpMethod };

  const mutationFetcher = async (
    _cacheKey: string,
    { arg }: { arg: MutationArg }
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
    MutationArg
  >(cacheKey, mutationFetcher);

  type ExecuteOptions = {
    optimisticData?: unknown | ((currentData: unknown) => unknown);
    populateCache?: boolean | ((result: ReturnType, currentData: unknown) => unknown);
    rollbackOnError?: boolean;
    revalidate?: boolean;
    throwOnError?: boolean;
  };

  return {
    data: data ?? null,
    loading: isMutating,
    error: error ?? null,
    execute: async (body?: BodyType, options?: ExecuteOptions) => {
      const result = await trigger(
        { body, method },
        options as Parameters<typeof trigger>[1]
      );

      await Promise.all(
        revalidatePaths.map((revalidatePath) => mutate(buildApiUrl(revalidatePath)))
      );

      return result;
    },
  };
}