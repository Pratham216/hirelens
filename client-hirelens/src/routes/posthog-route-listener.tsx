import { useSyncExternalStore } from "react";
import {
  getBrowserPath,
  subscribeBrowserPathname,
} from "@/routes/subscribe-browser-pathname.util";
import { analytics } from "@/services/analytics";

function captureBrowserPageview(): void {
  const { hash, pathname, search } = window.location;
  analytics.capturePageview("$pageview", { hash, pathname, search });
}

function subscribePageviewCapture(notify: () => void): () => void {
  captureBrowserPageview();
  return subscribeBrowserPathname(() => {
    captureBrowserPageview();
    notify();
  });
}

export function PostHogRouteListener(): null {
  useSyncExternalStore(subscribePageviewCapture, getBrowserPath);

  return null;
}
