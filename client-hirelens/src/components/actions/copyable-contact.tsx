import type { LucideIcon } from "lucide-react";
import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { useCopyToClipboard } from "usehooks-ts";
import { notify } from "@/services/notify";

export interface CopyableContactProps {
  icon: LucideIcon;
  value: string;
  label: string;
}

const COPIED_RESET_MS = 1500;

export function CopyableContact({
  icon: Icon,
  value,
  label,
}: CopyableContactProps) {
  const [, copy] = useCopyToClipboard();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = window.setTimeout(() => setCopied(false), COPIED_RESET_MS);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    copy(value).then((ok) => {
      notify.dismiss();
      if (ok) {
        setCopied(true);
        notify.success(`${label} copied`);
      } else {
        notify.error(`Could not copy ${label.toLowerCase()}`);
      }
    });
  };

  const StatusIcon = copied ? Check : Copy;

  return (
    <button
      aria-label={`Copy ${label.toLowerCase()} ${value}`}
      className="group/copy relative -mx-1 flex min-w-0 max-w-full cursor-pointer items-center gap-1.5 rounded px-1 py-0.5 text-left text-fg-muted text-xs transition-colors hover:bg-brand-50 hover:text-brand-700"
      onClick={handleCopy}
      type="button"
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span className="truncate">{value}</span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1 z-20 mb-1 whitespace-nowrap rounded-md bg-brand-800 px-2 py-1 font-medium text-[11px] text-white opacity-0 shadow-md transition-opacity delay-300 group-hover/copy:opacity-100 group-focus-visible/copy:opacity-100"
      >
        {copied ? "Copied" : `Copy ${label.toLowerCase()}`}
      </span>
      <StatusIcon
        className={
          copied
            ? "h-3 w-3 shrink-0 text-success-600"
            : "h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover/copy:opacity-100 group-focus-visible/copy:opacity-100"
        }
      />
    </button>
  );
}
