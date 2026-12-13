const WHITESPACE_SPLIT_REGEX = /\s+/;

export function getNameInitials(name?: string | null): string {
  if (!name?.trim()) {
    return "?";
  }
  const trimmed = name.trim();
  let parts = trimmed.split(WHITESPACE_SPLIT_REGEX).filter(Boolean);
  if (parts.length === 1 && parts[0].includes(".")) {
    parts = parts[0].split(".").filter(Boolean);
  }
  if (parts.length > 1) {
    return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
  }
  return parts[0].charAt(0).toUpperCase();
}

interface UserInitialsInput {
  username?: string;
  name?: string;
}

export function getUserInitials(
  userData: UserInitialsInput | string | null | undefined
): string {
  if (typeof userData === "string") {
    const initials = getNameInitials(userData);
    return initials === "?" ? "G" : initials;
  }
  const username = userData?.username;
  const name = userData?.name;

  if (username && typeof username === "string" && username.trim().length > 0) {
    return username.slice(0, 2).toUpperCase();
  }
  if (name && typeof name === "string" && name.trim().length > 0) {
    return name.slice(0, 2).toUpperCase();
  }
  return "G";
}
