import type React from "react";
import { HoverModal } from "@/components/navigation/link";

const WelcomeBanner: React.FC = () => {
  const welcomeTooltipContent = (
    <div className="max-w-md p-2.5">
      <h3 className="mb-2 font-semibold text-fg text-lg">
        Set your screening criteria
      </h3>
      <h3 className="mb-0 pb-0 text-fg text-sm">
        Here&apos;s how you can make the most of this page:
      </h3>
      <ul className="list-inside pl-5 text-fg text-sm">
        <li>
          <strong>• Review</strong> the listed skills and requirements.
        </li>
        <li>
          <strong>• Set Priorities</strong> by marking each as must have,
          important, or good to have.
        </li>
        <li>
          <strong>• Edit</strong>, <strong>Add</strong>, or{" "}
          <strong>Remove</strong> any points to ensure the list aligns perfectly
          with your hiring needs.
        </li>
      </ul>
    </div>
  );

  return (
    <HoverModal content={welcomeTooltipContent}>
      <div className="flex w-full items-center justify-between gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-left focus:outline-none">
        <p className="min-w-0 flex-1 font-medium text-brand-800 text-sm">
          From your job description, HireLens suggested these skills. Review and adjust them:
        </p>
        <span aria-hidden="true" className="block h-4 w-4 shrink-0 text-brand-600">
          <svg
            fill="none"
            height={16}
            stroke="currentColor"
            viewBox="0 0 24 24"
            width={16}
            xmlns="http://www.w3.org/2000/svg"
          >
            <title>How this page works</title>
            <circle cx="12" cy="12" r="10" />
            <path
              d="M12 16V12M12 8H12.01"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
            />
          </svg>
        </span>
      </div>
    </HoverModal>
  );
};

export { WelcomeBanner };
