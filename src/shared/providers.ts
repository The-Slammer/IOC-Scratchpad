import type { IocType } from './types';

/**
 * Provider registry. Each `origin` must match a host_permissions entry in
 * manifest.json exactly; tests/manifest.test.ts enforces this both ways.
 * Rate-limit tier defaults arrive in milestone 3.
 */
export const PROVIDERS = {
  virustotal: {
    label: 'VirusTotal',
    origin: 'https://www.virustotal.com',
    iocTypes: ['ipv4', 'ipv6', 'domain', 'url', 'md5', 'sha1', 'sha256'],
  },
  abuseipdb: {
    label: 'AbuseIPDB',
    origin: 'https://api.abuseipdb.com',
    iocTypes: ['ipv4', 'ipv6'],
  },
  malwarebazaar: {
    label: 'MalwareBazaar',
    origin: 'https://mb-api.abuse.ch',
    iocTypes: ['md5', 'sha1', 'sha256'],
  },
  urlscan: {
    // Search API only. Never submit scans: a submission can publish the URL.
    label: 'urlscan.io',
    origin: 'https://urlscan.io',
    iocTypes: ['ipv4', 'ipv6', 'domain', 'url', 'sha256'],
  },
  greynoise: {
    label: 'GreyNoise',
    origin: 'https://api.greynoise.io',
    iocTypes: ['ipv4'],
  },
  shodan: {
    label: 'Shodan',
    origin: 'https://api.shodan.io',
    iocTypes: ['ipv4', 'ipv6'],
  },
} as const satisfies Record<
  string,
  { label: string; origin: string; iocTypes: readonly IocType[] }
>;

export type ProviderId = keyof typeof PROVIDERS;
export const PROVIDER_IDS = Object.keys(PROVIDERS) as ProviderId[];
