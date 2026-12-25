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

test('opens after three minutes, then five and ten minutes after each close', (t) => {
  setup(t);
  let opened = 0;
  const schedule = scheduleDonationPrompt(() => { opened += 1; });
  t.mock.timers.tick(179_999);
  assert.equal(opened, 0);
  t.mock.timers.tick(1);
  assert.equal(opened, 1);
  t.mock.timers.tick(600_000);
  assert.equal(opened, 1);
  schedule.close();
  t.mock.timers.tick(299_999);
  assert.equal(opened, 1);
  t.mock.timers.tick(1);
  assert.equal(opened, 2);
  schedule.close();
  t.mock.timers.tick(599_999);
  assert.equal(opened, 2);
  t.mock.timers.tick(1);
  assert.equal(opened, 3);
  schedule.close();
  t.mock.timers.tick(1_200_000);
  assert.equal(opened, 3);
  schedule.dispose();
});

test('preserves the waiting time and an unclosed prompt across reloads', (t) => {
  setup(t);
  let opened = 0;
  let schedule = scheduleDonationPrompt(() => { opened += 1; });
  t.mock.timers.tick(90_000);
  schedule.dispose();
  schedule = scheduleDonationPrompt(() => { opened += 1; });
  t.mock.timers.tick(89_999);
  assert.equal(opened, 0);
  t.mock.timers.tick(1);
  assert.equal(opened, 1);
  schedule.dispose();
  schedule = scheduleDonationPrompt(() => { opened += 1; });
  t.mock.timers.tick(1);
  assert.equal(opened, 2);
  schedule.close();
  t.mock.timers.tick(120_000);
  schedule.dispose();
  schedule = scheduleDonationPrompt(() => { opened += 1; });
  t.mock.timers.tick(179_999);
  assert.equal(opened, 2);
  t.mock.timers.tick(1);
  assert.equal(opened, 3);
  schedule.dispose();
});

test('waits for a visible page and any existing dialog, including a manual donation dialog', (t) => {
  const { document } = setup(t);
  let opened = 0;
  const schedule = scheduleDonationPrompt(() => { opened += 1; });
  document.visibilityState = 'hidden';
  t.mock.timers.tick(180_000);
  assert.equal(opened, 0);
  document.visibilityState = 'visible';
  document.dialog = { querySelector: () => ({}) };
  t.mock.timers.tick(1_000);
  assert.equal(opened, 0);
  document.dialog = null;
  t.mock.timers.tick(1_000);
  assert.equal(opened, 1);
  schedule.dispose();
});
