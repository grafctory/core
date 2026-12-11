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

import { describe, expect, it, vi } from "vitest";
import {
	difference,
	intersection,
	intersects,
	multiple,
	nonempty,
	optional,
	required,
	some,
	union,
	unique
} from "./arrays.js";
import { equals } from "./values.js";


/**
 * Yields the given values from a single-pass iterator.
 */
function* iterate<T>(...values: T[]): Generator<T> {
	yield* values;
}


describe("some()", () => {

	it("should return an empty array when the value is undefined", async () => {
		expect(some(undefined)).toEqual([]);
	});

	it("should wrap a single value in an array", async () => {
		expect(some(42)).toEqual([42]);
	});

	it("should return the array unchanged for an array value", async () => {
		expect(some([1, 2, 3])).toEqual([1, 2, 3]);
	});

	it("should return an empty array for an empty array value", async () => {
		expect(some([])).toEqual([]);
	});

	it("should wrap a string in an array", async () => {

		expect(some("")).toEqual([""]);
		expect(some("xy")).toEqual(["xy"]);

	});

	describe("iterable sources", () => {

		it("should collect the elements of a set", async () => {

			expect(some(new Set([1, 2]))).toEqual([1, 2]);

		});

		it("should collect the elements of a map value iterator", async () => {

			expect(some(new Map([["x", 1], ["y", 2]]).values())).toEqual([1, 2]);

		});

		it("should collect the elements of a single-pass iterator", async () => {

			expect(some(iterate(1, 2, 3))).toEqual([1, 2, 3]);

		});

		it("should collect the elements of a typed array", async () => {

			expect(some(new Uint8Array([1, 2]))).toEqual([1, 2]);

		});

		it("should return the array unchanged rather than a copy", async () => {

			const values = [1, 2, 3];

			expect(some(values)).toBe(values);

		});

		it("should return a new array for a non-array collection", async () => {

			expect(some(new Set([1, 2]))).not.toBeInstanceOf(Set);

		});

	});

});

describe("unique()", () => {

	it("should return an empty array as-is", async () => {

		expect(unique([])).toEqual([]);

	});

	it("should return a new array", async () => {

		const values = [1, 2, 3];

		expect(unique(values)).not.toBe(values);

	});

	it("should keep unique primitives unchanged", async () => {

		expect(unique([1, 2, 3])).toEqual([1, 2, 3]);
		expect(unique(["x", "y", "z"])).toEqual(["x", "y", "z"]);

	});

	it("should remove duplicate primitives keeping the first occurrence", async () => {

		expect(unique([1, 1, 2, 3, 3, 3])).toEqual([1, 2, 3]);
		expect(unique([3, 1, 2, 1, 3])).toEqual([3, 1, 2]);
		expect(unique(["a", "b", "a", "c", "b"])).toEqual(["a", "b", "c"]);

	});

	describe("default equality", () => {

		it("should deduplicate by Set identity", async () => {

			expect(unique([NaN, NaN])).toEqual([NaN]);
			expect(unique([-0, +0])).toEqual([0]);

		});

		it("should compare objects by reference", async () => {

			const uno = { x: 1 };
			const due = { x: 1 };

			expect(unique([uno, due])).toEqual([uno, due]);
			expect(unique([uno, uno, due])).toEqual([uno, due]);

		});

	});

	describe("custom equality", () => {

		it("should deduplicate using a custom equality function", async () => {

			const looseEqual = (x: unknown, y: unknown) => x == y;

			expect(unique([1, "1", 2], looseEqual)).toEqual([1, 2]);

		});

		it("should deduplicate objects by structural equality", async () => {

			const uno = { x: 1 };
			const due = { x: 1 };
			const tre = { x: 2 };

			expect(unique([uno, due, tre], (x, y) => equals(x, y))).toEqual([uno, tre]);

		});

		it("should deduplicate strings case-insensitively", async () => {

			const caseInsensitive = (x: string, y: string) => x.toLowerCase() === y.toLowerCase();

			expect(unique(["Hello", "hello", "HELLO", "world"], caseInsensitive)).toEqual(["Hello", "world"]);

		});

	});

	describe("iterable sources", () => {

		it("should accept a set", async () => {

			expect(unique(new Set([1, 2, 3]))).toEqual([1, 2, 3]);

		});

		it("should accept a map value iterator", async () => {

			expect(unique(new Map([["x", 1], ["y", 1], ["z", 2]]).values())).toEqual([1, 2]);

		});

		it("should accept a single-pass iterator", async () => {

			expect(unique(iterate(1, 1, 2, 3, 3))).toEqual([1, 2, 3]);

		});

		it("should accept a single-pass iterator under custom equality", async () => {

			const caseInsensitive = (x: string, y: string) => x.toLowerCase() === y.toLowerCase();

			expect(unique(iterate("Hello", "hello", "world"), caseInsensitive)).toEqual(["Hello", "world"]);

		});

	});

});


describe("intersects()", () => {

	it("should return true when the arrays share an element", async () => {

		expect(intersects([[1, 2, 3], [3, 4]])).toBe(true);

	});

	it("should return false when the arrays share nothing", async () => {

		expect(intersects([[1, 2], [3, 4]])).toBe(false);

	});

	it("should return true only for an element common to all arrays", async () => {

		expect(intersects([[1, 2, 3], [2, 3, 4], [3, 4, 5]])).toBe(true);
		expect(intersects([[1, 2], [2, 3], [3, 1]])).toBe(false);

	});

	it("should return false when any array is empty", async () => {

		expect(intersects([[1, 2], [], [1, 2]])).toBe(false);

	});

	it("should return true for a single non-empty array", async () => {

		expect(intersects([[1]])).toBe(true);

	});

	it("should return false for a single empty array", async () => {

		expect(intersects([[]])).toBe(false);

	});

	it("should return false when given no arrays", async () => {

		expect(intersects([])).toBe(false);

	});

	it("should agree with a non-empty intersection", async () => {

		const families: readonly (readonly (readonly number[])[])[] = [
			[],
			[[]],
			[[1, 1]],
			[[1, 2], [2, 1]],
			[[1, 2], [3, 4]],
			[[1, 2, 3], [2, 3, 4], [3, 4, 5]],
			[[1, 2], [2, 3], [3, 1]]
		];

		expect(families.map(family => intersects(family)))
			.toEqual(families.map(family => intersection(family).length > 0));

	});

	describe("identity comparison", () => {

		it("should match NaN with NaN", async () => {

			expect(intersects([[NaN], [NaN]])).toBe(true);

		});

		it("should match zero with negative zero", async () => {

			expect(intersects([[0], [-0]])).toBe(true);

		});

		it("should compare objects by reference", async () => {

			const uno = { x: 1 };
			const due = { x: 1 };

			expect(intersects([[uno], [uno]])).toBe(true);
			expect(intersects([[uno], [due]])).toBe(false);

		});

	});

	describe("custom equality", () => {

		it("should match elements equal under the comparator", async () => {

			expect(intersects([[{ id: 1 }, { id: 2 }], [{ id: 2 }, { id: 3 }]], (x, y) => x.id === y.id)).toBe(true);
			expect(intersects([[{ id: 1 }], [{ id: 3 }]], (x, y) => x.id === y.id)).toBe(false);

		});

		it("should return true only for an element matched in all arrays", async () => {

			const byId = (x: { id: number }, y: { id: number }) => x.id === y.id;

			expect(intersects([[{ id: 1 }, { id: 2 }], [{ id: 2 }], [{ id: 2 }, { id: 3 }]], byId)).toBe(true);
			expect(intersects([[{ id: 1 }, { id: 2 }], [{ id: 2 }], [{ id: 1 }]], byId)).toBe(false);

		});

		it("should stop at the first common element", async () => {

			const equal = vi.fn((x: number, y: number) => x === y);

			expect(intersects([[1, 2, 3], [1, 2, 3]], equal)).toBe(true);
			expect(equal).toHaveBeenCalledTimes(1);

		});

	});

	describe("iterable sources", () => {

		it("should accept sets as sources", async () => {

			expect(intersects([new Set([1, 2]), new Set([2, 3])])).toBe(true);

		});

		it("should accept an iterable of sources", async () => {

			expect(intersects(new Set([[1, 2], [2, 3]]))).toBe(true);

		});

		it("should accept single-pass iterators at both levels", async () => {

			expect(intersects(iterate(iterate(1, 2), iterate(2, 3)))).toBe(true);
			expect(intersects(iterate(iterate(1, 2), iterate(3, 4)))).toBe(false);

		});

		it("should accept single-pass iterators under custom equality", async () => {

			expect(intersects(iterate(iterate({ id: 1 }), iterate({ id: 1 })), (x, y) => x.id === y.id)).toBe(true);

		});

	});

});

describe("intersection()", () => {

	it("should keep the elements common to all arrays", async () => {

		expect(intersection([[1, 2, 3], [2, 3, 4]])).toEqual([2, 3]);
		expect(intersection([[1, 2, 3], [2, 3, 4], [3, 4, 5]])).toEqual([3]);

	});

	it("should preserve the first-seen order of the first array", async () => {

		expect(intersection([[3, 1, 2], [2, 1, 3]])).toEqual([3, 1, 2]);

	});

	it("should drop duplicates", async () => {

		expect(intersection([[1, 1, 2, 2], [1, 2]])).toEqual([1, 2]);

	});

	it("should return an empty array when the arrays share nothing", async () => {

		expect(intersection([[1, 2], [3, 4]])).toEqual([]);

	});

	it("should return an empty array when any array is empty", async () => {

		expect(intersection([[1, 2], []])).toEqual([]);

	});

	it("should return the distinct elements of a single array", async () => {

		expect(intersection([[1, 1, 2]])).toEqual([1, 2]);

	});

	it("should return an empty array when given no arrays", async () => {

		expect(intersection([])).toEqual([]);

	});

	it("should return a new array", async () => {

		const values = [1, 2, 3];

		expect(intersection([values])).not.toBe(values);

	});

	describe("identity comparison", () => {

		it("should treat NaN as a single element", async () => {

			expect(intersection([[NaN], [NaN]])).toEqual([NaN]);

		});

		it("should compare objects by reference", async () => {

			const uno = { x: 1 };
			const due = { x: 1 };

			expect(intersection([[uno], [uno]])).toEqual([uno]);
			expect(intersection([[uno], [due]])).toEqual([]);

		});

	});

	describe("custom equality", () => {

		it("should intersect elements equal under the comparator", async () => {

			const a1 = { id: 1 };
			const a2 = { id: 2 };
			const b1 = { id: 1 };
			const b3 = { id: 3 };

			expect(intersection([[a1, a2], [b1, b3]], (x, y) => x.id === y.id)).toEqual([a1]);

		});

	});

	describe("iterable sources", () => {

		it("should accept sets as sources", async () => {

			expect(intersection([new Set([1, 2, 3]), new Set([2, 3, 4])])).toEqual([2, 3]);

		});

		it("should accept an iterable of sources", async () => {

			expect(intersection(new Set([[1, 2, 3], [2, 3, 4]]))).toEqual([2, 3]);

		});

		it("should accept single-pass iterators at both levels", async () => {

			expect(intersection(iterate(iterate(1, 2, 3), iterate(2, 3, 4)))).toEqual([2, 3]);

		});

		it("should accept single-pass iterators under custom equality", async () => {

			const uno = { id: 1 };
			const due = { id: 2 };
			const dup1 = { id: 1 };
			const dup2 = { id: 2 };

			expect(intersection(iterate(iterate(uno, due), iterate(dup2, dup1)), (x, y) => x.id === y.id))
				.toEqual([uno, due]);

		});

	});

});

describe("union()", () => {

	it("should combine arrays keeping each distinct element", async () => {

		expect(union([[1, 2], [2, 3], [3, 4]])).toEqual([1, 2, 3, 4]);

	});

	it("should preserve first-seen order across arrays", async () => {

		expect(union([[3, 1], [2, 1], [4, 3]])).toEqual([3, 1, 2, 4]);

	});

	it("should drop duplicates within and across arrays", async () => {

		expect(union([[1, 1, 2], [2, 2, 3]])).toEqual([1, 2, 3]);

	});

	it("should return the distinct elements of a single array", async () => {

		expect(union([[1, 1, 2, 3, 3]])).toEqual([1, 2, 3]);

	});

	it("should ignore empty arrays", async () => {

		expect(union([[], [1, 2], []])).toEqual([1, 2]);

	});

	it("should return an empty array when given no arrays", async () => {

		expect(union([])).toEqual([]);

	});

	it("should return a new array", async () => {

		const values = [1, 2, 3];

		expect(union([values])).not.toBe(values);

	});

	describe("identity comparison", () => {

		it("should treat NaN as a single element", async () => {

			expect(union([[NaN], [NaN]])).toEqual([NaN]);

		});

		it("should compare objects by reference", async () => {

			const uno = { x: 1 };
			const due = { x: 1 };

			expect(union([[uno], [uno]])).toEqual([uno]);
			expect(union([[uno], [due]])).toEqual([uno, due]);

		});

	});

	describe("custom equality", () => {

		it("should merge elements equal under the comparator", async () => {

			const uno = { id: 1 };
			const dup = { id: 1 };
			const due = { id: 2 };

			expect(union([[uno], [dup, due]], (x, y) => x.id === y.id)).toEqual([uno, due]);

		});

	});

	describe("iterable sources", () => {

		it("should accept sets as sources", async () => {

			expect(union([new Set([1, 2]), new Set([2, 3])])).toEqual([1, 2, 3]);

		});

		it("should accept an iterable of sources", async () => {

			expect(union(new Set([[1, 2], [2, 3]]))).toEqual([1, 2, 3]);

		});

		it("should accept single-pass iterators at both levels", async () => {

			expect(union(iterate(iterate(1, 2), iterate(2, 3)))).toEqual([1, 2, 3]);

		});

		it("should accept single-pass iterators under custom equality", async () => {

			const uno = { id: 1 };
			const dup = { id: 1 };
			const due = { id: 2 };

			expect(union(iterate(iterate(uno), iterate(dup, due)), (x, y) => x.id === y.id)).toEqual([uno, due]);

		});

	});

});

describe("difference()", () => {

	it("should remove the elements of the other arrays from the first", async () => {

		expect(difference([[1, 2, 3], [2]])).toEqual([1, 3]);
		expect(difference([[1, 2, 3], [2], [3]])).toEqual([1]);

	});

	it("should subtract the union of the other arrays", async () => {

		expect(difference([[1, 2, 3], [2, 4], [3, 5]])).toEqual([1]);

	});

	it("should preserve the first-seen order of the first array", async () => {

		expect(difference([[3, 1, 2], [1]])).toEqual([3, 2]);

	});

	it("should drop duplicates", async () => {

		expect(difference([[1, 1, 2, 2], [2]])).toEqual([1]);

	});

	it("should return an empty array when the other arrays cover the first", async () => {

		expect(difference([[1, 2], [1, 2, 3]])).toEqual([]);

	});

	it("should ignore empty arrays", async () => {

		expect(difference([[1, 2], []])).toEqual([1, 2]);

	});

	it("should return the distinct elements of a single array", async () => {

		expect(difference([[1, 1, 2]])).toEqual([1, 2]);

	});

	it("should return an empty array when given no arrays", async () => {

		expect(difference([])).toEqual([]);

	});

	it("should return a new array", async () => {

		const values = [1, 2, 3];

		expect(difference([values])).not.toBe(values);

	});

	describe("identity comparison", () => {

		it("should treat NaN as a single element", async () => {

			expect(difference([[NaN, 1], [NaN]])).toEqual([1]);

		});

		it("should compare objects by reference", async () => {

			const uno = { x: 1 };
			const due = { x: 1 };

			expect(difference([[uno], [uno]])).toEqual([]);
			expect(difference([[uno], [due]])).toEqual([uno]);

		});

	});

	describe("custom equality", () => {

		it("should remove elements equal under the comparator", async () => {

			const a1 = { id: 1 };
			const a2 = { id: 2 };
			const b1 = { id: 1 };
			const b3 = { id: 3 };

			expect(difference([[a1, a2], [b1, b3]], (x, y) => x.id === y.id)).toEqual([a2]);

		});

	});

	describe("iterable sources", () => {

		it("should accept sets as sources", async () => {

			expect(difference([new Set([1, 2, 3]), new Set([2])])).toEqual([1, 3]);

		});

		it("should accept an iterable of sources", async () => {

			expect(difference(new Set([[1, 2, 3], [2]]))).toEqual([1, 3]);

		});

		it("should accept single-pass iterators at both levels", async () => {

			expect(difference(iterate(iterate(1, 2, 3), iterate(2)))).toEqual([1, 3]);

		});

		it("should accept single-pass iterators under custom equality", async () => {

			const uno = { id: 1 };
			const due = { id: 2 };
			const dup1 = { id: 1 };

			expect(difference(iterate(iterate(uno, due), iterate(dup1)), (x, y) => x.id === y.id)).toEqual([due]);

		});

	});

});


describe("required()", () => {

	it("should return the single value of a one-element collection", async () => {

		expect(required([42])).toBe(42);

	});

	it("should return a bare value as-is", async () => {

		expect(required(42)).toBe(42);
		expect(required("xy")).toBe("xy");

	});

	it("should reject an undefined value", async () => {

		expect(() => required(undefined)).toThrow(TypeError);

	});

	it("should reject an empty collection", async () => {

		expect(() => required([])).toThrow(TypeError);

	});

	it("should reject a collection holding more than one value", async () => {

		expect(() => required([1, 2])).toThrow(TypeError);

	});

	describe("iterable sources", () => {

		it("should accept a set", async () => {

			expect(required(new Set([42]))).toBe(42);

		});

		it("should accept a single-pass iterator", async () => {

			expect(required(iterate(42))).toBe(42);
			expect(() => required(iterate(1, 2))).toThrow(TypeError);

		});

	});

});

describe("optional()", () => {

	it("should return the single value of a one-element collection", async () => {

		expect(optional([42])).toBe(42);

	});

	it("should return a bare value as-is", async () => {

		expect(optional(42)).toBe(42);
		expect(optional("xy")).toBe("xy");

	});

	it("should return undefined for an undefined value", async () => {

		expect(optional(undefined)).toBeUndefined();

	});

	it("should return undefined for an empty collection", async () => {

		expect(optional([])).toBeUndefined();

	});

	it("should reject a collection holding more than one value", async () => {

		expect(() => optional([1, 2])).toThrow(TypeError);

	});

	describe("iterable sources", () => {

		it("should accept a set", async () => {

			expect(optional(new Set([42]))).toBe(42);

		});

		it("should accept a single-pass iterator", async () => {

			expect(optional(iterate(42))).toBe(42);
			expect(() => optional(iterate(1, 2))).toThrow(TypeError);

		});

	});

});

describe("nonempty()", () => {

	it("should return the values of a collection", async () => {

		expect(nonempty([42])).toEqual([42]);
		expect(nonempty([1, 2, 3])).toEqual([1, 2, 3]);

	});

	it("should wrap a bare value in an array", async () => {

		expect(nonempty(42)).toEqual([42]);
		expect(nonempty("xy")).toEqual(["xy"]);

	});

	it("should return the array unchanged rather than a copy", async () => {

		const values = [1, 2, 3];

		expect(nonempty(values)).toBe(values);

	});

	it("should reject an undefined value", async () => {

		expect(() => nonempty(undefined)).toThrow(TypeError);

	});

	it("should reject an empty collection", async () => {

		expect(() => nonempty([])).toThrow(TypeError);

	});

	describe("iterable sources", () => {

		it("should collect the elements of a set", async () => {

			expect(nonempty(new Set([1, 2]))).toEqual([1, 2]);

		});

		it("should collect the elements of a single-pass iterator", async () => {

			expect(nonempty(iterate(1, 2, 3))).toEqual([1, 2, 3]);
			expect(() => nonempty(iterate())).toThrow(TypeError);

		});

	});

});

describe("multiple()", () => {

	it("should return an empty array for an undefined value", async () => {

		expect(multiple(undefined)).toEqual([]);

	});

	it("should wrap a bare value in an array", async () => {

		expect(multiple(42)).toEqual([42]);
		expect(multiple("xy")).toEqual(["xy"]);

	});

	it("should return the array unchanged rather than a copy", async () => {

		const values = [1, 2, 3];

		expect(multiple(values)).toBe(values);

	});

	describe("iterable sources", () => {

		it("should collect the elements of a set", async () => {

			expect(multiple(new Set([1, 2]))).toEqual([1, 2]);

		});

		it("should collect the elements of a single-pass iterator", async () => {

			expect(multiple(iterate(1, 2, 3))).toEqual([1, 2, 3]);

		});

	});

});
