import type { ComponentType } from "react";

interface RoutePageModule {
  default: ComponentType;
}
export type RoutePageFactory = () => Promise<RoutePageModule>;

const loadedPages = new Map<RoutePageFactory, ComponentType>();

export function loadRoutePage(
  factory: RoutePageFactory
): Promise<ComponentType> {
  const cached = loadedPages.get(factory);
  if (cached) {
    return Promise.resolve(cached);
  }

  return factory().then((mod) => {
    loadedPages.set(factory, mod.default);
    return mod.default;
  });
}

/** The page component if it has already been loaded, else undefined. */
export function getLoadedRoutePage(
  factory: RoutePageFactory
): ComponentType | undefined {
  return loadedPages.get(factory);
}

export function preloadRoutePage(factory: RoutePageFactory): void {
  loadRoutePage(factory);
}
