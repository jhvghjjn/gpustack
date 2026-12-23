import assert from 'node:assert/strict';
import { test } from 'node:test';

const {
  formatCompact,
  formatInteger,
  formatPricePerMillion,
  formatUsd,
  usdPerMillionTokens
} = await import('../format.ts');

test('formats token counts and costs consistently', () => {
  assert.equal(formatInteger(1234567), '1,234,567');
  assert.equal(formatCompact(6200), '6.20K');
  assert.equal(formatCompact(999), '999');
  assert.equal(formatUsd(0.00003), '$0.00003');
  assert.equal(formatUsd(2.3783), '$2.3783');
});

test('converts New API ratios using quota_per_unit', () => {
  // 0.5 ModelRatio with 500,000 quota per USD is $1 per 1M input tokens.
  assert.equal(usdPerMillionTokens(0.5, 500000), 1);
  assert.equal(usdPerMillionTokens(0.5, 500000, 2), 2);
  assert.equal(formatPricePerMillion(0.5, 500000), '$1.00');
  assert.equal(formatPricePerMillion(0.5, 500000, 2), '$2.00');
  assert.equal(usdPerMillionTokens(1, 0), 0);
});
