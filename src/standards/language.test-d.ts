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

import { describe, expectTypeOf, test } from "vitest";
import type { Localised } from "./language.js";
import { localised } from "./language.js";


describe("localised()", () => {

	const upper = localised(value => value.toUpperCase());

	test("should map one string per language to one string per language", () => {
		const map: Localised<string> = { en: "name" };
		expectTypeOf(upper(map)).toEqualTypeOf<Localised<string>>();
	});

	test("should map several strings per language to several strings per language", () => {
		const map: Localised<readonly string[]> = { en: ["one", "two"] };
		expectTypeOf(upper(map)).toEqualTypeOf<Localised<readonly string[]>>();
	});

});
