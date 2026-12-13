import {
  QueryCache,
  QueryClient,
  type QueryClientConfig,
  type QueryKey,
} from "@tanstack/react-query";

export interface CreateQueryClientOptions {
  refetchOnWindowFocus?: boolean;
  onQueryError?: (
    error: Error,
    query: { queryKey: QueryKey; state: unknown }
  ) => void;
  onMutationError?: (error: Error, variables: unknown) => void;
}

const SHARED_QUERY_DEFAULTS: NonNullable<
  QueryClientConfig["defaultOptions"]
>["queries"] = {
  staleTime: 30 * 1000,
  gcTime: 5 * 60 * 1000,
  retry: 1,
  refetchOnReconnect: false,
};

export function createQueryClient(
  options: CreateQueryClientOptions = {}
): QueryClient {
  const {
    refetchOnWindowFocus = false,
    onQueryError,
    onMutationError,
  } = options;

  return new QueryClient({
    defaultOptions: {
      queries: {
        ...SHARED_QUERY_DEFAULTS,
        refetchOnWindowFocus,
      },
      mutations: {
        onError: (error, variables) => {
          onMutationError?.(error, variables);
        },
      },
    },
    queryCache: new QueryCache({
      onError: (error, query) => {
        onQueryError?.(error, query);
      },
    }),
  });
}

export interface AppQueryClientOptions {
  refetchOnWindowFocus?: boolean;
  captureError?: (error: Error, info?: Record<string, unknown>) => void;
}

export function createAppQueryClient(
  options: AppQueryClientOptions = {}
): QueryClient {
  const { refetchOnWindowFocus = false, captureError } = options;

  return createQueryClient({
    refetchOnWindowFocus,
    onMutationError: (error, variables) => {
      captureError?.(error, {
        errorType: "react_query_mutation_error",
        variables: JSON.stringify(variables),
      });
    },
    onQueryError: (error, query) => {
      captureError?.(error, {
        errorType: "react_query_error",
        queryKey: JSON.stringify(query.queryKey),
        queryState: JSON.stringify(query.state),
      });
    },
  });
}
