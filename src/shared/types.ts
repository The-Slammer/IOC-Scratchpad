/** Core contracts shared by every module. See CLAUDE.md, "Core Contracts". */

import type { ProviderId } from './providers';

export const IOC_TYPES = ['ipv4', 'ipv6', 'domain', 'url', 'md5', 'sha1', 'sha256'] as const;
export type IocType = (typeof IOC_TYPES)[number];

/** Stable cache/dedupe key: `${type}:${canonicalValue}`. */
export type IocKey = `${IocType}:${string}`;

export type ProviderTier = 'free' | 'paid' | 'custom';
export type ProviderMode = 'always' | 'on_demand' | 'escalate_only';

export interface RateLimits {
  perMinute: number;
  perDay: number;
  perWeek?: number;
}

export interface ProviderSettings {
  enabled: boolean;
  tier: ProviderTier;
  mode: ProviderMode;
  limits: RateLimits;
}

export type VerdictStatus = 'flagged' | 'clean' | 'unknown' | 'rate_limited' | 'error';

export interface Verdict {
  provider: ProviderId;
  iocKey: IocKey;
  status: VerdictStatus;
  /** Display ratio such as "12/94"; null when the provider has no ratio. */
  summaryRatio: string | null;
  detections: number | null;
  totalEngines: number | null;
  lastSeenUtc: string | null;
  asnOrContext: string | null;
  fetchedAtUtc: string;
}

export type Disposition = 'confirmed_malicious' | 'benign_shared_infra' | 'needs_follow_up';

export const CACHE_TTL_MS = {
  /** IPs, domains and URLs: reputations change, default 6 hours. */
  mutable: 6 * 60 * 60 * 1000,
  /** File hashes are immutable: default 14 days. */
  hash: 14 * 24 * 60 * 60 * 1000,
} as const;
