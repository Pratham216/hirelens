import { useEventListener } from "usehooks-ts";

export function useCandidateProfileKeyboard(
  onClose: () => void,
  onPrevious: () => void,
  onNext: () => void
) {
  useEventListener("keydown", (e) => {
    const activeElement = document.activeElement;
    const isTyping =
      activeElement &&
      (activeElement.tagName === "INPUT" ||
        activeElement.tagName === "TEXTAREA" ||
        activeElement.getAttribute("contenteditable") === "true");

    if (isTyping) {
      return;
    }

    if (e.key === "Escape") {
      onClose();
    } else if (e.key === "ArrowLeft") {
      onPrevious();
    } else if (e.key === "ArrowRight") {
      onNext();
    }
  });
}
