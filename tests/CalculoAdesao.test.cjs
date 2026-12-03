'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { calculateAdherencePercentage } = require('../src/servicos/CalculoAdesao.js');

test('returns null when there are no recorded doses', () => {
  assert.equal(calculateAdherencePercentage(0, 0), null);
});

test('calculates the percentage from recorded taken doses', () => {
  assert.equal(calculateAdherencePercentage(8, 7), 88);
  assert.equal(calculateAdherencePercentage(4, 0), 0);
  assert.equal(calculateAdherencePercentage(4, 4), 100);
});

test('rejects invalid dose totals', () => {
  assert.throws(() => calculateAdherencePercentage(2, 3), RangeError);
  assert.throws(() => calculateAdherencePercentage(-1, 0), RangeError);
});
