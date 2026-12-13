import type React from "react";
import { NotifyToaster } from "@/components/feedback/notify-toasters";

const Snackbar: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <>
      <NotifyToaster />
      {children}
    </>
  );
};

export { Snackbar };
