import { cn } from "@hirelens/client-utils/cn";
import { ArrowRight, Check } from "lucide-react";
import {
  motion,
  type MotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { type ReactNode, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import logo from "@/assets/hirelens-logo.svg";
import { FeatureBento } from "@/components/marketing/feature-bento";
import { HeroDemo } from "@/components/marketing/hero-demo";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { useDashboardRedirect } from "@/hooks/nav/use-redirects";
import { paths } from "@/routes/route-paths";

const EASE = [0.22, 1, 0.36, 1] as const;

function InView({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.6, ease: EASE, delay }}
      viewport={{ once: true, margin: "-80px" }}
      whileInView={{ opacity: 1, y: 0 }}
    >
      {children}
    </motion.div>
  );
}

function SiteNav() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  // Stay light-on-dark over the hero, switch to the white bar after it.
  useMotionValueEvent(scrollY, "change", (y) =>
    setScrolled(y > window.innerHeight * 0.75)
  );

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,color] duration-300",
        scrolled
          ? "bg-white/85 text-fg shadow-[0_1px_0_var(--color-border)] backdrop-blur-md"
          : "bg-transparent text-white"
      )}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link className="flex items-center gap-2.5" to={paths.home()}>
          <img alt="" className="h-8 w-8" height={32} src={logo} width={32} />
          <span className="font-bold text-lg tracking-tight">HireLens</span>
        </Link>
        <div
          className={cn(
            "hidden items-center gap-8 text-sm md:flex",
            scrolled ? "text-fg-muted" : "text-white/65"
          )}
        >
          {[
            ["How it works", "#how-it-works"],
            ["Features", "#features"],
            ["Our approach", "#principles"],
          ].map(([label, href]) => (
            <a
              className={cn(
                "transition-colors",
                scrolled ? "hover:text-fg" : "hover:text-white"
              )}
              href={href}
              key={href}
            >
              {label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Link
            className={cn(
              "rounded-lg px-3.5 py-2 font-medium text-sm transition-colors",
              scrolled ? "hover:bg-surface-muted" : "hover:bg-white/10"
            )}
            to={paths.signIn()}
          >
            Sign in
          </Link>
          <Link
            className={cn(
              "rounded-lg px-4 py-2 font-semibold text-sm transition-colors",
              scrolled
                ? "bg-brand-700 text-white hover:bg-brand-800"
                : "bg-white text-brand-800 hover:bg-white/90"
            )}
            to={paths.signIn()}
          >
            Get started
          </Link>
        </div>
      </nav>
    </header>
  );
}

const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const BEAMS = [
  { left: "8%", duration: 7, delay: 0 },
  { left: "22%", duration: 9, delay: 2.5 },
  { left: "41%", duration: 8, delay: 1.2 },
  { left: "63%", duration: 10, delay: 3.4 },
  { left: "78%", duration: 7.5, delay: 0.8 },
  { left: "93%", duration: 9.5, delay: 4.2 },
];

/** Dark backdrop: faint vertical rails with light travelling down them, a soft top spotlight and film grain. */
function HeroBackdrop() {
  const reduceMotion = useReducedMotion();
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-[70%] bg-[radial-gradient(ellipse_55%_60%_at_50%_0%,rgba(255,255,255,0.10),transparent_70%)]" />
      {BEAMS.map((beam) => (
        <div
          className="absolute top-0 h-full w-px bg-linear-to-b from-white/0 via-white/[0.07] to-white/0"
          key={beam.left}
          style={{ left: beam.left }}
        >
          {reduceMotion ? null : (
            <motion.div
              animate={{ top: ["-15%", "110%"] }}
              className="absolute -left-px h-40 w-[3px] rounded-full bg-linear-to-b from-transparent via-white/70 to-transparent blur-[0.5px]"
              transition={{
                duration: beam.duration,
                delay: beam.delay,
                ease: "linear",
                repeat: Number.POSITIVE_INFINITY,
                repeatDelay: 1.5,
              }}
            />
          )}
        </div>
      ))}
      <div
        className="absolute inset-0 opacity-[0.07] mix-blend-overlay"
        style={{ backgroundImage: NOISE }}
      />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-b from-transparent to-brand-900" />
    </div>
  );
}

const HEADLINE = ["See", "the", "evidence", "behind", "every", "resume."];

function Hero() {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const demoY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : -40]);
  const demoRotate = useTransform(scrollYProgress, [0, 0.5], [reduceMotion ? 0 : -6, 0]);

  return (
    <section
      className="relative overflow-hidden bg-brand-900 pt-28 pb-20 text-white md:pt-32 lg:pb-24"
      ref={sectionRef}
    >
      <HeroBackdrop />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
        <div className="text-center lg:text-left">
          <h1 className="mx-auto max-w-xl text-balance font-semibold text-5xl leading-[1.04] tracking-[-0.035em] md:text-6xl lg:mx-0 xl:text-[4.25rem]">
            {HEADLINE.map((word, i) => (
              <span className="inline-block overflow-hidden pb-[0.08em] align-bottom" key={word}>
                <motion.span
                  animate={{ y: "0%" }}
                  className={cn(
                    "inline-block",
                    (word === "every" || word === "resume.") && "text-white/45"
                  )}
                  initial={{ y: reduceMotion ? "0%" : "105%" }}
                  transition={{ duration: 0.8, ease: EASE, delay: 0.1 + i * 0.06 }}
                >
                  {word}
                </motion.span>
                {i < HEADLINE.length - 1 ? "\u00a0" : null}
              </span>
            ))}
          </h1>

          <motion.p
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto mt-6 max-w-lg text-lg text-white/65 leading-relaxed lg:mx-0"
            initial={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.55 }}
          >
            HireLens reads each resume against your job requirements and shows
            its working: what matches, what is missing, and the exact lines
            that prove it. You make the call.
          </motion.p>

          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start"
            initial={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.7 }}
          >
            <Link
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-white px-6 py-3.5 font-semibold text-brand-800 shadow-[0_10px_30px_-10px_rgba(255,255,255,0.35)] transition-transform hover:-translate-y-0.5"
              to={paths.signIn()}
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-linear-to-r from-transparent via-brand-200/70 to-transparent transition-[left] duration-700 group-hover:left-[120%]"
              />
              Start screening free
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              className="rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 font-semibold text-white backdrop-blur transition-colors hover:bg-white/10"
              href="#how-it-works"
            >
              See how it works
            </a>
          </motion.div>

          <motion.div
            animate={{ opacity: 1 }}
            className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-white/55 lg:justify-start"
            initial={{ opacity: 0 }}
            transition={{ duration: 0.6, delay: 0.85 }}
          >
            {["No auto-rejects", "No ranking", "HR decides"].map((t) => (
              <span className="inline-flex items-center gap-1.5" key={t}>
                <Check className="h-4 w-4 text-white/80" strokeWidth={3} />
                {t}
              </span>
            ))}
          </motion.div>
        </div>

        <div className="[perspective:1600px]">
          <motion.div
            animate={{ opacity: 1, x: 0 }}
            initial={{ opacity: 0, x: reduceMotion ? 0 : 24 }}
            style={{ y: demoY, rotateY: demoRotate }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.5 }}
          >
            <div className="rounded-[20px] bg-white/10 p-1.5 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.8)] ring-1 ring-white/15 backdrop-blur">
              <HeroDemo />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Word({
  word,
  progress,
  range,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  return (
    <motion.span className="mr-[0.25em] inline-block" style={{ opacity }}>
      {word}
    </motion.span>
  );
}

const STATEMENT =
  "HireLens is decision support. It never rejects a candidate, never hides anyone from your list, and never ranks people behind your back. It shows its working, so you can trust it or overrule it.";

function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.45"],
  });
  const words = STATEMENT.split(" ");
  return (
    <section className="scroll-mt-16 bg-white py-28 md:py-36" id="principles">
      <div className="mx-auto max-w-5xl px-6">
        <InView>
          <p className="font-medium text-signal-600 text-sm">Our approach</p>
          <h2 className="mt-3 font-semibold text-4xl tracking-[-0.03em] md:text-6xl">
            AI suggests. <span className="text-fg-muted">HR decides.</span>
          </h2>
        </InView>
        <p
          className="mt-10 font-medium text-2xl text-fg leading-snug tracking-tight md:text-4xl md:leading-[1.2]"
          ref={ref}
        >
          {reduceMotion
            ? STATEMENT
            : words.map((word, i) => (
                <Word
                  key={`${word}-${i}`}
                  progress={scrollYProgress}
                  range={[i / words.length, (i + 1) / words.length]}
                  word={word}
                />
              ))}
        </p>
        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl bg-border sm:grid-cols-3">
          {[
            ["0", "candidates auto-rejected"],
            ["1:1", "every point matched to a resume line"],
            ["100%", "of decisions made by your team"],
          ].map(([stat, label], i) => (
            <InView className="bg-white p-7" delay={i * 0.08} key={label}>
              <p className="font-semibold text-4xl text-fg tracking-tight">{stat}</p>
              <p className="mt-1 text-fg-muted text-sm">{label}</p>
            </InView>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="px-6 pb-24">
      <InView className="mx-auto max-w-6xl rounded-[28px] border border-border bg-surface-muted px-8 py-16 text-center md:py-20">
        <h2 className="mx-auto max-w-2xl text-balance font-semibold text-4xl tracking-[-0.03em] md:text-5xl">
          Read less. Understand more.{" "}
          <span className="text-fg-muted">Decide yourself.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-fg-muted">
          Post a job, drop in your resumes and see the evidence for every
          candidate in minutes.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link
            className="group inline-flex items-center gap-2 rounded-xl bg-brand-700 px-6 py-3.5 font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-brand-800"
            to={paths.signIn()}
          >
            Create your account
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            className="rounded-xl border border-border bg-white px-6 py-3.5 font-semibold text-fg transition-colors hover:border-border-strong"
            to={paths.signIn()}
          >
            Sign in
          </Link>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-fg-muted text-sm">
          {["No auto-rejects", "No ranking", "HR decides"].map((t) => (
            <span className="inline-flex items-center gap-1.5" key={t}>
              <Check className="h-4 w-4 text-brand-700" strokeWidth={3} />
              {t}
            </span>
          ))}
        </div>
      </InView>
    </section>
  );
}

export default function HomePage() {
  const { dashboardRedirectTo } = useDashboardRedirect();
  if (dashboardRedirectTo) {
    return <Navigate replace to={dashboardRedirectTo} />;
  }

  return (
    <div className="min-h-screen bg-white text-fg antialiased">
      <SiteNav />
      <main>
        <Hero />

        <section className="scroll-mt-16 bg-white pt-28" id="how-it-works">
          <div className="mx-auto max-w-6xl px-6">
            <InView className="max-w-2xl">
              <p className="font-medium text-signal-600 text-sm">How it works</p>
              <h2 className="mt-3 text-balance font-semibold text-4xl tracking-[-0.03em] md:text-5xl">
                From job description to shortlist, without the guesswork.
              </h2>
            </InView>
            <HowItWorks />
          </div>
        </section>

        <section className="scroll-mt-16 bg-surface-muted py-28" id="features">
          <div className="mx-auto max-w-6xl px-6">
            <InView className="mb-12 max-w-2xl">
              <p className="font-medium text-signal-600 text-sm">Features</p>
              <h2 className="mt-3 text-balance font-semibold text-4xl tracking-[-0.03em] md:text-5xl">
                Helps you read resumes faster. Never reads them for you.
              </h2>
            </InView>
            <FeatureBento />
          </div>
        </section>

        <Statement />
        <FinalCta />
      </main>

      <footer className="border-border border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-fg-muted text-sm md:flex-row">
          <span className="flex items-center gap-2">
            <img alt="" className="h-6 w-6" height={24} src={logo} width={24} />
            <span className="font-semibold text-fg">HireLens</span>
            <span>· Evidence-based resume screening</span>
          </span>
          <span>Decision support only. Nothing is auto-rejected.</span>
        </div>
      </footer>
    </div>
  );
}
