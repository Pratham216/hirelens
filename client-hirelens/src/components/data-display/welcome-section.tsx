import type React from "react";
import { Link } from "react-router-dom";
import welcomeAvatar from "@/assets/welcome-avatar.png";
import { paths } from "@/routes/route-paths";

export interface WelcomeSectionProps {
  userName: string | undefined;
}

function greetingForNow(): string {
  const hour = new Date().getHours();
  if (hour < 12) {
    return "Good morning";
  }
  if (hour < 17) {
    return "Good afternoon";
  }
  return "Good evening";
}

export const WelcomeSection: React.FC<WelcomeSectionProps> = ({ userName }) => {
  const firstName = userName?.trim().split(/\s+/)[0];
  return (
    <div className="relative pt-[26px]">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-800 via-brand-700 to-brand-500 px-8 py-5 text-white shadow-sm">
        <div
          aria-hidden="true"
          className="-right-10 -top-28 pointer-events-none absolute h-72 w-72 rounded-full bg-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-72 bottom-[-7rem] h-48 w-48 rounded-full bg-white/5"
        />
        <div className="relative max-w-xl pr-4 md:pr-0">
          <p className="font-medium text-brand-100 text-xs uppercase tracking-wider">
            {greetingForNow()}
          </p>
          <h2 className="mt-1 font-semibold text-2xl leading-tight">
            {firstName ? `Welcome back, ${firstName}` : "Welcome back"}
          </h2>
          <p className="mt-1.5 text-brand-50/90 text-sm">
            Review resumes with clear evidence for every score, and keep the
            final call where it belongs: with you.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              className="rounded-lg bg-white px-4 py-2 font-semibold text-brand-700 text-sm shadow-sm transition-all hover:scale-[1.03] hover:bg-brand-50 active:scale-[0.97]"
              to={paths.jdUpload()}
            >
              Post a job
            </Link>
            <Link
              className="rounded-lg border border-white/40 px-4 py-2 font-semibold text-sm text-white transition-all hover:scale-[1.03] hover:bg-white/10 active:scale-[0.97]"
              to={paths.talentPool()}
            >
              Open Talent Pool
            </Link>
          </div>
        </div>
      </section>
      <img
        alt=""
        className="pointer-events-none absolute right-12 bottom-0 hidden h-56 w-56 object-contain object-bottom drop-shadow-[0_12px_18px_rgba(0,0,0,0.35)] md:block"
        decoding="async"
        height="224"
        loading="lazy"
        src={welcomeAvatar}
        width="224"
      />
    </div>
  );
};
