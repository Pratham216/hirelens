import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { paths } from "@/routes/route-paths";

const UPDATED = "14 December 2026";

function Shell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-3xl px-6 py-12">
        <Link
          className="font-medium text-brand-600 text-sm hover:underline"
          to={paths.home()}
        >
          ← HireLens
        </Link>
        <h1 className="mt-6 font-bold text-3xl text-fg">{title}</h1>
        <p className="mt-2 text-fg-muted text-sm">Last updated: {UPDATED}</p>
        <div className="mt-8 space-y-6 text-fg/90 text-sm leading-relaxed [&_h2]:mb-2 [&_h2]:font-semibold [&_h2]:text-base [&_h2]:text-fg [&_li]:ml-5 [&_li]:list-disc">
          {children}
        </div>
      </div>
    </main>
  );
}

export function PrivacyPage() {
  return (
    <Shell title="Privacy Policy">
      <p>
        HireLens is a resume-screening tool built as a technical assessment
        project. It is used with sample (synthetic) data only. This page
        explains what it stores and why.
      </p>
      <section>
        <h2>What we store</h2>
        <ul>
          <li>
            <strong>Your account:</strong> your email address, name and a
            hashed password. If you sign in with Google, we receive your name,
            email address and profile picture from Google, and nothing else.
          </li>
          <li>
            <strong>Data you upload:</strong> job descriptions, resume files and
            the information extracted from them, AI evaluations, comments and
            candidate stages.
          </li>
          <li>
            <strong>Security logs:</strong> sign-in time, IP address and browser
            details, used to protect your account.
          </li>
        </ul>
      </section>
      <section>
        <h2>How it is used</h2>
        <p>
          Only to run the app: to sign you in, to read and evaluate the resumes
          you upload against your jobs, and to show the results to you. Resume
          text is sent to OpenAI's API to extract details and produce the
          evaluation. We do not sell data or use it for advertising.
        </p>
      </section>
      <section>
        <h2>Who can see it</h2>
        <p>
          Candidate data and resume files are visible only to the signed-in HR
          user who owns the job. Files are stored privately and opened through
          short-lived links.
        </p>
      </section>
      <section>
        <h2>Service providers</h2>
        <p>
          Cloudflare (website), Render (server), MongoDB Atlas (database),
          Backblaze (file storage), OpenAI (AI processing), Brevo (sign-in
          emails) and Google (optional sign-in).
        </p>
      </section>
      <section>
        <h2>Deleting your data</h2>
        <p>
          Deleting a job in the app deletes its candidates and evaluations. To
          delete your account, contact the email below.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>prathambisht282@gmail.com</p>
      </section>
    </Shell>
  );
}

export function TermsPage() {
  return (
    <Shell title="Terms of Service">
      <p>
        HireLens is a demonstration project built for a technical assessment.
        By using it you agree to these terms.
      </p>
      <section>
        <h2>Use sample data only</h2>
        <p>
          Upload only sample or synthetic resumes. Do not upload real personal
          data of candidates or employees.
        </p>
      </section>
      <section>
        <h2>Decision support only</h2>
        <p>
          HireLens suggests and explains; it never makes hiring decisions. AI
          output can be wrong. Always check the evidence shown against the
          resume, and make every decision yourself.
        </p>
      </section>
      <section>
        <h2>No guarantee</h2>
        <p>
          The service is provided as is, without any guarantee of availability
          or accuracy, and may be changed or shut down at any time.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>prathambisht282@gmail.com</p>
      </section>
    </Shell>
  );
}

export default PrivacyPage;
