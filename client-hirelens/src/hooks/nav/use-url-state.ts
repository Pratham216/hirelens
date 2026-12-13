import { useSearchParams } from "react-router-dom";

export interface UrlStateOptions<T> {
  parse: (params: URLSearchParams) => T;
  serialize: (value: T) => Record<string, string | null>;
  isEqual: (a: T, b: T) => boolean;
}

export function useUrlState<T>(
  options: UrlStateOptions<T>
): readonly [T, (next: T | ((prev: T) => T)) => void] {
  const { parse, serialize, isEqual } = options;
  const [searchParams, setSearchParams] = useSearchParams();
  const value = parse(searchParams);

  const setValue = (nextInput: T | ((prev: T) => T)) => {
    const current = parse(searchParams);
    const resolved =
      typeof nextInput === "function"
        ? (nextInput as (prevValue: T) => T)(current)
        : nextInput;
    if (isEqual(current, resolved)) {
      return;
    }
    setSearchParams(
      (prevParams) => {
        const nextParams = new URLSearchParams(prevParams);
        const entries = serialize(resolved);
        for (const [key, entryValue] of Object.entries(entries)) {
          if (entryValue === null) {
            nextParams.delete(key);
          } else {
            nextParams.set(key, entryValue);
          }
        }
        return nextParams;
      },
      { replace: true }
    );
  };

  return [value, setValue] as const;
}
