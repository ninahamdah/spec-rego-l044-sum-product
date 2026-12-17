// L044-sum-product: sum, product (DESIGN.md "Leaves"). Expected outcomes are OPA v1.23.0's.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rego } from '../src/index.js';

const bound = (query, input) => JSON.parse(rego({ query, input })).map((row) => row.bindings?.x);

test('sum and product over arrays and sets', () => {
  assert.deepEqual(bound('x := sum([1, 2, 3, 4])'), [10]);
  assert.deepEqual(bound('x := sum({1, 2, 3, 4})'), [10]);
  assert.deepEqual(bound('x := product([1, 2, 3, 4])'), [24]);
  assert.deepEqual(bound('x := product({1, 2, 3, 4})'), [24]);
  assert.deepEqual(bound('x := sum([5])'), [5]);
  assert.deepEqual(bound('x := product([-2, 3])'), [-6]);
});

test('empty collections give the identities', () => {
  assert.deepEqual(bound('x := sum([])'), [0]);
  assert.deepEqual(bound('x := sum(set())'), [0]);
  assert.deepEqual(bound('x := product([])'), [1]);
  assert.deepEqual(bound('x := product(set())'), [1]);
});

test('integers stay exact at any size (aggregates/bug 2469)', () => {
  assert.deepEqual(bound('x := sum([49649733057, 1])'), [49649733058]);
  assert.deepEqual(bound('x := product([100000000000000000000, 3])'), [300000000000000000000]);
  assert.deepEqual(bound('x := sum([1e3, 2.0])'), [1002]);
});

test('float elements fold through the same arithmetic as + and *', () => {
  assert.deepEqual(bound('x := sum([0.1, 0.2])'), [0.3]);
  assert.deepEqual(bound('x := product([2, 0.5, 3])'), [3]);
  assert.deepEqual(bound('x := sum([1.5, -1.5])'), [0]);
});

test('a wrong operand or element is an eval_type_error in OPA words', () => {
  const strict = (query, input) => () => rego({ query, input, strict: true });
  assert.throws(strict('x := sum(input.xs)', '{"xs":42}'), {
    code: 'eval_type_error',
    message: 'sum: operand 1 must be one of {array, set} but got number',
  });
  assert.throws(strict('x := product(input.xs)', '{"xs":{"a":1}}'), {
    code: 'eval_type_error',
    message: 'product: operand 1 must be one of {array, set} but got object',
  });
  assert.throws(strict('x := sum(input.xs)', '{"xs":[1,"a"]}'), {
    code: 'eval_type_error',
    message: 'sum: operand 1 must be array of numbers but got array containing string',
  });
  assert.throws(strict('x := product(input.xs)', '{"xs":[true]}'), {
    code: 'eval_type_error',
    message: 'product: operand 1 must be array of numbers but got array containing boolean',
  });
});

test('without strict mode a bad element leaves the call undefined', () => {
  assert.deepEqual(bound('x := sum(input.xs)', '{"xs":[1,"a"]}'), []);
  assert.deepEqual(bound('x := sum(input.xs)', '{"xs":42}'), []);
});
