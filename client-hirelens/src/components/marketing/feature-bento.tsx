import { cn } from "@hirelens/client-utils/cn";
import { Check, MessageSquareText, Quote, SlidersHorizontal, X } from "lucide-react";
import { motion } from "motion/react";
import type { MouseEvent, ReactNode } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Card with a soft glow that follows the cursor. */
function SpotlightCard({
  className,
  children,
  delay = 0,
}: {
  className?: string;
  children: ReactNode;
  delay?: number;
}) {
  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--x", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--y", `${event.clientY - rect.top}px`);
  };
  return (
    <motion.div
      className={cn(
        "group relative overflow-hidden rounded-3xl border border-border bg-white p-7 transition-shadow duration-300 hover:shadow-[0_20px_50px_-24px_rgba(15,23,41,0.25)]",
        className
      )}
      initial={{ opacity: 0, y: 24 }}
      onMouseMove={handleMove}
      transition={{ duration: 0.6, ease: EASE, delay }}
      viewport={{ once: true, margin: "-80px" }}
      whileInView={{ opacity: 1, y: 0 }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(420px circle at var(--x) var(--y), rgba(15,23,41,0.05), transparent 45%)",
        }}
      />
      <div className="relative">{children}</div>
    </motion.div>
  );
}

function CardText({ title, text }: { title: string; text: string }) {
  return (
    <>
      <h3 className="font-semibold text-fg text-lg tracking-tight">{title}</h3>
      <p className="mt-1.5 max-w-md text-fg-muted text-sm leading-relaxed">{text}</p>
    </>
  );
}

export function FeatureBento() {
  return (
    <div className="grid gap-4 lg:grid-cols-6">
      {/* Evidence */}
      <SpotlightCard className="lg:col-span-4">
        <CardText
          text="Every matched skill points to the exact line in the resume that supports it. No more taking a number on trust."
          title="Evidence, not guesses"
        />
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {[
            ["React", "Rebuilt the checkout in React, lifting conversion 12%"],
            ["Team lead", "Led a squad of five across two product launches"],
          ].map(([skill, quote]) => (
            <div
              className="rounded-2xl bg-surface-muted p-4 transition-transform duration-300 group-hover:-translate-y-0.5"
              key={skill}
            >
              <p className="flex items-center gap-1.5 font-semibold text-fg text-sm">
                <Check className="h-4 w-4 text-success-600" strokeWidth={3} />
                {skill}
              </p>
              <p className="mt-2 flex gap-1.5 text-fg-muted text-xs leading-relaxed">
                <Quote className="mt-0.5 h-3 w-3 shrink-0 text-signal-500" />
                <span>
                  <mark className="rounded bg-signal-100 px-0.5 text-fg">{quote}</mark>
                </span>
              </p>
            </div>
          ))}
        </div>
      </SpotlightCard>

      {/* Nothing auto-rejected */}
      <SpotlightCard className="lg:col-span-2" delay={0.08}>
        <CardText
          text="HireLens never filters anyone out. Every candidate stays on your list until you decide."
          title="Nobody disappears"
        />
        <ul className="mt-6 space-y-2">
          {["Asha V.", "Ravi K.", "Meera I."].map((name, i) => (
            <li
              className="flex items-center justify-between rounded-xl bg-surface-muted px-3 py-2 text-sm"
              key={name}
            >
              <span className="text-fg">{name}</span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 font-medium text-[11px]",
                  i === 2 ? "bg-warning-100 text-warning-700" : "bg-white text-fg-muted ring-1 ring-border"
                )}
              >
                {i === 2 ? "Needs a look" : "In review"}
              </span>
            </li>
          ))}
        </ul>
      </SpotlightCard>

      {/* Matched vs missing */}
      <SpotlightCard className="lg:col-span-2" delay={0.04}>
        <CardText
          text="See what a candidate brings and what the resume does not mention, side by side."
          title="Matched and missing"
        />
        <div className="mt-6 flex flex-wrap gap-2">
          {["SQL", "Python", "Airflow"].map((s) => (
            <span
              className="inline-flex items-center gap-1 rounded-full bg-success-50 px-2.5 py-1 font-medium text-success-700 text-xs"
              key={s}
            >
              <Check className="h-3 w-3" strokeWidth={3} />
              {s}
            </span>
          ))}
          {["dbt", "Looker"].map((s) => (
            <span
              className="inline-flex items-center gap-1 rounded-full bg-danger-50 px-2.5 py-1 font-medium text-danger-700 text-xs"
              key={s}
            >
              <X className="h-3 w-3" strokeWidth={3} />
              {s}
            </span>
          ))}
        </div>
      </SpotlightCard>

      {/* Your priorities */}
      <SpotlightCard className="lg:col-span-2" delay={0.08}>
        <CardText
          text="Mark requirements as must have, important or good to have, and change them whenever the role does."
          title="Your criteria, your weights"
        />
        <div className="mt-6 space-y-2.5">
          {[
            ["Must have", "w-[85%]", "bg-brand-700"],
            ["Important", "w-[60%]", "bg-signal-500"],
            ["Good to have", "w-[35%]", "bg-info-400"],
          ].map(([label, width, color]) => (
            <div className="flex items-center gap-3" key={label}>
              <span className="w-24 shrink-0 text-fg-muted text-xs">{label}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-muted">
                <span
                  className={cn(
                    "block h-full origin-left rounded-full transition-transform duration-500 group-hover:scale-x-105",
                    width,
                    color
                  )}
                />
              </span>
            </div>
          ))}
          <SlidersHorizontal className="ml-auto h-4 w-4 text-fg-muted" />
        </div>
      </SpotlightCard>

      {/* Team notes */}
      <SpotlightCard className="lg:col-span-2" delay={0.12}>
        <CardText
          text="Leave notes on a candidate and chat with teammates, so everyone sees the same context."
          title="Built for the hiring team"
        />
        <div className="mt-6 space-y-2">
          <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-surface-muted px-3 py-2 text-fg text-xs">
            Strong on Postgres. Can we check the notice period?
          </div>
          <div className="ml-auto max-w-[70%] rounded-2xl rounded-br-md bg-brand-700 px-3 py-2 text-white text-xs">
            On it, booking a call today.
          </div>
          <MessageSquareText className="h-4 w-4 text-fg-muted" />
        </div>
      </SpotlightCard>
    </div>
  );
}
