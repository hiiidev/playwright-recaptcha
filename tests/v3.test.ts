import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { test, type TestContext } from 'node:test';
import type { Page } from 'playwright';
import { RecaptchaTimeoutError, RecaptchaV3Solver } from 'recaptcha-playwright';

function setup(t: TestContext, closed = false) {
  const mainFrame = {};
  const page = Object.assign(new EventEmitter(), {
    mainFrame: () => mainFrame,
    isClosed: () => closed,
  });
  const solver = new RecaptchaV3Solver(page as unknown as Page, { timeout: 500 });
  t.after(() => solver.close());

  function respond(body: string | Promise<string>, status = 200) {
    page.emit('response', {
      url: () => 'https://example.invalid/recaptcha/api2/reload',
      ok: () => status === 200,
      status: () => status,
      text: () => Promise.resolve(body),
    });
  }
  return { page, solver, respond };
}

test('v3 returns the response received during the wait and releases listeners', async t => {
  const { solver, respond, page } = setup(t);
  const pending = solver.solveRecaptcha();
  respond('[["rresp","sample_v3_token_xyz",null,null,null,null,null,null,null]]');
  assert.equal(await pending, 'sample_v3_token_xyz');
  solver.close();
  assert.deepEqual(page.eventNames(), []);
});

test('v3 times out when no response arrives', async t => {
  const { solver } = setup(t);
  await assert.rejects(solver.solveRecaptcha(15), RecaptchaTimeoutError);
});

test('v3 consumes a response received before the call only once', async t => {
  const { solver, respond } = setup(t);
  respond('["rresp","sample"]');
  await Promise.resolve();
  assert.equal(await solver.solveRecaptcha(), 'sample');
  await assert.rejects(solver.solveRecaptcha(0), RecaptchaTimeoutError);
});

test('v3 reports HTTP errors instead of waiting for a timeout', async t => {
  const { solver, respond } = setup(t);
  const pending = solver.solveRecaptcha();
  respond('', 503);
  await assert.rejects(pending, { name: 'RecaptchaSolveError', message: /503/ });
});

test('v3 invalidates a cached response only on main frame navigation', async t => {
  const { page, solver, respond } = setup(t);
  respond('["rresp","current"]');
  await Promise.resolve();
  page.emit('framenavigated', {});
  assert.equal(await solver.solveRecaptcha(0), 'current');

  respond('["rresp","old"]');
  await Promise.resolve();
  page.emit('framenavigated', page.mainFrame());
  await assert.rejects(solver.solveRecaptcha(0), RecaptchaTimeoutError);
});

for (const event of ['navigation', 'timeout']) {
  test(`v3 ignores a response body still being read during ${event}`, async t => {
    const { page, solver, respond } = setup(t);
    let finish!: (body: string) => void;
    respond(new Promise(resolve => { finish = resolve; }));
    if (event === 'navigation') page.emit('framenavigated', page.mainFrame());
    else await assert.rejects(solver.solveRecaptcha(10), RecaptchaTimeoutError);

    const result = solver.solveRecaptcha();
    finish('["rresp","old"]');
    respond('["rresp","current"]');
    assert.equal(await result, 'current');
  });
}

for (const target of ['page', 'solver']) {
  test(`v3 stops waiting and removes listeners when the ${target} closes`, async t => {
    const { page, solver, respond } = setup(t);
    const result = solver.solveRecaptcha();
    respond('["rresp","old"]');
    if (target === 'page') page.emit('close');
    else solver.close();

    await assert.rejects(result, { name: 'RecaptchaSolveError' });
    await assert.rejects(solver.solveRecaptcha(0), { name: 'RecaptchaSolveError' });
    assert.deepEqual(page.eventNames(), []);
  });
}

test('v3 rejects immediately when the page was already closed', async t => {
  const { page, solver } = setup(t, true);
  await assert.rejects(solver.solveRecaptcha(), { name: 'RecaptchaSolveError' });
  assert.deepEqual(page.eventNames(), []);
});
