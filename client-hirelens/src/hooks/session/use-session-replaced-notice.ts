import { useRef } from "react";
import { notify } from "@/services/notify";
import { consumeSessionReplacedFlag } from "@/utils/storage/keys";

export function useSessionReplacedNotice() {
  const sessionReplacedRef = useRef<boolean | null>(null);
  if (sessionReplacedRef.current === null) {
    const replaced = consumeSessionReplacedFlag();
    sessionReplacedRef.current = replaced;
    if (replaced) {
      notify.error(
        "This account was signed in on another device. You've been logged out."
      );
    }
  }
}
