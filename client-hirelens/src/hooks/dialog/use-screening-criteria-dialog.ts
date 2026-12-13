import { useState } from "react";

export function useCandidateConfirmDialog() {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  return { isPopupOpen, setIsPopupOpen };
}
