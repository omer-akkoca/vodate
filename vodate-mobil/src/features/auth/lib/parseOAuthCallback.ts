export type OAuthCallbackResult =
  | { type: "code"; code: string }
  | { type: "error"; error: string; errorCode: string | null }
  | { type: "invalid" };

const parseParams = (part: string): Map<string, string> => {
  const params = new Map<string, string>();
  for (const pair of part.split("&")) {
    if (!pair) continue;
    const [rawKey, ...rest] = pair.split("=");
    const decode = (value: string) =>
      decodeURIComponent(value.replace(/\+/g, " "));
    params.set(decode(rawKey), decode(rest.join("=")));
  }
  return params;
};

/**
 * Reads the PKCE `code` (or `error`) from the OAuth redirect URL. Parsed by
 * hand because React Native's `URL.searchParams` is incomplete.
 */
export const parseOAuthCallback = (url: string): OAuthCallbackResult => {
  const hashIndex = url.indexOf("#");
  const withoutHash = hashIndex === -1 ? url : url.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : url.slice(hashIndex + 1);
  const queryIndex = withoutHash.indexOf("?");
  const query = queryIndex === -1 ? "" : withoutHash.slice(queryIndex + 1);

  const params = new Map([...parseParams(hash), ...parseParams(query)]);

  const error = params.get("error_description") || params.get("error");
  if (error) {
    return {
      type: "error",
      error,
      errorCode: params.get("error_code") ?? null,
    };
  }

  const code = params.get("code");
  if (code) return { type: "code", code };

  return { type: "invalid" };
};
