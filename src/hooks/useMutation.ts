import useSWRMutation from 'swr/mutation';
import { useMemo } from 'react';
import { useSWRConfig } from 'swr';
import {
  buildApiUrl,
  getApiErrorMessage,
  getDefaultApiHeaders,
} from '@/lib/apiClient';

type HttpMethod = 'POST' | 'PUT' | 'DELETE' | 'PATCH';

interface UseMutationConfig {
  path?: string;
  url?: string;
  cacheKeyPath?: string;
  method?: HttpMethod;
  revalidatePaths?: string[];
  optimisticData?: unknown | ((currentData: unknown) => unknown);
}

export function useMutation<ReturnType, BodyType>({
  path,
  url,
  cacheKeyPath,
  method = 'POST',
  revalidatePaths = [],
  optimisticData,
}: UseMutationConfig) {
  const resolvedPath = path ?? url;
  const requestUrl = useMemo(() => buildApiUrl(resolvedPath), [resolvedPath]);
  const cacheKey = useMemo(
    () => (cacheKeyPath ? buildApiUrl(cacheKeyPath) : requestUrl),
    [cacheKeyPath, requestUrl]
  );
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
    data,
    isMutating,
    loading: isMutating,
    error,
    execute: async (body?: BodyType, options?: ExecuteOptions) => {
      const throwOnErrorByDefault = optimisticData ? false : true;
      const triggerOptions = options
        ? ({
          throwOnError: throwOnErrorByDefault,
          ...options,
        } as Parameters<typeof trigger>[1])
        : throwOnErrorByDefault === false
          ? ({ throwOnError: false } as Parameters<typeof trigger>[1])
          : undefined;

      const result = await trigger(
        { body, method },
        triggerOptions
      );

      await Promise.all(
        revalidatePaths.map((revalidatePath) => mutate(buildApiUrl(revalidatePath)))
      );

      return result;
    },
  };
}