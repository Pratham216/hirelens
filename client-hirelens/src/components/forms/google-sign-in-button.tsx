import { GoogleOAuthProvider, useGoogleLogin } from "@react-oauth/google";
import { useState } from "react";
import { ErrorMessage } from "@/components/forms/error-message";
import { SessionConflictDialog } from "@/components/forms/session-conflict-dialog";
import { useGoogleSignIn } from "@/hooks/form/use-google-sign-in";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

interface GoogleSignInButtonProps {
  text: "signin_with" | "signup_with" | "continue_with";
}

function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-3 text-fg-muted text-xs">
      <span className="h-px flex-1 bg-border" />
      or
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

const BUTTON_LABEL: Record<GoogleSignInButtonProps["text"], string> = {
  signin_with: "Sign in with Google",
  signup_with: "Sign up with Google",
  continue_with: "Continue with Google",
};

function GoogleLogo() {
  return (
    <svg aria-hidden="true" className="size-[18px]" viewBox="0 0 48 48">
      <path
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
        fill="#FFC107"
      />
      <path
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
        fill="#FF3D00"
      />
      <path
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
        fill="#4CAF50"
      />
      <path
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
        fill="#1976D2"
      />
    </svg>
  );
}

function GoogleSignInInner({ text }: GoogleSignInButtonProps) {
  const { onCredential, onGoogleError, error, isBusy, sessionSwitch } =
    useGoogleSignIn();
  const [popupOpen, setPopupOpen] = useState(false);

  // Opens Google's account chooser in a popup; the server checks the token.
  const openGoogle = useGoogleLogin({
    flow: "implicit",
    onSuccess: (result) => {
      setPopupOpen(false);
      onCredential(result.access_token);
    },
    onError: () => {
      setPopupOpen(false);
      onGoogleError();
    },
    onNonOAuthError: (err) => {
      setPopupOpen(false);
      if (err.type !== "popup_closed") {
        onGoogleError();
      }
    },
  });

  const busy = isBusy || popupOpen;

  return (
    <div className="w-full">
      <button
        className="flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-border bg-white font-medium text-fg text-sm shadow-2xs transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-60"
        disabled={busy}
        onClick={() => {
          setPopupOpen(true);
          openGoogle();
        }}
        type="button"
      >
        <GoogleLogo />
        {isBusy ? "Signing in..." : BUTTON_LABEL[text]}
      </button>
      {error ? (
        <div className="mt-3">
          <ErrorMessage message={error} type="error" />
        </div>
      ) : null}
      <OrDivider />
      <SessionConflictDialog state={sessionSwitch} />
    </div>
  );
}

/** "Continue with Google". Renders nothing until VITE_GOOGLE_CLIENT_ID is set. */
export function GoogleSignInButton(props: GoogleSignInButtonProps) {
  if (!GOOGLE_CLIENT_ID) {
    return null;
  }
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <GoogleSignInInner {...props} />
    </GoogleOAuthProvider>
  );
}
