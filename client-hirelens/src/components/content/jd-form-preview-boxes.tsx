import type { ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { JDPreview } from "@/components/content/jd-preview";

interface JDFormPreviewBoxesProps {
  children: ReactNode;
  formClassName?: string;
  fullText: string;
  jobTitle?: string;
}

export function JDFormPreviewBoxes({
  children,
  formClassName,
  fullText,
  jobTitle,
}: JDFormPreviewBoxesProps) {
  const leftRef = useRef<HTMLDivElement>(null);
  const [leftHeight, setLeftHeight] = useState<number | null>(null);

  useLayoutEffect(() => {
    const leftEl = leftRef.current;
    if (!leftEl) {
      return;
    }

    const updateHeight = () => {
      setLeftHeight(leftEl.getBoundingClientRect().height);
    };

    updateHeight();

    const observer = new ResizeObserver(updateHeight);
    observer.observe(leftEl);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex w-full flex-col justify-between gap-6 lg:flex-row lg:items-start">
      <div className={formClassName} ref={leftRef}>
        {children}
      </div>
      <JDPreview
        fullText={fullText}
        jobTitle={jobTitle}
        maxHeight={leftHeight}
      />
    </div>
  );
}
