import { PROVIDER_IDS, PROVIDERS } from '../shared/providers';

/** Settings shell: engine toggles, tiers, masked keys, internal suffixes (milestone 4). */
export function App() {
  return (
    <main>
      <h1>IOC Scratchpad Settings</h1>
      <ul>
        {PROVIDER_IDS.map((id) => (
          <li key={id}>{PROVIDERS[id].label}</li>
        ))}
      </ul>
    </main>
  );
}
