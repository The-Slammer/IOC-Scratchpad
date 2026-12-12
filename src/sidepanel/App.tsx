/** Side panel shell: scratchpad on top, hits-first buckets below (milestone 4). */
export function App() {
  return (
    <main>
      <h1>IOC Scratchpad</h1>
      <textarea aria-label="Scratchpad" spellcheck={false} rows={12} />
    </main>
  );
}
