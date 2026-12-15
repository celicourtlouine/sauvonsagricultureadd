import assert from 'node:assert/strict';
import test from 'node:test';
import { hashPassword, verifyPassword } from '../functions/_auth.ts';

test('password creation and verification work with the Cloudflare PBKDF2 limit', async (t) => {
  const deriveBits = crypto.subtle.deriveBits;
  crypto.subtle.deriveBits = function (algorithm, ...args) {
    if (algorithm.iterations > 100_000) throw new Error('PBKDF2 iteration limit exceeded');
    return deriveBits.call(this, algorithm, ...args);
  };
  t.after(() => {
    crypto.subtle.deriveBits = deriveBits;
  });

  const hash = await hashPassword('test-password');
  assert.equal(await verifyPassword('test-password', hash), true);
  assert.equal(await verifyPassword('wrong-password', hash), false);
  assert.equal(await verifyPassword('test-password', null), false);
});
