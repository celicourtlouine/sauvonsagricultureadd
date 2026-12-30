import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: false, optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false }, appType: 'custom',
});
after(() => vite.close());
const { scheduleAboutRefresh } = await vite.ssrLoadModule('/src/lib/aboutRefresh.ts');

test('checks every 30 seconds, on returning to the tab, and stops on cleanup', (t) => {
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;
  let interval;
  let delay;
  let cleared;
  const listeners = new Map();
  globalThis.window = {
    setInterval(callback, ms) { interval = callback; delay = ms; return 42; },
    clearInterval(id) { cleared = id; },
  };
  globalThis.document = {
    visibilityState: 'hidden',
    addEventListener(name, callback) { listeners.set(name, callback); },
    removeEventListener(name, callback) {
      if (listeners.get(name) === callback) listeners.delete(name);
    },
  };
  t.after(() => {
    globalThis.window = originalWindow;
    globalThis.document = originalDocument;
  });
  let calls = 0;
  const stop = scheduleAboutRefresh(() => { calls += 1; });
  assert.equal(delay, 30_000);
  interval();
  listeners.get('visibilitychange')();
  assert.equal(calls, 1);
  globalThis.document.visibilityState = 'visible';
  listeners.get('visibilitychange')();
  assert.equal(calls, 2);
  stop();
  assert.equal(cleared, 42);
  assert.equal(listeners.size, 0);
});
