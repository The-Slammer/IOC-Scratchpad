/**
 * Messages from UI pages to the background worker. UI pages never fetch: they
 * send these and the worker does all network egress (CLAUDE.md rule 1).
 * Fleshed out in milestone 4.
 */
export type UiToWorkerMessage =
  | { kind: 'scratchpad/updated'; text: string }
  | { kind: 'outbound/set-paused'; paused: boolean }
  | { kind: 'incident/wipe' };
