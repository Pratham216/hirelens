import { cn } from "@hirelens/client-utils/cn";
import { useState } from "react";
import { useInterval } from "usehooks-ts";
import img from "@/assets/hirelens-logo.svg";

interface InlineLoadingProps {
  loading: boolean;
  texts: string[];
  className?: string;
}

function useRotatingText(texts: string[], active: boolean): string | undefined {
  const [textIndex, setTextIndex] = useState(0);

  useInterval(
    () => {
      setTextIndex((i) => (texts.length > 0 ? (i + 1) % texts.length : 0));
    },
    active && texts.length > 0 ? 1500 : null
  );

  return texts[textIndex] ?? texts[0];
}

const InlineLoading = ({
  loading,
  texts,
  className = "",
}: InlineLoadingProps) => {
  const loadingText = useRotatingText(texts, loading);

  if (!loading) {
    return null;
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center border-2 border-border-strong border-dashed bg-surface-muted p-8",
        className
      )}
    >
      <div className="mb-4 h-12 w-12 animate-spin rounded-full border-brand-500 border-b-2" />
      <div className="mb-4">
        <img
          alt="HireLens"
          className="h-fit w-12"
          height="48"
          src={img}
          width="48"
        />
      </div>
      <p
        aria-live="polite"
        className="flex min-h-12 items-center text-center font-medium text-fg-muted"
      >
        {loadingText}
      </p>
    </div>
  );
};

export { InlineLoading };
