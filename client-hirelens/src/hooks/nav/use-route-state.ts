import { useSyncExternalStore } from "react";
import {
  getBrowserPathname,
  subscribeBrowserPathname,
} from "@/routes/subscribe-browser-pathname.util";

export function useBrowserPathname(): string {
  return useSyncExternalStore(
    subscribeBrowserPathname,
    getBrowserPathname,
    getBrowserPathname
  );
}
