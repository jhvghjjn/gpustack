import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

const responses: Record<string, any> = {};
const request = mock.fn(async (url: string) => responses[url] ?? {});

mock.module('@umijs/max', {
  namedExports: { request }
});

const {
  createBillingToken,
  deleteBillingToken,
  queryBillingChannels,
  queryBillingModels,
  queryBillingOverview,
  queryBillingStatus,
  queryBillingTokens,
  updateBillingModelPricing
} = await import('../billing.ts');

test('billing requests use the /v2/billing BFF routes', async () => {
  responses['/billing/status'] = { configured: true, connected: true };
  const status = await queryBillingStatus();
  assert.equal(status.connected, true);
  assert.equal(request.mock.calls.at(-1)?.arguments[0], '/billing/status');

  await queryBillingOverview({
    period: '30d',
    modelName: 'mx-qwen3-4b',
    tokenName: 'demo'
  });
  const overviewCall = request.mock.calls.at(-1)!;
  assert.equal(overviewCall.arguments[0], '/billing/overview');
  assert.deepEqual(overviewCall.arguments[1].params, {
    days: 30,
    model_name: 'mx-qwen3-4b',
    token_name: 'demo'
  });
  assert.equal(overviewCall.arguments[1].skipErrorHandler, true);

  await queryBillingModels();
  assert.equal(request.mock.calls.at(-1)?.arguments[0], '/billing/models');

  await queryBillingTokens();
  assert.equal(request.mock.calls.at(-1)?.arguments[0], '/billing/tokens');

  await queryBillingChannels();
  assert.equal(request.mock.calls.at(-1)?.arguments[0], '/billing/channels');
});

test('billing mutations map pricing and token payloads', async () => {
  await updateBillingModelPricing('mx/qwen 3', {
    model_ratio: 0.5,
    completion_ratio: 2,
    cache_ratio: 1,
    expected_version: 'v1'
  });
  const updateCall = request.mock.calls.at(-1)!;
  assert.equal(
    updateCall.arguments[0],
    '/billing/models/mx%2Fqwen%203/pricing'
  );
  assert.equal(updateCall.arguments[1].method, 'PUT');
  assert.deepEqual(updateCall.arguments[1].data, {
    model_ratio: 0.5,
    completion_ratio: 2,
    cache_ratio: 1,
    expected_version: 'v1'
  });

  await createBillingToken({
    name: 'demo',
    remain_quota: 5000000,
    model_limits: ['mx-qwen3-4b']
  });
  const createCall = request.mock.calls.at(-1)!;
  assert.equal(createCall.arguments[0], '/billing/tokens');
  assert.equal(createCall.arguments[1].method, 'POST');

  await deleteBillingToken(7);
  const deleteCall = request.mock.calls.at(-1)!;
  assert.equal(deleteCall.arguments[0], '/billing/tokens/7');
  assert.equal(deleteCall.arguments[1].method, 'DELETE');
});
