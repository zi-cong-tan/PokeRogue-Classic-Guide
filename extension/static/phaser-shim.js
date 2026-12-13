// Dec 12, 2026 game update: the new (rolldown) build no longer puts Phaser on window; it's only an export of a bundled
// chunk (common-*.js). Every extension reads window.Phaser, so find that export and put it back. Same module instance
// as the game's (import() of an already-loaded URL reuses it).
(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const tried = new Set();
  for (let i = 0; i < 600 && !window.Phaser; i++) {
    const urls = performance.getEntriesByType('resource').map(e => e.name)
      .filter(u => u.startsWith(location.origin) && /\/assets\/[^/]+\.js$/.test(u) && !tried.has(u))
      .sort((a, b) => /\/common-/.test(b) - /\/common-/.test(a));
    for (const u of urls) {
      tried.add(u);
      try {
        const P = Object.values(await import(u)).find(v => v?.Scenes?.SceneManager && v.Math);
        if (P) { window.Phaser = P; return; }
      } catch { /* */ }
    }
    await sleep(300);
  }
  if (!window.Phaser) console.warn('[phaser-shim] Phaser export not found: the game build changed again');
})();
