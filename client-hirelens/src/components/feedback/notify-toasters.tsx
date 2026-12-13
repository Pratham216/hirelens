import { cn } from "@hirelens/client-utils/cn";
import { AlertCircle, CheckCircle2, Info, Loader2, X } from "lucide-react";
import type { ReactElement } from "react";
import toast, {
  type DefaultToastOptions,
  resolveValue,
  type Toast,
  Toaster,
} from "react-hot-toast";

const DEFAULT_TOAST_OPTIONS: DefaultToastOptions = {
  duration: 4000,
  success: { duration: 4000 },
  error: { duration: 6000 },
};

const TONE = {
  success: {
    Icon: CheckCircle2,
    icon: "bg-success-50 text-success-600",
    bar: "bg-success-500",
  },
  error: {
    Icon: AlertCircle,
    icon: "bg-danger-50 text-danger-600",
    bar: "bg-danger-500",
  },
  loading: {
    Icon: Loader2,
    icon: "bg-brand-50 text-brand-600",
    bar: "bg-brand-500",
  },
  blank: {
    Icon: Info,
    icon: "bg-info-50 text-info-600",
    bar: "bg-info-500",
  },
} as const;

function ToastCard({ t }: { t: Toast }) {
  const message = resolveValue(t.message, t);

  // Rich toasts (e.g. "resumes processed") bring their own layout.
  if (t.type === "custom") {
    return (
      <div className={t.visible ? "hl-toast-in" : "hl-toast-out"}>
        {message}
      </div>
    );
  }

  const tone = TONE[t.type as keyof typeof TONE] ?? TONE.blank;
  const { Icon } = tone;
  const showBar = t.type !== "loading" && Number.isFinite(t.duration);

  return (
    <div
      className={cn(
        "pointer-events-auto relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-xl border border-border bg-white py-3 pr-3 pl-3.5 shadow-lg ring-1 ring-black/5",
        t.visible ? "hl-toast-in" : "hl-toast-out"
      )}
      {...t.ariaProps}
    >
      <span
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
          tone.icon
        )}
      >
        <Icon
          aria-hidden="true"
          className={cn("h-4.5 w-4.5", t.type === "loading" && "animate-spin")}
        />
      </span>
      <div className="wrap-break-word min-w-0 flex-1 self-center whitespace-normal text-fg text-sm leading-snug">
        {message}
      </div>
      {t.type === "loading" ? null : (
        <button
          aria-label="Dismiss notification"
          className="-mt-0.5 -mr-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-fg-muted hover:bg-surface-muted hover:text-fg"
          data-no-grow
          onClick={() => toast.dismiss(t.id)}
          type="button"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      )}
      {showBar ? (
        <span
          aria-hidden="true"
          className={cn(
            "hl-toast-bar absolute bottom-0 left-0 h-0.5 w-full origin-left",
            tone.bar
          )}
          style={{ animationDuration: `${t.duration}ms` }}
        />
      ) : null}
    </div>
  );
}

export function NotifyToaster(): ReactElement {
  return (
    <Toaster
      containerStyle={{ top: 76, right: 20 }}
      gutter={10}
      position="top-right"
      toasterId="default"
      toastOptions={DEFAULT_TOAST_OPTIONS}
    >
      {(t) => <ToastCard t={t} />}
    </Toaster>
  );
}
