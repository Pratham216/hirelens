import { Check } from "lucide-react";
import type React from "react";
import logo from "@/assets/hirelens-logo.svg";

interface BrandMarkProps {
  brandName: string;
  brandLogoSrc?: string | null;
}

function BrandMark({ brandName, brandLogoSrc }: BrandMarkProps) {
  const trimmedBrandLogo =
    typeof brandLogoSrc === "string" ? brandLogoSrc.trim() : "";
  const brandInitial = (brandName || "?").charAt(0).toUpperCase();

  if (trimmedBrandLogo.length > 0) {
    return (
      <img
        alt={`${brandName} logo`}
        className="h-full w-full rounded-lg object-cover"
        height="48"
        src={trimmedBrandLogo}
        width="48"
      />
    );
  }

  if (brandLogoSrc === undefined) {
    return (
      <img
        alt="HireLens logo"
        className="h-full w-full object-contain"
        height="48"
        src={logo}
        width="48"
      />
    );
  }

  return (
    <div className="flex h-full w-full items-center justify-center rounded-lg bg-brand-500 font-bold text-lg text-white">
      {brandInitial}
    </div>
  );
}

export interface AuthBannerProps {
  type: "signin" | "signup" | "forgotpassword" | "otp" | "newpassword";
  tagline: string | React.ReactNode;
  features?: Array<{
    text: string;
  }>;
  footerText?: string;
  linkText?: string;

  onLinkClick?: () => void;

  brandLogoSrc?: string | null;

  brandName?: string;

  hideAccountLink?: boolean;

  showPoweredBy?: boolean;
}

export const AuthBanner: React.FC<AuthBannerProps> = ({
  type,
  tagline,
  features = [],
  footerText: customFooterText,
  linkText: customLinkText,
  onLinkClick,
  brandLogoSrc,
  brandName = "HireLens",
  hideAccountLink = false,
  showPoweredBy = false,
}) => {
  const handleNavigation = () => {
    onLinkClick?.();
  };

  const getFooterText = () => {
    if (customFooterText) {
      return customFooterText;
    }
    if (type === "signin") {
      return "Don't have an account?";
    }
    if (type === "signup") {
      return "Already have an account?";
    }
    return "Have an account?";
  };

  const getLinkText = () => {
    if (customLinkText) {
      return customLinkText;
    }
    if (type === "signin") {
      return "Create account";
    }
    if (type === "signup") {
      return "Sign in";
    }
    return "Sign in";
  };

  const footerText = getFooterText();
  const linkText = getLinkText();

  return (
    <aside className="relative hidden overflow-hidden bg-linear-to-br from-brand-600 via-brand-700 to-brand-900 p-10 text-white md:flex md:flex-col lg:p-14">
      <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-brand-400/30 blur-3xl" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:22px_22px]"
      />

      <div className="relative flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white p-1.5 shadow-lg">
          <BrandMark brandLogoSrc={brandLogoSrc} brandName={brandName} />
        </span>
        <span className="font-bold text-2xl tracking-tight">{brandName}</span>
      </div>

      <div className="relative my-auto py-12">
        <h2 className="max-w-md text-balance font-bold text-4xl leading-tight tracking-tight">
          {tagline}
        </h2>
        {features.length > 0 && (
          <ul className="mt-8 max-w-md space-y-4">
            {features.map((feature) => (
              <li className="flex items-start gap-3 text-white/90" key={feature.text}>
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">
                  <Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
                <span className="text-base leading-relaxed">{feature.text}</span>
              </li>
            ))}
          </ul>
        )}
        {showPoweredBy ? (
          <div className="mt-8 flex items-center gap-1.5 text-sm text-white/70">
            <span>Powered by</span>
            <span className="font-semibold text-white">HireLens</span>
          </div>
        ) : null}
      </div>

      {hideAccountLink ? null : (
        <div className="relative flex items-center justify-between gap-4 rounded-2xl bg-white/10 px-5 py-4 ring-1 ring-white/15 backdrop-blur-sm">
          <span className="text-sm text-white/80">{footerText}</span>
          <button
            className="rounded-lg bg-white px-4 py-2 font-semibold text-brand-700 text-sm shadow-sm hover:bg-brand-50"
            onClick={handleNavigation}
            type="button"
          >
            {linkText}
          </button>
        </div>
      )}
    </aside>
  );
};
