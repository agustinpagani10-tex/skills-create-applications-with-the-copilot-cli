#!/usr/bin/env node
'use strict';

// Supported operations: addition (+), subtraction (-), multiplication (*), division (/),
// modulo (%), exponentiation (**), and square root (sqrt).
function requireFiniteNumber(value, name) {
  if (!Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number.`);
  }
}

function requireFiniteResult(result) {
  if (!Number.isFinite(result)) {
    throw new RangeError('the result is not a finite number.');
  }
  return result;
}

function modulo(a, b) {
  requireFiniteNumber(a, 'a');
  requireFiniteNumber(b, 'b');
  if (b === 0) {
    throw new RangeError('cannot modulo by zero.');
  }
  return requireFiniteResult(a % b);
}

function power(base, exponent) {
  requireFiniteNumber(base, 'base');
  requireFiniteNumber(exponent, 'exponent');
  return requireFiniteResult(base ** exponent);
}

function squareRoot(n) {
  requireFiniteNumber(n, 'n');
  if (n < 0) {
    throw new RangeError('cannot take the square root of a negative number.');
  }
  return Math.sqrt(n);
}

function calculate(left, operator, right) {
  requireFiniteNumber(left, 'left operand');
  requireFiniteNumber(right, 'right operand');

  let result;

  switch (operator) {
    case '+':
      result = left + right;
      break;
    case '-':
      result = left - right;
      break;
    case '*':
      result = left * right;
      break;
    case '/':
      if (right === 0) {
        throw new RangeError('cannot divide by zero.');
      }
      result = left / right;
      break;
    case '%':
      return modulo(left, right);
    case '**':
      return power(left, right);
    default:
      throw new Error('unsupported operator. Use +, -, *, /, %, or **.');
  }

  return requireFiniteResult(result);
}

function main() {
  const args = process.argv.slice(2);

  if (args.length === 2 && args[0] === 'sqrt') {
    const [, numberInput] = args;
    if (!numberInput.trim()) {
      console.error('Error: n must be a finite number.');
      process.exitCode = 1;
      return;
    }

    try {
      console.log(squareRoot(Number(numberInput)));
    } catch (error) {
      console.error(`Error: ${error.message}`);
      process.exitCode = 1;
    }
    return;
  }

  if (args.length !== 3) {
    console.error('Usage: node src/calculator.js <number> <operator> <number>');
    console.error('       node src/calculator.js sqrt <number>');
    console.error('Operators: +, -, *, /, %, **');
    process.exitCode = 1;
    return;
  }

  const [leftInput, operator, rightInput] = args;
  if (!leftInput.trim() || !rightInput.trim()) {
    console.error('Error: both operands must be numbers.');
    process.exitCode = 1;
    return;
  }

  try {
    console.log(calculate(Number(leftInput), operator, Number(rightInput)));
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  }
}

module.exports = { calculate, modulo, power, squareRoot };

if (require.main === module) {
  main();
}
