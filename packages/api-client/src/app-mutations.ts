import {
  type QueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

export interface AppMutationConfig<
  TData,
  TError,
  TVariables,
  TContext = unknown,
> extends Omit<
    UseMutationOptions<TData, TError, TVariables, TContext>,
    "mutationFn" | "onMutate" | "onSuccess" | "onError" | "onSettled"
  > {
  mutationFn: UseMutationOptions<
    TData,
    TError,
    TVariables,
    TContext
  >["mutationFn"];
  invalidate?: readonly (readonly unknown[])[];
  refetch?: readonly (readonly unknown[])[];
  onMutate?: (
    variables: TVariables,
    queryClient: QueryClient
  ) => TContext | Promise<TContext>;
  onSuccess?: (
    data: TData,
    variables: TVariables,
    context: TContext,
    queryClient: QueryClient
  ) => void | Promise<void>;
  onError?: (
    error: TError,
    variables: TVariables,
    context: TContext | undefined,
    queryClient: QueryClient
  ) => void | Promise<void>;
  onSettled?: (
    data: TData | undefined,
    error: TError | null,
    variables: TVariables,
    context: TContext | undefined,
    queryClient: QueryClient
  ) => void | Promise<void>;
}

export function useAppMutation<TData, TError, TVariables, TContext = unknown>(
  config: AppMutationConfig<TData, TError, TVariables, TContext>
) {
  const queryClient = useQueryClient();
  const {
    invalidate,
    refetch,
    onMutate,
    onSuccess,
    onError,
    onSettled,
    ...rest
  } = config;
  return useMutation<TData, TError, TVariables, TContext>({
    ...rest,
    onMutate: onMutate
      ? (variables: TVariables) => onMutate(variables, queryClient)
      : undefined,
    onSuccess: async (data, variables, context) => {
      if (invalidate) {
        await Promise.all(
          invalidate.map((queryKey) =>
            queryClient.invalidateQueries({ queryKey })
          )
        );
      }
      if (refetch) {
        await Promise.all(
          refetch.map((queryKey) => queryClient.refetchQueries({ queryKey }))
        );
      }
      await onSuccess?.(data, variables, context, queryClient);
    },
    onError: async (error, variables, context) => {
      await onError?.(error, variables, context, queryClient);
    },
    onSettled: async (data, error, variables, context) => {
      await onSettled?.(data, error, variables, context, queryClient);
    },
  });
}

export interface AppQueryConfig<TData>
  extends Omit<UseQueryOptions<TData>, "queryKey" | "queryFn"> {
  queryKey: readonly unknown[];
  queryFn: () => Promise<TData>;
}

export function useAppQuery<TData>(config: AppQueryConfig<TData>) {
  const { retry = 1, ...rest } = config;
  return useQuery<TData>({ retry, ...rest });
}
