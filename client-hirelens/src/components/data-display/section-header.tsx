import type React from "react";
import type { ReactNode } from "react";
import { HoverModal } from "@/components/navigation/link";

interface SectionHeaderProps {
  title: ReactNode;
  showTooltip?: boolean;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  showTooltip = true,
}) => {
  const priorityTooltipContent = (
    <div className="w-200 p-2.5 text-black text-sm">
      <p className="mb-2.5 font-semibold text-black">Priority:</p>
      <p className="font-medium text-black">
        <span className="font-semibold">Must Have:</span> A critical
        non-negotiable requirement for success in the role.
      </p>
      <p className="font-medium text-black">
        <span className="font-semibold">Important:</span> A highly desirable
        skill that enhances the candidate&apos;s fit but can be compensated with
        training.
      </p>
      <p className="font-medium text-black">
        <span className="font-semibold">Good to Have:</span> An optional bonus
        that adds value but isn&apos;t necessary.
      </p>
    </div>
  );

  return (
    <div className="flex w-full">
      <div className="relative inline-block rounded-br-2xl bg-white before:absolute before:-bottom-5.25 before:left-0 before:h-5.25 before:w-5 before:bg-white after:absolute after:top-0 after:-right-5.25 after:h-5.25 after:w-5.25 after:rounded-tl-3xl after:bg-brand-100">
        <div className="relative p-2.5 text-xl before:absolute before:-bottom-5.25 before:left-0 before:h-5.25 before:w-5 before:rounded-tl-3xl before:bg-brand-100 after:absolute after:top-0 after:-right-5.25 after:h-5.25 after:w-5.25 after:bg-white">
          {title}
        </div>
      </div>
      <span className="text-sm">
        {showTooltip ? (
          <HoverModal content={priorityTooltipContent}>
            <span className="mt-3 ml-4 flex items-center gap-1 text-sm opacity-70">
              Priority
              <img
                alt="info"
                height="16"
                src="https://img.icons8.com/small/16/info.png"
                width="16"
              />
            </span>
          </HoverModal>
        ) : null}
      </span>
    </div>
  );
};

export { SectionHeader };
