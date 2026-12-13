import { useState } from "react";
import { useInterval } from "usehooks-ts";
import img from "@/assets/hirelens-logo.svg";

interface LoadingScreenProps {
  loading: boolean;
  texts: string[];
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

const Loading = ({ loading, texts }: LoadingScreenProps) => {
  const loadingText = useRotatingText(texts, loading);

  if (!loading) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex h-full w-full items-center justify-center bg-overlay/40">
      <div className="flex flex-col items-center bg-transparent">
        <div>
          <img
            alt="HireLens"
            className="h-fit w-12"
            height="48"
            src={img}
            width="48"
          />
        </div>
        <p className="ml-4 text-white">{loadingText}</p>
      </div>
    </div>
  );
};

export { Loading };
