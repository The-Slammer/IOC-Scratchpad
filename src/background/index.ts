/**
 * MV3 service worker: the only module allowed to call fetch (CLAUDE.md rule 1).
 * Event-driven: no setInterval. Retry sweeps use chrome.alarms (>= 30s).
 */

chrome.runtime.onInstalled.addListener(() => {
  void chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
});
