import { PrimaryButton } from "@/components/primitives/primary-button";

export function EmptyChatPane({ onStartChat }: { onStartChat: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-50">
        <span
          aria-hidden="true"
          className="block h-10 w-10 shrink-0 text-brand-500"
        >
          <svg
            fill="none"
            height={40}
            stroke="currentColor"
            viewBox="0 0 24 24"
            width={40}
            xmlns="http://www.w3.org/2000/svg"
          >
            <title>Empty chat icon</title>
            <path
              d="M21 11.5C21 16.19 16.97 20 12 20C10.61 20 9.28 19.73 8.05 19.24L3 20L4.16 16.73C2.8 15.23 2 13.44 2 11.5C2 6.81 6.03 3 11 3H13C17.97 3 21 6.81 21 11.5Z"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
            />
          </svg>
        </span>
      </div>
      <div>
        <p className="font-semibold text-fg-muted text-sm">
          No conversation selected
        </p>
        <p className="mt-1 text-fg-muted text-sm">
          Choose a recruiter from the left, or hit{" "}
          <span className="font-semibold text-brand-500">+</span> to start a new
          chat
        </p>
      </div>
      <div className="mt-2">
        <PrimaryButton onClick={onStartChat} size="sm">
          <span aria-hidden="true" className="block h-4 w-4 shrink-0">
            <svg
              fill="none"
              height={16}
              stroke="currentColor"
              viewBox="0 0 24 24"
              width={16}
              xmlns="http://www.w3.org/2000/svg"
            >
              <title>Start chat icon</title>
              <path
                d="M12 5V19M5 12H19"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
          </span>
          Start a chat
        </PrimaryButton>
      </div>
    </div>
  );
}
