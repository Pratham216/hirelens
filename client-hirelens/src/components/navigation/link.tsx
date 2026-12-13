import { HoverCard } from "radix-ui";
import type React from "react";
import { Link } from "react-router-dom";
import { paths } from "@/routes/route-paths";

interface HoverModalProps {
  content: React.ReactNode;
  children: React.ReactNode;
}

const HoverModal: React.FC<HoverModalProps> = ({ content, children }) => (
  <HoverCard.Root>
    <HoverCard.Trigger asChild>{children}</HoverCard.Trigger>
    <HoverCard.Portal>
      <HoverCard.Content
        className="z-20 max-w-200 rounded-md border border-border-strong bg-white p-1 text-fg shadow-lg"
        sideOffset={5}
      >
        {content}
        <HoverCard.Arrow className="fill-white" />
      </HoverCard.Content>
    </HoverCard.Portal>
  </HoverCard.Root>
);

export { HoverModal };

const ForgotPasswordLink: React.FC = () => (
  <Link
    className="font-medium text-brand-600 text-sm hover:cursor-pointer hover:text-brand-700 hover:underline"
    to={paths.forgotPassword()}
  >
    Forgot password?
  </Link>
);

export { ForgotPasswordLink };
