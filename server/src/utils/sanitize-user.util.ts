export function sanitizeUser<T>(
  user: T
): Omit<T, "password" | "refresh_token"> {
  const plain =
    typeof (user as { toObject?: () => unknown }).toObject === "function"
      ? ((user as { toObject: () => T }).toObject() as T)
      : user;
  const {
    password: _password,
    refresh_token: _refreshToken,
    ...safe
  } = plain as Record<string, unknown>;
  return safe as Omit<T, "password" | "refresh_token">;
}
