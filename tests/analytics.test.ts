import { describe, expect, it } from 'vitest';

import { beaconConfig, shouldLoadAnalytics } from '../src/lib/analytics';

const productionHostname = 'ali.alfredji.com';
const token = 'abc123';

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

  it('stays off on other hosts', () => {
    expect(
      shouldLoadAnalytics({
        isProduction: true,
        hostname: 'example.com',
        productionHostname,
        token,
      }),
    ).toBe(false);
  });

  it('stays off without a token', () => {
    for (const missing of [undefined, '']) {
      expect(
        shouldLoadAnalytics({
          isProduction: true,
          hostname: productionHostname,
          productionHostname,
          token: missing,
        }),
      ).toBe(false);
    }
  });
});

describe('beaconConfig', () => {
  it('writes the token the way the Cloudflare snippet does', () => {
    expect(beaconConfig(token)).toBe('{"token":"abc123"}');
  });
});
