import toast, {
  type DefaultToastOptions,
  type Renderable,
  type Toast,
  type ToastOptions,
  type ValueOrFunction,
} from "react-hot-toast";

export type NotifyMessage = ValueOrFunction<Renderable, Toast>;
export type NotifyOptions = ToastOptions;

export const notify = {
  success: (message: NotifyMessage, options?: NotifyOptions): string =>
    toast.success(message, options),
  error: (message: NotifyMessage, options?: NotifyOptions): string =>
    toast.error(message, options),
  loading: (message: NotifyMessage, options?: NotifyOptions): string =>
    toast.loading(message, options),
  custom: (message: NotifyMessage, options?: NotifyOptions): string =>
    toast.custom(message, options),
  promise: <T>(
    task: Promise<T> | (() => Promise<T>),
    messages: {
      loading: Renderable;
      success?: ValueOrFunction<Renderable, T>;
      error?: ValueOrFunction<Renderable, unknown>;
    },
    options?: DefaultToastOptions
  ): Promise<T> => toast.promise(task, messages, options),
  dismiss: (toastId?: string): void => {
    toast.dismiss(toastId);
  },
};
