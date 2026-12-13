export const SESSION_CONFLICT_COPY = {
  active_session: {
    title: "Signed in on another device",
    description:
      "This account is already signed in on another device. Continue and sign out the other device?",
    confirmText: "Continue",
  },
  new_device: {
    title: "New device sign-in",
    description:
      "This is the third new device detected on your account today. To keep your account secure, we will email you a code to confirm it's you.",
    confirmText: "Verify it's you",
  },
} as const;
