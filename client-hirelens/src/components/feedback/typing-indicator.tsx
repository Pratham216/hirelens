interface TypingIndicatorProps {
  typingUserNames: string[];
}

export function TypingIndicator({ typingUserNames }: TypingIndicatorProps) {
  if (typingUserNames.length === 0) {
    return null;
  }

  const text =
    typingUserNames.length === 1
      ? `${typingUserNames[0]} is typing...`
      : `${typingUserNames.length} people are typing...`;

  return (
    <div className="flex items-center gap-2 px-3 py-2">
      <div className="flex items-center gap-1 rounded-full bg-surface-muted px-3 py-1.5">
        <span className="flex gap-0.5">
          <span className="anim-delay-0 h-1.5 w-1.5 animate-bounce rounded-full bg-brand-500" />
          <span className="anim-delay-150 h-1.5 w-1.5 animate-bounce rounded-full bg-brand-500" />
          <span className="anim-delay-300 h-1.5 w-1.5 animate-bounce rounded-full bg-brand-500" />
        </span>
        <span className="font-medium text-brand-500 text-xs">{text}</span>
      </div>
    </div>
  );
}
