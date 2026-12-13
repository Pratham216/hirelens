import { useState } from "react";

export function useLandingDialogs() {
  const [changePasswordPopup, setChangePasswordPopup] = useState(false);
  const [openLogoutPopup, setOpenLogoutPopup] = useState(false);
  return {
    changePasswordPopup,
    setChangePasswordPopup,
    openLogoutPopup,
    setOpenLogoutPopup,
  };
}
