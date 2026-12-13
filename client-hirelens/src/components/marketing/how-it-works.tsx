import { cn } from "@hirelens/client-utils/cn";
import { Check, FileText, FileUp, Quote } from "lucide-react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

const STEPS = [
  {
    title: "Add your job description",
    text: "Upload a file or paste the text. HireLens pulls out the skills and experience the role actually asks for.",
  },
  {
    title: "Decide what matters",
    text: "Mark each requirement as must have, important or good to have. The score follows your priorities, not ours.",
  },
  {
    title: "Drop in the resumes",
    text: "Upload a batch of PDFs or import candidates from another job. Screening starts straight away.",
  },
  {
    title: "Review with the evidence",
    text: "Every point links to the line in the resume that proves it. Read it, then make the call yourself.",
  },
];

function Frame({ children }: { children: ReactNode }) {
  return (
    <motion.div
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="absolute inset-0 flex items-center justify-center p-8"
      exit={{ opacity: 0, y: -16, scale: 0.98 }}
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function JdVisual() {
  const chips = ["Node.js", "TypeScript", "PostgreSQL", "AWS", "Kubernetes", "5+ years"];
  return (
    <div className="w-full max-w-sm">
      <div className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-border">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
          <FileText className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-medium text-fg text-sm">backend-engineer-jd.pdf</p>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-brand-100">
            <motion.div
              animate={{ width: "100%" }}
              className="h-full rounded-full bg-signal-500"
              initial={{ width: "0%" }}
              transition={{ duration: 1, ease: EASE }}
            />
          </div>
        </div>
      </div>
      <p className="mt-5 font-medium text-[11px] text-fg-muted uppercase tracking-wider">
        Requirements found
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {chips.map((chip, i) => (
          <motion.span
            animate={{ opacity: 1, y: 0 }}
            className="rounded-full bg-white px-3 py-1.5 font-medium text-fg text-xs shadow-2xs ring-1 ring-border"
            initial={{ opacity: 0, y: 8 }}
            key={chip}
            transition={{ delay: 0.7 + i * 0.08, duration: 0.35, ease: EASE }}
          >
            {chip}
          </motion.span>
        ))}
      </div>
    </div>
  );
}

function PriorityVisual() {
  const rows: Array<[string, number]> = [
    ["Node.js", 0],
    ["PostgreSQL", 1],
    ["Kubernetes", 1],
    ["GraphQL", 2],
  ];
  const options = ["Must have", "Important", "Good to have"];
  return (
    <div className="w-full max-w-md space-y-2.5">
      {rows.map(([skill, picked], i) => (
        <motion.div
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 shadow-2xs ring-1 ring-border"
          initial={{ opacity: 0, x: -12 }}
          key={skill}
          transition={{ delay: i * 0.08, duration: 0.35, ease: EASE }}
        >
          <span className="font-medium text-fg text-sm">{skill}</span>
          <span className="relative flex rounded-lg bg-surface-muted p-0.5 text-[11px]">
            {options.map((option, j) => (
              <span
                className={cn(
                  "relative z-10 px-2 py-1 font-medium transition-colors",
                  j === picked ? "text-white" : "text-fg-muted"
                )}
                key={option}
              >
                {j === picked ? (
                  <motion.span
                    className="absolute inset-0 -z-10 rounded-md bg-brand-700"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                  />
                ) : null}
                {option}
              </span>
            ))}
          </span>
        </motion.div>
      ))}
    </div>
  );
}

function UploadVisual() {
  const files = ["asha-verma.pdf", "ravi-kulkarni.pdf", "meera-iyer.pdf", "arjun-shah.pdf"];
  return (
    <div className="w-full max-w-sm">
      <div className="flex flex-col items-center rounded-2xl border-2 border-border-strong border-dashed bg-white/60 px-6 py-6 text-center">
        <FileUp className="h-6 w-6 text-signal-500" />
        <p className="mt-2 font-medium text-fg text-sm">4 resumes added</p>
      </div>
      <ul className="mt-3 space-y-2">
        {files.map((file, i) => (
          <motion.li
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 rounded-lg bg-white px-3 py-2 shadow-2xs ring-1 ring-border"
            initial={{ opacity: 0, y: 10 }}
            key={file}
            transition={{ delay: i * 0.1, duration: 0.3 }}
          >
            <span className="w-32 truncate text-fg text-xs">{file}</span>
            <span className="h-1 flex-1 overflow-hidden rounded-full bg-brand-100">
              <motion.span
                animate={{ width: "100%" }}
                className="block h-full rounded-full bg-success-500"
                initial={{ width: "0%" }}
                transition={{ delay: 0.3 + i * 0.25, duration: 0.8, ease: EASE }}
              />
            </span>
            <motion.span
              animate={{ opacity: 1, scale: 1 }}
              initial={{ opacity: 0, scale: 0 }}
              transition={{ delay: 1.1 + i * 0.25 }}
            >
              <Check className="h-3.5 w-3.5 text-success-600" strokeWidth={3} />
            </motion.span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

function ReviewVisual() {
  return (
    <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-sm ring-1 ring-border">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-semibold text-fg text-sm">Asha Verma</p>
          <p className="text-fg-muted text-xs">Backend Engineer · 6 yrs</p>
        </div>
        <span className="rounded-full bg-signal-50 px-2.5 py-1 font-semibold text-signal-700 text-xs">
          78 / 100
        </span>
      </div>
      {[
        ["Node.js", "Owned the Node.js order service end to end"],
        ["PostgreSQL", "Cut query times by 60% with better indexing"],
      ].map(([skill, quote], i) => (
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 rounded-xl bg-success-50 p-3"
          initial={{ opacity: 0, y: 10 }}
          key={skill}
          transition={{ delay: 0.15 + i * 0.15, duration: 0.35, ease: EASE }}
        >
          <p className="flex items-center gap-1.5 font-semibold text-success-800 text-xs">
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
            {skill}
          </p>
          <p className="mt-1 flex gap-1.5 text-[11.5px] text-success-900/75">
            <Quote className="mt-0.5 h-2.5 w-2.5 shrink-0" />
            {quote}
          </p>
        </motion.div>
      ))}
      <motion.div
        animate={{ opacity: 1 }}
        className="mt-4 flex gap-2"
        initial={{ opacity: 0 }}
        transition={{ delay: 0.55 }}
      >
        <span className="flex-1 rounded-lg border border-border py-1.5 text-center font-medium text-fg-muted text-xs">
          Hold
        </span>
        <span className="flex-1 rounded-lg bg-brand-700 py-1.5 text-center font-semibold text-white text-xs">
          Shortlist
        </span>
      </motion.div>
    </div>
  );
}

const VISUALS = [JdVisual, PriorityVisual, UploadVisual, ReviewVisual];

function StepBlock({
  index,
  active,
  onActive,
}: {
  index: number;
  active: boolean;
  onActive: (index: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => {
    if (inView) {
      onActive(index);
    }
  }, [inView, index, onActive]);
  const step = STEPS[index];
  const Visual = VISUALS[index];
  if (!(step && Visual)) {
    return null;
  }
  return (
    <div className="flex min-h-[46vh] flex-col justify-center py-10 lg:min-h-[62vh]" ref={ref}>
      <span
        className={cn(
          "font-mono text-sm transition-colors duration-300",
          active ? "text-signal-600" : "text-fg-muted/60"
        )}
      >
        0{index + 1}
      </span>
      <h3
        className={cn(
          "mt-2 font-semibold text-2xl tracking-tight transition-colors duration-300 md:text-3xl",
          active ? "text-fg" : "text-fg/30"
        )}
      >
        {step.title}
      </h3>
      <p
        className={cn(
          "mt-3 max-w-md text-base leading-relaxed transition-colors duration-300",
          active ? "text-fg-muted" : "text-fg-muted/40"
        )}
      >
        {step.text}
      </p>
      {/* Small screens: show the visual inline. */}
      <div className="relative mt-8 h-80 overflow-hidden rounded-3xl bg-surface-muted ring-1 ring-border lg:hidden">
        <Frame>
          <Visual />
        </Frame>
      </div>
    </div>
  );
}

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const ActiveVisual = VISUALS[active] ?? JdVisual;
  return (
    <div className="grid gap-x-16 lg:grid-cols-2">
      <div>
        {STEPS.map((step, i) => (
          <StepBlock active={active === i} index={i} key={step.title} onActive={setActive} />
        ))}
      </div>
      <div className="hidden lg:block">
        <div className="sticky top-[18vh] h-[64vh]">
          <div className="relative h-full overflow-hidden rounded-3xl bg-surface-muted ring-1 ring-border">
            <AnimatePresence mode="wait">
              <Frame key={active}>
                <ActiveVisual />
              </Frame>
            </AnimatePresence>
            <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-1.5">
              {STEPS.map((step, i) => (
                <span
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    i === active ? "w-6 bg-brand-700" : "w-1.5 bg-brand-200"
                  )}
                  key={step.title}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
