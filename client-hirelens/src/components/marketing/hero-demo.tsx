import { cn } from "@hirelens/client-utils/cn";
import { Check, Quote, X } from "lucide-react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect, useState } from "react";

type Priority = "Must have" | "Important" | "Good to have";

interface Requirement {
  skill: string;
  priority: Priority;
  /** Index into RESUME_LINES of the line that proves it; null = not found. */
  line: number | null;
  score: number;
}

const RESUME_LINES = [
  "Senior Backend Engineer, Northwind Payments · 2021 to now",
  "Built REST APIs in Node.js serving 2M requests a day",
  "Led the migration of a 40k-line codebase to TypeScript",
  "Designed PostgreSQL schemas for billing and invoicing",
  "Mentored four engineers through code review and pairing",
  "Deployed services on AWS with Terraform and GitHub Actions",
  "B.Tech, Computer Engineering · Pune University",
];

const REQUIREMENTS: Requirement[] = [
  { skill: "Node.js", priority: "Must have", line: 1, score: 24 },
  { skill: "TypeScript", priority: "Must have", line: 2, score: 22 },
  { skill: "PostgreSQL", priority: "Important", line: 3, score: 14 },
  { skill: "AWS", priority: "Good to have", line: 5, score: 12 },
  { skill: "Kubernetes", priority: "Important", line: null, score: 0 },
  { skill: "GraphQL", priority: "Good to have", line: null, score: 0 },
];

const STEP_MS = 1100;
const HOLD_MS = 3200;
const FINAL_SCORE = REQUIREMENTS.reduce((sum, r) => sum + r.score, 0);

const PRIORITY_TONE: Record<Priority, string> = {
  "Must have": "text-danger-600",
  Important: "text-signal-600",
  "Good to have": "text-info-600",
};

function ScoreRing({ value }: { value: number }) {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  return (
    <svg aria-hidden="true" className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
      <circle
        className="stroke-brand-100"
        cx="28"
        cy="28"
        fill="none"
        r={radius}
        strokeWidth="5"
      />
      <motion.circle
        animate={{ strokeDashoffset: circumference * (1 - value / 100) }}
        className="stroke-signal-500"
        cx="28"
        cy="28"
        fill="none"
        initial={false}
        r={radius}
        strokeDasharray={circumference}
        strokeLinecap="round"
        strokeWidth="5"
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

/**
 * Looping product demo: a scanner moves down a sample resume, highlights the
 * line that proves each requirement, ticks it off and builds the score.
 */
export function HeroDemo() {
  const reduceMotion = useReducedMotion();
  // step = how many requirements have been checked so far.
  const [step, setStep] = useState(reduceMotion ? REQUIREMENTS.length : 0);
  const score = useMotionValue(0);
  const scoreText = useTransform(score, (v) => Math.round(v).toString());
  const [ringValue, setRingValue] = useState(0);

  useEffect(() => {
    if (reduceMotion) {
      setStep(REQUIREMENTS.length);
      return;
    }
    const delay = step >= REQUIREMENTS.length ? HOLD_MS : STEP_MS;
    const timer = window.setTimeout(() => {
      setStep((s) => (s >= REQUIREMENTS.length ? 0 : s + 1));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [step, reduceMotion]);

  const target = REQUIREMENTS.slice(0, step).reduce((sum, r) => sum + r.score, 0);
  useEffect(() => {
    setRingValue(target);
    const controls = animate(score, target, {
      duration: reduceMotion ? 0 : 0.7,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [target, score, reduceMotion]);

  const current = REQUIREMENTS[Math.min(step, REQUIREMENTS.length) - 1];
  const activeLine = current?.line ?? null;
  const provenLines = new Set(
    REQUIREMENTS.slice(0, step)
      .map((r) => r.line)
      .filter((l): l is number => l !== null)
  );
  const scannerTop =
    activeLine === null
      ? step >= REQUIREMENTS.length
        ? 100
        : 0
      : ((activeLine + 0.5) / RESUME_LINES.length) * 100;

  return (
    <div className="grid overflow-hidden rounded-2xl border border-border bg-white text-left sm:grid-cols-[1.1fr_1fr]">
      {/* Resume */}
      <div className="relative border-border border-b bg-surface-muted/70 p-5 sm:border-r sm:border-b-0 xl:p-6">
        <div className="mb-4 flex items-center justify-between">
          <span className="font-medium text-[11px] text-fg-muted uppercase tracking-wider">
            resume.pdf
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2 py-0.5 text-[11px] text-fg-muted ring-1 ring-border">
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                step >= REQUIREMENTS.length
                  ? "bg-success-500"
                  : "animate-pulse bg-signal-500"
              )}
            />
            {step >= REQUIREMENTS.length ? "Checked" : "Reading"}
          </span>
        </div>
        <div className="relative rounded-xl bg-white p-5 shadow-sm ring-1 ring-border">
          <p className="font-semibold text-fg">Ravi Kulkarni</p>
          <p className="text-fg-muted text-xs">Backend Engineer · 5 yrs</p>
          <div className="relative mt-4">
            <ul className="space-y-1.5">
              {RESUME_LINES.map((line, i) => {
                const isActive = activeLine === i;
                const isProven = provenLines.has(i);
                return (
                  <li
                    className={cn(
                      "relative rounded-md px-2 py-1 text-[12.5px] leading-snug transition-colors duration-500",
                      isActive
                        ? "bg-signal-100 text-fg"
                        : isProven
                          ? "bg-signal-50 text-fg"
                          : "text-fg-muted"
                    )}
                    key={line}
                  >
                    {isProven ? (
                      <motion.span
                        animate={{ scaleY: 1 }}
                        className="absolute top-1 bottom-1 left-0 w-0.5 origin-top rounded-full bg-signal-500"
                        initial={{ scaleY: 0 }}
                      />
                    ) : null}
                    {line}
                  </li>
                );
              })}
            </ul>
            {reduceMotion ? null : (
              <motion.div
                animate={{ top: `${scannerTop}%` }}
                aria-hidden="true"
                className="pointer-events-none absolute right-0 left-0 h-8 -translate-y-1/2"
                initial={false}
                transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
              >
                <div className="h-full w-full bg-linear-to-b from-transparent via-signal-400/20 to-transparent" />
                <div className="absolute top-1/2 right-0 left-0 h-px bg-signal-500/70 shadow-[0_0_12px_2px_rgba(61,90,254,0.45)]" />
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Verdict */}
      <div className="flex flex-col p-5 xl:p-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            <ScoreRing value={ringValue} />
            <motion.span className="absolute inset-0 flex items-center justify-center font-bold text-fg text-sm tabular-nums">
              {scoreText}
            </motion.span>
          </div>
          <div>
            <p className="font-semibold text-fg text-sm">Resume score</p>
            <p className="text-fg-muted text-xs">
              out of 100 · weighted by your priorities
            </p>
          </div>
        </div>

        <ul className="mt-5 space-y-1.5">
          {REQUIREMENTS.map((req, i) => {
            const done = i < step;
            const found = req.line !== null;
            return (
              <li
                className={cn(
                  "rounded-lg px-3 py-2 transition-colors duration-300",
                  done && found && "bg-success-50",
                  done && !found && "bg-danger-50",
                  !done && "bg-transparent"
                )}
                key={req.skill}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-300",
                      !done && "border-border-strong bg-white",
                      done && found && "border-success-600 bg-success-600 text-white",
                      done && !found && "border-danger-600 bg-danger-600 text-white"
                    )}
                  >
                    <AnimatePresence initial={false}>
                      {done ? (
                        <motion.span
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          initial={{ scale: 0, opacity: 0 }}
                          transition={{ type: "spring", stiffness: 500, damping: 25 }}
                        >
                          {found ? (
                            <Check className="h-3 w-3" strokeWidth={3.5} />
                          ) : (
                            <X className="h-3 w-3" strokeWidth={3.5} />
                          )}
                        </motion.span>
                      ) : null}
                    </AnimatePresence>
                  </span>
                  <span
                    className={cn(
                      "font-medium text-sm transition-colors",
                      done ? "text-fg" : "text-fg-muted"
                    )}
                  >
                    {req.skill}
                  </span>
                  <span
                    className={cn(
                      "ml-auto font-medium text-[11px]",
                      PRIORITY_TONE[req.priority]
                    )}
                  >
                    {req.priority}
                  </span>
                </div>
                <AnimatePresence initial={false}>
                  {done && found && req.line !== null ? (
                    <motion.p
                      animate={{ height: "auto", opacity: 1 }}
                      className="flex gap-1.5 overflow-hidden pl-7.5 text-[11.5px] text-success-800/80 leading-snug"
                      exit={{ height: 0, opacity: 0 }}
                      initial={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35 }}
                    >
                      <Quote aria-hidden="true" className="mt-1 h-2.5 w-2.5 shrink-0" />
                      <span className="pt-0.5">{RESUME_LINES[req.line]}</span>
                    </motion.p>
                  ) : null}
                  {done && !found ? (
                    <motion.p
                      animate={{ height: "auto", opacity: 1 }}
                      className="overflow-hidden pl-7.5 text-[11.5px] text-danger-700/80"
                      exit={{ height: 0, opacity: 0 }}
                      initial={{ height: 0, opacity: 0 }}
                    >
                      <span className="block pt-0.5">Not found in the resume</span>
                    </motion.p>
                  ) : null}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>

        <div className="mt-auto flex items-center justify-between gap-3 border-border border-t pt-4">
          <span className="text-fg-muted text-xs">Nothing is auto-rejected.</span>
          <span className="inline-flex gap-1.5">
            <span className="rounded-md border border-border px-2.5 py-1 font-medium text-fg-muted text-xs">
              Hold
            </span>
            <motion.span
              animate={
                step >= REQUIREMENTS.length && !reduceMotion
                  ? { scale: [1, 1.06, 1] }
                  : { scale: 1 }
              }
              className="rounded-md bg-brand-700 px-2.5 py-1 font-semibold text-white text-xs"
              transition={{ duration: 0.6 }}
            >
              Shortlist
            </motion.span>
          </span>
        </div>
      </div>
      <span className="sr-only">
        Example: a resume scored {FINAL_SCORE} out of 100, with Node.js,
        TypeScript, PostgreSQL and AWS proven by lines in the resume, and
        Kubernetes and GraphQL not found.
      </span>
    </div>
  );
}
