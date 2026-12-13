import { avatarTint } from "@/utils/format/avatar-tint";
import { cn } from "@hirelens/client-utils/cn";
import { SafeImage } from "@/components/media/safe-image";

const WHITESPACE_SEPARATOR = /\s+/;

function getInitials(name: string): string {
  const parts = name.trim().split(WHITESPACE_SEPARATOR).filter(Boolean);
  if (parts.length === 0) {
    return "C";
  }
  const firstPart = parts[0];
  if (!firstPart) {
    return "C";
  }
  if (parts.length === 1) {
    return firstPart.slice(0, 2).toUpperCase();
  }
  const lastPart = parts.at(-1);
  if (!lastPart) {
    return firstPart.slice(0, 2).toUpperCase();
  }
  const firstInitial = firstPart[0];
  const lastInitial = lastPart[0];
  if (!(firstInitial && lastInitial)) {
    return "C";
  }
  return `${firstInitial}${lastInitial}`.toUpperCase();
}

export function TalentPoolCandidateAvatar(input: {
  name: string;
  avatar?: string | null;
}) {
  if (input.avatar) {
    return (
      <SafeImage
        alt={input.name}
        className="h-10 w-10 rounded-full object-cover shadow-xs ring-1 ring-border"
        fallbackSrc={`https://ui-avatars.com/api/?name=${encodeURIComponent(input.name)}&background=random`}
        height={40}
        src={input.avatar}
        width={40}
      />
    );
  }
  return (
    <div
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold text-xs",
        avatarTint(input.name)
      )}
    >
      {getInitials(input.name)}
    </div>
  );
}
