import { Link } from "react-router-dom";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { paths } from "@/routes/route-paths";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-muted p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-white p-6 text-center shadow-md">
        <div className="mb-4 flex items-center justify-center">
          <span
            aria-hidden="true"
            className="block h-16 w-16 shrink-0 rounded-full bg-brand-50 p-3 text-brand-500"
          >
            <svg
              fill="none"
              height={40}
              stroke="currentColor"
              viewBox="0 0 24 24"
              width={40}
              xmlns="http://www.w3.org/2000/svg"
            >
              <title>Missing page icon</title>
              <circle cx="11" cy="11" r="7" />
              <path
                d="M21 21 16.65 16.65M8 11H14"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
          </span>
        </div>
        <h2 className="mb-2 font-semibold text-fg text-xl">Page not found</h2>
        <p className="mb-6 text-fg-muted text-sm">
          The page you are looking for does not exist or was moved.
        </p>
        <div className="flex justify-center">
          <Link to={paths.home()}>
            <PrimaryButton>Go home</PrimaryButton>
          </Link>
        </div>
      </div>
    </div>
  );
}
