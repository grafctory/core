/*
 * Copyright © 2025-2026 Metreeca srl
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

/**
 * General-purpose array operations.
 *
 * **Normalising a Value to an Array**
 *
 * Coerce an optional, single or multi-valued input into an array for uniform iteration:
 *
 * ```typescript
 * import { some } from '@grafctory/core/arrays';
 *
 * some(undefined);           // []
 * some("x");                 // ["x"]
 * some(["x", "y"]);          // ["x", "y"]
 * some(new Set(["x", "y"])); // ["x", "y"]
 * ```
 *
 * **Retaining Unique Values**
 *
 * Keep the unique values of a collection, dropping later duplicates:
 *
 * ```typescript
 * import { unique } from '@grafctory/core/arrays';
 *
 * unique([1, 1, 2, 3, 3]);      // [1, 2, 3]
 * unique(new Set([1, 2]));      // [1, 2]
 * ```
 *
 * **Testing for Common Elements**
 *
 * Check if some element is common to all the given collections, without building their intersection:
 *
 * ```typescript
 * import { intersects } from '@grafctory/core/arrays';
 *
 * intersects([[1, 2, 3], [3, 4]]);      // true
 * intersects([[1, 2], [2, 3], [3, 4]]); // false
 * ```
 *
 * **Combining Collections**
 *
 * Narrow several collections to the elements they all share, merge them into their union, or subtract the later ones
 * from the first, always keeping a single copy of each distinct element in the result:
 *
 * ```typescript
 * import { difference, intersection, union } from '@grafctory/core/arrays';
 *
 * intersection([[1, 2, 3], [2, 3, 4]]); // [2, 3]
 * union([[1, 2], [2, 3]]);              // [1, 2, 3]
 * difference([[1, 2, 3], [2, 3, 4]]);   // [1]
 * ```
 *
 * **Expecting a Cardinality**
 *
 * Reduce an optional, single or multi-valued input to the number of values a call site expects. An input holding any
 * other number of values fails at the call site with a `TypeError`, before it reaches the code relying on that count:
 *
 * ```typescript
 * import { multiple, nonempty, optional, required } from '@grafctory/core/arrays';
 *
 * required(["x"]);      // "x"
 * required(["x", "y"]); // TypeError
 * optional(undefined);  // undefined
 * optional(["x", "y"]); // TypeError
 * nonempty(["x", "y"]); // ["x", "y"]
 * nonempty(undefined);  // TypeError
 * multiple("x");        // ["x"]
 * ```
 *
 * @module
 */

import { assert } from "../index.js";


/**
 * Zero, one, or many values of type `T`.
 *
 * Widens a parameter to every shape a caller may have at hand: nothing (`undefined`), a lone value, or any
 * {@link Many collection} of values, leaving {@link some} to normalise the argument into an array.
 *
 * `T` itself may not be an object iterable: a `Set`, `Map`, typed array, array, or generator passed as a value is
 * indistinguishable from a collection of values and is read as the latter. Strings are exempt and stay singular.
 *
 * @typeParam T The type of the contained values
 */
export type Some<T> =
	| undefined
	| T
	| Many<T>

/**
 * Zero or more values of type `T`.
 *
 * Widens a parameter to any iterable a caller may have at hand: an array, a `Set`, a `Map` view, a generator.
 *
 * @typeParam T The type of the contained values
 */
export type Many<T> =
	| readonly T[] // matches nested arrays by element type
	| { [Symbol.iterator](): { next(): IteratorResult<T> } }  // ;( named Iterable/Iterator break nested inference


////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

/**
 * Normalises a {@link Some} value into an array.
 *
 * Coerces an optional or single-or-many value into a uniform array, so callers accepting flexible input can iterate
 * over the result without first checking whether they received nothing, a single value or a collection.
 *
 * @typeParam T The type of the contained values
 *
 * @param values The value to normalise, either `undefined`, a single `T` or a collection of `T`; a collection is drawn
 *     from exactly once, so single-pass iterators such as generators are safe to pass
 *
 * @returns An array holding the given values: empty if `values` is `undefined`, a single-element array if `values` is a
 *     bare `T`, `values` itself if it is already an array, or its elements collected in iteration order otherwise
 */
export function some<T>(values: Some<T>): readonly T[] {

	return values === undefined ? []
		: Array.isArray(values) ? values
			: isMany(values) ? [...values]
				: [values as T]; // ;(cast) the residue of a union TS cannot narrow by excluding the collection arms


	function isMany(value: Some<T>): value is Many<T> {
		return value !== null
			&& typeof value === "object" // excludes strings, iterable but denoting a single value
			&& Symbol.iterator in value;
	}

}

/**
 * Retains the unique values of a collection.
 *
 * Keeps the first occurrence of each value, dropping later duplicates. Without a comparator, values are deduplicated by
 * identity the way a `Set` does (`SameValueZero`, so `NaN` collapses and `-0` equals `+0`) in a single pass; pass
 * `equal` to compare by a custom relation instead, at the cost of a scan over the earlier values for each value.
 *
 * @typeParam T The type of the contained values
 *
 * @param values The values to deduplicate; drawn from exactly once, so single-pass iterators are safe to pass
 * @param equal An optional equality function for comparing values; defaults to `Set` identity (`SameValueZero`)
 *
 * @returns A new array holding the first occurrence of each unique value from `values`, in their original order
 */
export function unique<T>(values: Iterable<T>, equal?: (x: T, y: T) => boolean): readonly T[] {

	if ( equal === undefined ) {

		return [...new Set(values)];

	} else {

		const array = [...values];

		return array.filter((value, index) =>
			array.findIndex(other => equal(value, other)) === index
		);

	}

}


////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

/**
 * Checks if some element is common to all the given collections.
 *
 * Gives the same answer as testing whether {@link intersection} returns a non-empty array. It stops at the first common
 * element, so it never builds the whole intersection. Given no collections, the result is false. Given a single
 * collection, the result is true whenever that collection holds at least one element.
 *
 * @typeParam T The element type of the collections
 *
 * @param values The collections to test; each is drawn from at most once, so single-pass iterators are safe to pass
 * @param equal An optional equality function for comparing elements; defaults to `Set` identity (`SameValueZero`)
 *
 * @returns True if at least one element is common to all of `values`; false otherwise
 *
 * @see {@link intersection} for the elements themselves
 */
export function intersects<T>(values: Iterable<Many<T>>, equal?: (x: T, y: T) => boolean): boolean {

	const [first, ...rest] = values;

	if ( first === undefined ) {

		return false;

	} else if ( equal === undefined ) {

		const others = rest.map(collection => new Set(collection));

		return [...first].some(value => others.every(other => other.has(value)));

	} else {

		const others = rest.map(collection => [...collection]);

		return [...first].some(value => others.every(other => other.some(item => equal(value, item))));

	}

}


/**
 * Reduces collections to their set intersection.
 *
 * Narrows several collections to the elements they all share, keeping a single copy of each. Without a comparator,
 * elements are compared by identity the way a `Set` does (`SameValueZero`). Given no collections, the result is empty.
 *
 * @typeParam T The element type of the collections
 *
 * @param values The collections to intersect; each is drawn from at most once, so single-pass iterators are safe
 * @param equal An optional equality function for comparing elements; defaults to `Set` identity (`SameValueZero`)
 *
 * @returns A new array of the elements common to all of `values`, in the order they appear in the first collection
 *
 * @see {@link union} for the dual, combining the elements of every collection
 */
export function intersection<T>(values: Iterable<Many<T>>, equal?: (x: T, y: T) => boolean): readonly T[] {

	const [first, ...rest] = values;

	if ( first === undefined ) {

		return [];

	} else if ( equal === undefined ) {

		return rest.reduce<readonly T[]>(
			(intersection, collection) => {

				if ( intersection.length === 0 ) { return intersection; } else {

					const values = new Set(collection);

					return intersection.filter(value => values.has(value));

				}

			},
			[...new Set(first)]
		);

	} else {

		return rest.reduce<readonly T[]>(
			(intersection, collection) => {

				if ( intersection.length === 0 ) { return intersection; } else {

					const values = [...collection];

					return intersection.filter(value => values.some(other => equal(value, other)));

				}

			},
			unique(first, equal)
		);

	}

}

/**
 * Combines collections into their set union.
 *
 * Merges several collections into a single list, keeping a single copy of each distinct element. Without a comparator,
 * elements are compared by identity the way a `Set` does (`SameValueZero`), in a single pass. A custom `equal` relation
 * instead checks each element against all the earlier ones, so its cost grows quickly with the size of the input.
 *
 * @typeParam T The element type of the collections
 *
 * @param values The collections to combine; each is drawn from exactly once, so single-pass iterators are safe to pass
 * @param equal An optional equality function for comparing elements; defaults to `Set` identity (`SameValueZero`)
 *
 * @returns A new array holding every distinct element drawn from `values`, in first-seen order
 *
 * @see {@link intersection} for the dual, keeping only the elements common to every collection
 */
export function union<T>(values: Iterable<Many<T>>, equal?: (x: T, y: T) => boolean): readonly T[] {

	return unique([...values].flatMap(collection => [...collection]), equal);

}

/**
 * Reduces collections to their set difference.
 *
 * Removes from the first collection every element found in any of the others, keeping a single copy of each remaining
 * element. Without a comparator, elements are compared by identity the way a `Set` does (`SameValueZero`). Given no
 * collections, the result is empty. Given a single collection, the result holds its distinct elements.
 *
 * @typeParam T The element type of the collections
 *
 * @param values The first collection, followed by the collections whose elements are removed from it; each is drawn
 *     from at most once, so single-pass iterators such as generators are safe to pass
 * @param equal An optional equality function for comparing elements; defaults to `Set` identity (`SameValueZero`)
 *
 * @returns A new array of the elements of the first collection missing from all the others, in their original order
 */
export function difference<T>(values: Iterable<Many<T>>, equal?: (x: T, y: T) => boolean): readonly T[] {

	const [first, ...rest] = values;

	if ( first === undefined ) {

		return [];

	} else if ( equal === undefined ) {

		return rest.reduce<readonly T[]>(
			(difference, collection) => {

				if ( difference.length === 0 ) { return difference; } else {

					const values = new Set(collection);

					return difference.filter(value => !values.has(value));

				}

			},
			[...new Set(first)]
		);

	} else {

		return rest.reduce<readonly T[]>(
			(difference, collection) => {

				if ( difference.length === 0 ) { return difference; } else {

					const values = [...collection];

					return difference.filter(value => !values.some(other => equal(value, other)));

				}

			},
			unique(first, equal)
		);

	}

}


////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

/**
 * Reduces a {@link Some} value to the single value it must hold.
 *
 * Converts a flexible input into a plain value where the call site expects exactly one, so the expectation is stated
 * once and broken inputs fail at the boundary rather than downstream.
 *
 * @typeParam T The type of the contained values
 *
 * @param values The value to reduce: `undefined`, a single `T`, or a collection of `T` drawn from exactly once, so
 *     single-pass iterators are safe to pass
 *
 * @returns The single value held by `values`
 *
 * @throws {@link !TypeError TypeError} When `values` holds no value or more than one
 */
export function required<T>(values: Some<T>): T {
	return assert(some(values), values => values.length === 1, "expected exactly one value")[0];
}

/**
 * Reduces a {@link Some} value to the single value it may hold.
 *
 * Converts a flexible input into a plain optional value where the call site accepts one value at most, so the
 * expectation is stated once and broken inputs fail at the boundary rather than downstream.
 *
 * @typeParam T The type of the contained values
 *
 * @param values The value to reduce: `undefined`, a single `T`, or a collection of `T` drawn from exactly once, so
 *     single-pass iterators are safe to pass
 *
 * @returns The single value held by `values`, or `undefined` if it holds none
 *
 * @throws {@link !TypeError TypeError} When `values` holds more than one value
 */
export function optional<T>(values: Some<T>): undefined | T {
	return assert(some(values), values => values.length <= 1, "expected at most one value").at(0);
}

/**
 * Reduces a {@link Some} value to the values it must hold.
 *
 * Converts a flexible input into a non-empty array where the call site expects at least one value, so the expectation
 * is stated once and broken inputs fail at the boundary rather than downstream. The result type guarantees a first
 * element, letting callers read it without a presence check.
 *
 * @typeParam T The type of the contained values
 *
 * @param values The value to reduce: `undefined`, a single `T`, or a collection of `T` drawn from exactly once, so
 *     single-pass iterators are safe to pass
 *
 * @returns An array holding the given values, guaranteed to hold at least one
 *
 * @throws {@link !TypeError TypeError} When `values` holds no value
 */
export function nonempty<T>(values: Some<T>): readonly [T, ...T[]] {
	return assert(some(values),
		(values): values is readonly [T, ...T[]] => values.length > 0,
		"expected at least one value"
	);
}

/**
 * Reduces a {@link Some} value to the values it holds.
 *
 * Converts a flexible input into an array where the call site places no constraint on the number of values,
 * stating an unbounded expectation in the same terms as {@link required} and {@link optional}.
 *
 * @typeParam T The type of the contained values
 *
 * @param values The value to reduce: `undefined`, a single `T`, or a collection of `T` drawn from exactly once, so
 *     single-pass iterators are safe to pass
 *
 * @returns An array holding the given values: empty if `values` is `undefined`, a single-element array if `values`
 *     is a bare `T`, `values` itself if it is already an array, or its elements collected in iteration order
 *     otherwise
 */
export function multiple<T>(values: Some<T>): readonly T[] {
	return some(values);
}
