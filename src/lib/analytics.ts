export interface AnalyticsContext {
  isProduction: boolean;
  hostname: string | undefined;
  productionHostname: string;
  token: string;
}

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
