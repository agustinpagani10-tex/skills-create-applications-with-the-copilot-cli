'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { calculate } = require('../calculator');

const examples = [
  { name: '2 + 3', left: 2, operator: '+', right: 3, expected: 5 },
  { name: '10 - 4', left: 10, operator: '-', right: 4, expected: 6 },
  { name: '45 * 2', left: 45, operator: '*', right: 2, expected: 90 },
  { name: '20 / 5', left: 20, operator: '/', right: 5, expected: 4 },
];

for (const { name, left, operator, right, expected } of examples) {
  test(`calculates ${name}`, () => {
    assert.equal(calculate(left, operator, right), expected);
  });
}

test('handles negative and fractional operands', () => {
  assert.equal(calculate(-2.5, '+', 1.25), -1.25);
  assert.equal(calculate(-3, '*', -4), 12);
  assert.equal(calculate(7, '/', 2), 3.5);
});

test('rejects division by zero, including negative zero', () => {
  assert.throws(() => calculate(1, '/', 0), {
    name: 'RangeError',
    message: 'cannot divide by zero.',
  });
  assert.throws(() => calculate(1, '/', -0), {
    name: 'RangeError',
    message: 'cannot divide by zero.',
  });
});

test('rejects unsupported operators', () => {
  assert.throws(() => calculate(1, '^', 2), {
    name: 'Error',
    message: 'unsupported operator. Use +, -, *, or /.',
  });
});

test('rejects non-finite or non-numeric operands', () => {
  for (const operand of [NaN, Infinity, -Infinity, '2']) {
    assert.throws(() => calculate(operand, '+', 1), TypeError);
    assert.throws(() => calculate(1, '+', operand), TypeError);
  }
});

test('rejects results that are not finite', () => {
  assert.throws(() => calculate(Number.MAX_VALUE, '*', 2), {
    name: 'RangeError',
    message: 'the result is not a finite number.',
  });
});
