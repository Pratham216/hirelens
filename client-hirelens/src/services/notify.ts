import {
  type NotifyMessage as BaseNotifyMessage,
  type NotifyOptions as BaseNotifyOptions,
  notify as baseNotify,
} from "@hirelens/client-utils/notify";

export type NotifyMessage = BaseNotifyMessage;
export type NotifyOptions = BaseNotifyOptions;
export const notify = baseNotify;
