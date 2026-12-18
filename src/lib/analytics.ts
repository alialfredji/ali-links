export interface AnalyticsContext {
  isProduction: boolean;
  hostname: string | undefined;
  productionHostname: string;
  /** Cloudflare Web Analytics site token. Empty means no analytics. */
  token: string | undefined;
}

/**
 * Cloudflare Web Analytics loads only in a production build for the real
 * host, and only when a token is set. No cookies, nothing else to consent to.
 */
export function shouldLoadAnalytics({
  isProduction,
  hostname,
  productionHostname,
  token,
}: AnalyticsContext) {
  if (!isProduction) return false;
  if (!token) return false;

  return hostname === productionHostname;
}

/** The beacon's settings, as Cloudflare's snippet writes them. */
export function beaconConfig(token: string) {
  return JSON.stringify({ token });
}
