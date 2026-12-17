import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import root, { RecaptchaError, RecaptchaNotFoundError } from 'recaptcha-playwright';
import v2 from 'recaptcha-playwright/recaptchav2';
import v3 from 'recaptcha-playwright/recaptchav3';

const require = createRequire(import.meta.url);

test('ES module default imports match all CommonJS entry points', () => {
  assert.equal(root, require('recaptcha-playwright'));
  assert.equal(v2, require('recaptcha-playwright/recaptchav2'));
  assert.equal(v3, require('recaptcha-playwright/recaptchav3'));
});

test('default imports compiled to CommonJS resolve to the same exports', () => {
  assert.equal(require('recaptcha-playwright').default, root);
  assert.equal(require('recaptcha-playwright/recaptchav2').default, v2);
  assert.equal(require('recaptcha-playwright/recaptchav3').default, v3);
});

test('errors keep their identity and cause across module formats', () => {
  const { RecaptchaBox } = require('recaptcha-playwright/recaptchav2');
  assert.throws(() => RecaptchaBox.getRecaptchaFramePairs([]), RecaptchaNotFoundError);

  const cause = new Error('test');
  const error = new RecaptchaError('failed', { cause });
  assert.ok(error instanceof require('recaptcha-playwright').RecaptchaError);
  assert.equal(error.cause, cause);
});
