export const getCorsOrigins = () => {
  return (
    origin: string | undefined,
    callback: (err: Error | null, allow?: boolean) => void
  ) => {
    if (!origin || isAllowedOrigin(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Internal error"));
  };
};

function allowedOrigins(): {
  allowAll: boolean;
  check: (origin: string) => boolean;
} {
  const envCorsOrigin = process.env.CORS_ORIGIN?.trim();
  const allowAllOrigins = envCorsOrigin === "*";

  // Deployed site origins come from CORS_ORIGIN (comma-separated).
  const allowedExactOrigins = new Set<string>();

  if (envCorsOrigin && envCorsOrigin !== "*") {
    for (const origin of envCorsOrigin.split(",")) {
      const trimmed = origin.trim();
      if (trimmed) {
        allowedExactOrigins.add(trimmed);
      }
    }
  }

  const localhostOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    "http://127.0.0.1:5175",
  ];

  const allAllowedOrigins = [
    ...Array.from(allowedExactOrigins),
    ...localhostOrigins,
  ];

  return {
    allowAll: allowAllOrigins,
    check: (origin: string) => allAllowedOrigins.includes(origin),
  };
}

function isAllowedOrigin(origin: string): boolean {
  const { allowAll, check } = allowedOrigins();
  return allowAll || check(origin);
}

function originFromReferer(referer: string): string | null {
  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}

export function isAllowedRequestOrigin(
  originHeader: string | undefined,
  refererHeader: string | undefined
): boolean {
  if (originHeader) {
    return isAllowedOrigin(originHeader);
  }
  if (refererHeader) {
    const origin = originFromReferer(refererHeader);
    return origin !== null && isAllowedOrigin(origin);
  }
  return true;
}
