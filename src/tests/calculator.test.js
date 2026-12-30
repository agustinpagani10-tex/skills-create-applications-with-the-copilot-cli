'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const test = require('node:test');
const { calculate, modulo, power, squareRoot } = require('../calculator');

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

test('calculates modulo and preserves the dividend sign', () => {
  assert.equal(modulo(5, 2), 1);
  assert.equal(modulo(-7, 3), -1);
  assert.equal(calculate(5, '%', 2), 1);
});

test('rejects modulo by zero', () => {
  assert.throws(() => modulo(8, 0), {
    name: 'RangeError',
    message: 'cannot modulo by zero.',
  });
  assert.throws(() => modulo(8, -0), RangeError);
});

test('calculates powers with integer and fractional exponents', () => {
  assert.equal(power(2, 3), 8);
  assert.equal(power(2, -2), 0.25);
  assert.equal(power(9, 0.5), 3);
  assert.equal(calculate(2, '**', 3), 8);
});

test('rejects power operations with non-finite results', () => {
  assert.throws(() => power(-1, 0.5), RangeError);
  assert.throws(() => power(0, -1), RangeError);
  assert.throws(() => power(Number.MAX_VALUE, 2), RangeError);
});

test('calculates square roots', () => {
  assert.equal(squareRoot(0), 0);
  assert.equal(squareRoot(16), 4);
  assert.equal(squareRoot(2), Math.sqrt(2));
});

test('matches the extended-operations image examples', () => {
  assert.equal(modulo(5, 2), 1);
  assert.equal(power(2, 3), 8);
  assert.equal(squareRoot(16), 4);
});

test('rejects square roots of negative numbers', () => {
  assert.throws(() => squareRoot(-1), {
    name: 'RangeError',
    message: 'cannot take the square root of a negative number.',
  });
});

test('rejects non-finite operands for the added functions', () => {
  for (const value of [NaN, Infinity, -Infinity, '2']) {
    assert.throws(() => modulo(value, 1), TypeError);
    assert.throws(() => modulo(1, value), TypeError);
    assert.throws(() => power(value, 1), TypeError);
    assert.throws(() => power(1, value), TypeError);
    assert.throws(() => squareRoot(value), TypeError);
  }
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
    message: 'unsupported operator. Use +, -, *, /, %, or **.',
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

test('CLI runs the added binary and unary operations', () => {
  const examples = [
    { args: ['5', '%', '2'], expected: '1\n' },
    { args: ['2', '**', '3'], expected: '8\n' },
    { args: ['sqrt', '16'], expected: '4\n' },
  ];

  for (const { args, expected } of examples) {
    const result = spawnSync(process.execPath, ['src/calculator.js', ...args], {
      encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, expected);
  }
});

test('CLI reports an error for a negative square root', () => {
  const result = spawnSync(process.execPath, ['src/calculator.js', 'sqrt', '-1'], {
    encoding: 'utf8',
  });

  assert.equal(result.status, 1);
  assert.match(result.stderr, /square root of a negative number/);
});
