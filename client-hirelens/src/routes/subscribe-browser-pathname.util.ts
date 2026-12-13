type BrowserPathnameListener = () => void;

const listeners = new Set<BrowserPathnameListener>();
let historyPatched = false;

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function patchHistoryMethod(method: "pushState" | "replaceState"): void {
  const original = history[method];
  history[method] = function patchedHistoryMethod(
    this: History,
    ...args: Parameters<History["pushState"]>
  ) {
    const result = original.apply(this, args);
    notifyListeners();
    return result;
  };
}

function ensureHistoryPatched(): void {
  if (historyPatched) {
    return;
  }
  historyPatched = true;
  patchHistoryMethod("pushState");
  patchHistoryMethod("replaceState");
  window.addEventListener("popstate", notifyListeners);
  window.addEventListener("hashchange", notifyListeners);
}

export function subscribeBrowserPathname(
  onStoreChange: BrowserPathnameListener
): () => void {
  ensureHistoryPatched();
  listeners.add(onStoreChange);
  return () => {
    listeners.delete(onStoreChange);
  };
}

export function getBrowserPathname(): string {
  return window.location.pathname;
}

export function getBrowserPath(): string {
  return `${window.location.pathname}${window.location.search}${window.location.hash}`;
}
