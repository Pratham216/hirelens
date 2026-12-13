import { Check, Copy, Mail, Phone } from "lucide-react";
import type React from "react";
import { useCopyToClipboard } from "usehooks-ts";
import { LinkButton } from "@/components/primitives/link-button";
import { useNotify } from "@/hooks/feedback/use-notify";

export interface CopyableTextProps {
  text: string;
  title: string;
  iconType: "mail" | "phone";
}

export const CopyableText: React.FC<CopyableTextProps> = ({
  text,
  title,
  iconType,
}) => {
  const notify = useNotify();
  const [copiedText, copy] = useCopyToClipboard();
  const copied = copiedText === text;

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await copy(text);
    if (ok) {
      notify.success(`${title} copied!`, { id: text });
    } else {
      notify.error(`Failed to copy ${title}`);
    }
  };

  return (
    <LinkButton
      className="group inline-flex items-center text-left"
      onClick={handleCopy}
      size="sm"
      type="button"
    >
      {iconType === "mail" ? (
        <Mail className="mr-1.5 h-3.5 w-3.5 shrink-0 text-fg-muted transition-colors group-hover:text-brand-600" />
      ) : (
        <Phone className="mr-1.5 h-3.5 w-3.5 shrink-0 text-fg-muted transition-colors group-hover:text-brand-600" />
      )}
      <span className="mr-1.5 break-all">{text}</span>
      <span className="inline-flex shrink-0 items-center justify-center p-0.5 text-fg-muted transition-colors group-hover:text-brand-600">
        {copied ? (
          <Check className="h-3.5 w-3.5 text-success-600" />
        ) : (
          <Copy className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
        )}
      </span>
    </LinkButton>
  );
};
