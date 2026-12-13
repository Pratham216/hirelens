import type { KeyboardEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

export function useDismissableMenu<
  T extends HTMLElement = HTMLDivElement,
  TToggle extends HTMLElement = HTMLElement,
>(initialOpen?: boolean) {
  const menuRef = useRef<T | null>(null);
  const toggleRef = useRef<TToggle | null>(null);
  const [open, setOpen] = useState(initialOpen ?? false);
  const close = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target === null) {
        return;
      }
      const inMenu = menuRef.current?.contains(target) ?? false;
      const inToggle = toggleRef.current?.contains(target) ?? false;
      if (!(inMenu || inToggle)) {
        close();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [close]);
  const handleMenuKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key !== "Escape") {
        return;
      }
      if (!open) {
        return;
      }
      close();
    },
    [open, close]
  );

  return {
    menuRef,
    toggleRef,
    open,
    setOpen,
    close,
    onKeyDown: handleMenuKeyDown,
  };
}
