import { avatarTint } from "@/utils/format/avatar-tint";
import { cn } from "@hirelens/client-utils/cn";
import { getNameInitials } from "@hirelens/shared-utils/name-initials";

/** Initials avatar with a stable colour per person. */
export function ChatAvatar({
  name,
  size = "md",
}: {
  name: string;
  size?: "sm" | "md";
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-semibold uppercase",
        size === "md" ? "h-10 w-10 text-sm" : "h-8 w-8 text-xs",
        avatarTint(name)
      )}
    >
      {getNameInitials(name)}
    </span>
  );
}
