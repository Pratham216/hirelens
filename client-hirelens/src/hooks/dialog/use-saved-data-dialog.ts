import { useState } from "react";

export function useSavedDataDialog(initialOpen: boolean) {
  const [isSavedDataOpen, setSavedDataOpen] = useState(initialOpen);
  return { isSavedDataOpen, setSavedDataOpen };
}
