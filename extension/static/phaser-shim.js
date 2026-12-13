// Dec 2026 game update (v1.12.3.0): the new (rolldown) build no longer puts Phaser on window; it's only an export of a
// bundled chunk (common-*.js). Every extension reads window.Phaser, so find that export and put it back. Same module
// instance as the game's (import() of an already-loaded URL reuses it).
// 1.3.3: the chunk's exports are only filled in once the game's entry has run, so a chunk checked too early looks empty;
// every chunk is re-checked each round (imports are cached, so a round is cheap) instead of being tried once.
(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 1200 && !window.Phaser; i++) {
    const urls = [...new Set(performance.getEntriesByType('resource').map(e => e.name)
      .filter(u => u.startsWith(location.origin) && /\/assets\/[^/]+\.js$/.test(u)))]
      .sort((a, b) => /\/common-/.test(b) - /\/common-/.test(a));
    for (const u of urls) {
      try {
        const P = Object.values(await import(u)).find(v => v?.Scenes?.SceneManager && v.Math);
        if (P) { window.Phaser = P; return; }
      } catch { /* not ready yet: next round */ }
    }
    await sleep(500);
  }
  if (!window.Phaser) console.warn('[phaser-shim] Phaser export not found: the game build changed again');
})();
