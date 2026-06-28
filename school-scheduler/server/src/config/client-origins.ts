export const parseClientOrigins = (value: string | undefined): string[] => {
  const origins = (value ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  const uniqueOrigins = [...new Set(origins)];

  uniqueOrigins.forEach((origin) => {
    try {
      const parsedUrl = new URL(origin);

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        throw new Error("Unsupported protocol.");
      }
    } catch {
      throw new Error(`Invalid CLIENT_ORIGINS entry: ${origin}`);
    }
  });

  return uniqueOrigins;
};

export const createCorsOrigin = (
  allowedOrigins: string[],
): ((origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void) => void) => {
  const allowedOriginSet = new Set(allowedOrigins);

  return (origin, callback) => {
    if (!origin) {
      callback(null, true);
      return;
    }

    callback(null, allowedOriginSet.has(origin));
  };
};
