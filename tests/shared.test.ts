import { CACHE_TTL_MS, IOC_TYPES } from '../src/shared/types';
import { PROVIDER_IDS, PROVIDERS } from '../src/shared/providers';

describe('shared contracts', () => {
  it('lists exactly the seven supported IOC types', () => {
    expect(IOC_TYPES).toEqual(['ipv4', 'ipv6', 'domain', 'url', 'md5', 'sha1', 'sha256']);
  });

  it('uses the spec cache TTLs: 6 hours mutable, 14 days hashes', () => {
    expect(CACHE_TTL_MS.mutable).toBe(21_600_000);
    expect(CACHE_TTL_MS.hash).toBe(1_209_600_000);
  });

  it('registers the six adapters from the layout diagram', () => {
    expect(PROVIDER_IDS).toEqual([
      'virustotal',
      'abuseipdb',
      'malwarebazaar',
      'urlscan',
      'greynoise',
      'shodan',
    ]);
    for (const id of PROVIDER_IDS) {
      expect(PROVIDERS[id].iocTypes.length).toBeGreaterThan(0);
    }
  });
});
