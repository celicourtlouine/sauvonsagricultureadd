import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true },
  appType: 'custom',
});
after(() => vite.close());
const { scheduleDonationPrompt } = await vite.ssrLoadModule('/src/lib/donationPrompt.ts');

function setup(t) {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1_000_000 });
  const previousWindow = globalThis.window;
  const previousDocument = globalThis.document;
  const values = new Map();
  const document = {
    visibilityState: 'visible',
    dialog: null,
    querySelector() { return this.dialog; },
  };
  globalThis.window = {
    sessionStorage: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    },
    setTimeout: (...args) => setTimeout(...args),
    clearTimeout: (id) => clearTimeout(id),
  };
  globalThis.document = document;
  t.after(() => {
    globalThis.window = previousWindow;
    globalThis.document = previousDocument;
  });
  return { document, values };
}

test('opens at three minutes once per visit, including after a remount', (t) => {
  setup(t);
  let opened = 0;
  const stop = scheduleDonationPrompt(() => { opened += 1; });
  t.mock.timers.tick(90_000);
  stop();
  scheduleDonationPrompt(() => { opened += 1; });
  t.mock.timers.tick(89_999);
  assert.equal(opened, 0);
  t.mock.timers.tick(1);
  assert.equal(opened, 1);
  scheduleDonationPrompt(() => { opened += 1; });
  t.mock.timers.tick(180_000);
  assert.equal(opened, 1);
});

test('waits for a visible page and for other dialogs to close', (t) => {
  const { document } = setup(t);
  let opened = 0;
  document.visibilityState = 'hidden';
  scheduleDonationPrompt(() => { opened += 1; });
  t.mock.timers.tick(180_000);
  assert.equal(opened, 0);
  document.visibilityState = 'visible';
  document.dialog = { querySelector: () => null };
  t.mock.timers.tick(1_000);
  assert.equal(opened, 0);
  document.dialog = null;
  t.mock.timers.tick(1_000);
  assert.equal(opened, 1);
});

test('does not open a second donation dialog if one is already visible', (t) => {
  const { document, values } = setup(t);
  let opened = 0;
  document.dialog = { querySelector: () => ({}) };
  scheduleDonationPrompt(() => { opened += 1; });
  t.mock.timers.tick(180_000);
  assert.equal(opened, 0);
  assert.equal(values.get('sla.donation.autoShown'), '1');
});
