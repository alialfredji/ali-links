import { describe, expect, it } from 'vitest';

import { shouldLoadAnalytics } from '../src/lib/analytics';

const productionHostname = 'ali.alfredji.com';
const token = 'fe528b654fb4405c857c17df756ddb8b';

describe('shouldLoadAnalytics', () => {
  it('loads on the production host in a production build', () => {
    expect(
      shouldLoadAnalytics({
        isProduction: true,
        hostname: productionHostname,
        productionHostname,
        token,
      }),
    ).toBe(true);
  });

  it('stays off during development', () => {
    expect(
      shouldLoadAnalytics({
        isProduction: false,
        hostname: productionHostname,
        productionHostname,
        token,
      }),
    ).toBe(false);
  });

  it('stays off for local and placeholder build origins', () => {
    for (const hostname of ['localhost', 'example.com', undefined]) {
      expect(
        shouldLoadAnalytics({
          isProduction: true,
          hostname,
          productionHostname,
          token,
        }),
      ).toBe(false);
    }
  });

  it('stays off when no token is configured', () => {
    expect(
      shouldLoadAnalytics({
        isProduction: true,
        hostname: productionHostname,
        productionHostname,
        token: '',
      }),
    ).toBe(false);
  });
});
