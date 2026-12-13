import { lazy, Suspense } from "react";
import { SectionHeader } from "@/components/data-display/section-header";
import { Loader } from "@/components/primitives/ui-kit";

const SimpleTiptapEditor = lazy(() =>
  import("@/components/forms/simple-tiptap-editor").then((m) => ({
    default: m.SimpleTiptapEditor,
  }))
);

interface AboutJobSectionProps {
  content: string;
  onContentChange?: (content: string) => void;
  readOnly?: boolean;
}

function AboutJobSection({
  content,
  onContentChange,
  readOnly = false,
}: AboutJobSectionProps) {
  return (
    <div className="mt-4">
      <div className="rounded-xl bg-brand-100 pb-4 text-black">
        <SectionHeader
          showTooltip={false}
          title={
            <>
              About the job <span className="text-danger-600">*</span>
            </>
          }
        />
        <div className="mx-4 mt-4 mb-0 rounded-xl bg-white">
          <Suspense
            fallback={<Loader fullPage={false} message="Loading editor..." />}
          >
            <SimpleTiptapEditor
              borderless
              content={content || ""}
              height="auto"
              key={readOnly ? content || "" : "about-job-editable"}
              onChange={(newContent) => {
                if (onContentChange) {
                  onContentChange(newContent);
                }
              }}
              placeholder="Enter job description..."
              readOnly={readOnly}
            />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

export default AboutJobSection;
