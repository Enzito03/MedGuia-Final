'use strict';

function calculateAdherencePercentage(total, tomadas) {
  if (
    !Number.isInteger(total) ||
    !Number.isInteger(tomadas) ||
    total < 0 ||
    tomadas < 0 ||
    tomadas > total
  ) {
    throw new RangeError('Os totais de doses devem ser inteiros válidos.');
  }

  return total === 0 ? null : Math.round((tomadas / total) * 100);
}

module.exports = { calculateAdherencePercentage };
