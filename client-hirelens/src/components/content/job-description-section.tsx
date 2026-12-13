import { ChevronDown } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { PreviewSection } from "@/components/content/preview-section";
import { TiptapPreview } from "@/components/content/tiptap-preview";

interface JobDescriptionSectionProps {
  jobTitle: string;
  jdHtml: string;
}

/** Height of the collapsed preview, in px. */
const COLLAPSED_HEIGHT = 260;

function JobDescriptionSection({
  jobTitle: _jobTitle,
  jdHtml,
}: JobDescriptionSectionProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);

  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) {
      return;
    }
    const measure = () => setOverflows(el.scrollHeight > COLLAPSED_HEIGHT + 40);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const collapsed = overflows && !expanded;

  return (
    <PreviewSection title="Job description">
      <div className="relative -mx-4 -my-2">
        <div
          className="overflow-hidden transition-[max-height] duration-300 ease-out"
          style={{
            maxHeight: collapsed
              ? COLLAPSED_HEIGHT
              : (contentRef.current?.scrollHeight ?? 10_000),
          }}
        >
          <div ref={contentRef}>
            <TiptapPreview
              borderless={true}
              compactJDPreview={true}
              content={jdHtml || ""}
              height="auto"
              key={jdHtml || ""}
            />
          </div>
        </div>
        {collapsed ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-b from-white/0 via-white/80 to-white backdrop-blur-[1.5px] [mask-image:linear-gradient(to_bottom,transparent,black_60%)]"
          />
        ) : null}
      </div>
      {overflows ? (
        <div className="relative mt-2 flex justify-center">
          <button
            aria-expanded={expanded}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-1.5 font-medium text-brand-700 text-sm shadow-2xs hover:border-brand-300 hover:bg-brand-50"
            onClick={() => setExpanded((value) => !value)}
            type="button"
          >
            {expanded ? "Show less" : "Show more"}
            <ChevronDown
              aria-hidden="true"
              className={`h-4 w-4 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      ) : null}
    </PreviewSection>
  );
}

export default JobDescriptionSection;
