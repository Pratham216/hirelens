import axios from "axios";

export const bareHttp = axios;
export const isAxiosError = axios.isAxiosError;

export type AxiosError<T = unknown, D = unknown> = import("axios").AxiosError<
  T,
  D
>;
export type AxiosProgressEvent = import("axios").AxiosProgressEvent;
export type AxiosResponse<
  T = unknown,
  D = unknown,
> = import("axios").AxiosResponse<T, D>;
