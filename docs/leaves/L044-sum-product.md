# L044-sum-product: sum, product

`sum(xs)` and `product(xs)` over an array or set of numbers, as OPA v1.23.0's aggregates: the elements
fold one at a time through the same arithmetic as `+` and `*`, starting from 0 for `sum` and 1 for
`product`, so an empty collection gives 0 and 1 respectively, integers stay exact at any size, and a
float element moves the fold onto the 64-bit big.Float path exactly where the pairwise operation would.
An array folds in its own order and a set in compare() order, as OPA iterates both. A non-collection
operand or a non-number element is an `eval_type_error` in OPA's operand words
(`sum: operand 1 must be one of {array, set} but got number`,
`sum: operand 1 must be array of numbers but got array containing string`); whether that stops the query
or only leaves the call undefined is the evaluator's strict-mode business, as for every builtin. The
arithmetic itself is L038-arith's exported `add()`/`multiply()`; this leaf only walks the collection.
