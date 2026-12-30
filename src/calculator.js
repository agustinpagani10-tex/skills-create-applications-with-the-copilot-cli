#!/usr/bin/env node
'use strict';

// Supported operations: addition (+), subtraction (-), multiplication (*), and division (/).
function calculate(left, operator, right) {
  if (!Number.isFinite(left) || !Number.isFinite(right)) {
    throw new TypeError('both operands must be finite numbers.');
  }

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
    default:
      throw new Error('unsupported operator. Use +, -, *, or /.');
  }

  if (!Number.isFinite(result)) {
    throw new RangeError('the result is not a finite number.');
  }

  return result;
}

function main() {
  const args = process.argv.slice(2);

  if (args.length !== 3) {
    console.error('Usage: node src/calculator.js <number> <operator> <number>');
    console.error('Operators: +, -, *, /');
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

module.exports = { calculate };

if (require.main === module) {
  main();
}
