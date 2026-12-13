import { zodResolver } from "@hookform/resolvers/zod";
import {
  type FieldValues,
  type UseFormProps,
  type UseFormReturn,
  useForm,
} from "react-hook-form";

export function useAppForm<TValues extends FieldValues, TTransformed = TValues>(
  schema: Parameters<typeof zodResolver>[0],
  defaultValues: UseFormProps<TValues, unknown, TTransformed>["defaultValues"],
  options: Omit<
    UseFormProps<TValues, unknown, TTransformed>,
    "resolver" | "defaultValues"
  > = {}
): UseFormReturn<TValues, unknown, TTransformed> {
  return useForm<TValues, unknown, TTransformed>({
    ...options,
    resolver: zodResolver(schema) as UseFormProps<
      TValues,
      unknown,
      TTransformed
    >["resolver"],
    defaultValues,
  });
}
