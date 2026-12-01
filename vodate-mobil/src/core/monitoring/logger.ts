type LogContext = Record<string, unknown>;

const SENSITIVE_KEY = /token|password|secret|email|phone|otp|session/i;

const redact = (context?: LogContext): LogContext | undefined => {
  if (!context) return undefined;
  return Object.fromEntries(
    Object.entries(context).map(([key, value]) => [
      key,
      SENSITIVE_KEY.test(key) ? "[redacted]" : value,
    ]),
  );
};

/** Only name/code/message of an error; never the raw object (may hold tokens). */
const describeError = (error: unknown): LogContext => {
  if (error instanceof Error) {
    const code =
      "code" in error && typeof error.code === "string"
        ? error.code
        : undefined;
    return { name: error.name, code, message: error.message };
  }
  return { error: String(error) };
};

/**
 * The only logging entry point. Never pass tokens, idTokens, e-mails, phone
 * numbers or OTPs; context keys that look sensitive are redacted anyway.
 */
export const logger = {
  debug: (message: string, context?: LogContext) => {
    if (__DEV__) console.debug(message, redact(context) ?? "");
  },
  info: (message: string, context?: LogContext) => {
    if (__DEV__) console.info(message, redact(context) ?? "");
  },
  warn: (message: string, context?: LogContext) => {
    if (__DEV__) console.warn(message, redact(context) ?? "");
  },
  error: (message: string, error?: unknown, context?: LogContext) => {
    if (__DEV__) {
      console.error(message, {
        ...redact(context),
        ...(error === undefined ? {} : describeError(error)),
      });
    }
  },
};
