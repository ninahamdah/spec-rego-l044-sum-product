// L044-sum-product: sum, product over an array or set of numbers. Its row is in DESIGN.md "Leaves".
//
// OPA v1.23.0's aggregates fold the elements one at a time through the same arithmetic as `+` and `*`
// (topdown/aggregates.go over arithmetic.go): sum starts at 0, product at 1, so an empty collection gives
// 0 and 1, integers stay exact at any size, and a float element moves the fold onto the 64-bit big.Float
// path exactly where the pairwise operation would. That arithmetic is L038-arith's, exported as add() and
// multiply(); this leaf only walks the collection in its own order (an array's order, a set's compare()
// order, as OPA iterates both) and refuses a non-number element or a non-collection operand in OPA's
// operand words.

import { num } from '../core/number.js';
import { operandElementError, operandTypeError } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { isArray, isNumber, isSet } from '../core/value.js';
import { add, multiply } from './arith.js';

function fold(name, identity, step) {
  return ([collection]) => {
    if (!isArray(collection) && !isSet(collection)) {
      throw operandTypeError(name, 1, collection, 'array', 'set');
    }
    let result = num(identity);
    for (const element of collection) {
      if (!isNumber(element)) throw operandElementError(name, 1, collection, element, 'number');
      result = step(result, element);
    }
    return result;
  };
}

defineBuiltin('sum', { fn: fold('sum', 0n, add) });
defineBuiltin('product', { fn: fold('product', 1n, multiply) });
