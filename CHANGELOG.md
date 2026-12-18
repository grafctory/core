# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres
to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> [!NOTE]
> Published as `@grafctory/core` from version 0.14.2; earlier versions were published as `@metreeca/core`.

## [Unreleased](https://github.com/grafctory/core/compare/v0.16.0...HEAD)

### Changed

- Every package declares npm 11.5.1 or later in `engines`, next to Node.js 22.22.0, matching the npm release the
  packages are built and published with

## [0.16.0](https://github.com/grafctory/core/compare/v0.15.0...v0.16.0) - 2026-12-17

### Added

- `intersects()` in `@grafctory/core/arrays` checks if some element is common to all the given collections. It stops at
  the first such element, so callers no longer build a whole intersection only to test it for emptiness.

## [0.15.0](https://github.com/grafctory/core/compare/v0.14.3...v0.15.0) - 2026-12-04

### Added

- `@grafctory/core/language` handles localised text. `Localised` types language maps holding one label or several per
  language. `localised()` applies a string transformation to every text of such a map and drops the texts it empties.

## [0.14.3](https://github.com/grafctory/core/compare/v0.14.2...v0.14.3) - 2026-11-26

### Changed

- README introduces the package as part of the Grafctory framework, and bug reports by email go to `info@grafctory.dev`

## [0.14.2](https://github.com/grafctory/core/compare/v0.14.1...v0.14.2) - 2026-11-24

### Changed

- Maintenance release with no change to the published API or behaviour

## [0.14.1](https://github.com/grafctory/core/compare/v0.14.0...v0.14.1) - 2026-11-21

### Fixed

- Root-relative references keep their path on every engine: `isIRI`, `getIRIParent` and the other functions taking
  them no longer return `/X:/a/` for `/a/` in Chromium on Windows, where request URLs built on them failed with 404s
  (`@metreeca/core/resource`)
- `internalize`, `relativize` and `getIRIParent` guard root-relative paths opening with an empty segment as `/.//a`,
  so the result can no longer be read as a network-path reference naming an authority (`@metreeca/core/resource`)

## [0.14.0](https://github.com/grafctory/core/compare/v0.13.0...v0.14.0) - 2026-11-17

### Added

- `safe` function executing a task and returning `undefined` if it throws, so failures the caller is prepared to ignore
  are handled inside an expression and compose with `opt`, exported from `@metreeca/core`
- `getIRILabel` function deriving a readable fallback label from the fragment or last path segment of an IRI, skipping
  primary topic markers and splitting camel, kebab and snake case into capitalised words (`@metreeca/core/resource`)
- `browsable` IRI variant admitting only `http:` and `https:` links naming a host as written, telling links a browser
  can open apart from relative paths and from `mailto:` or `javascript:` links (`@metreeca/core/resource`)
- `getIRIHost` function extracting the host of an IRI without port or user info, for compact labels of web addresses
  where the full IRI is too long to show, as in outbound link text (`@metreeca/core/resource`)
- `summary` and `details` functions splitting markdown content into the gist taken from its leading paragraph, for
  listings and cards, and the paragraphs following it, for full views, skipping front matter (`@metreeca/core/strings`)
- `identifyTag` function resolving a language name written in any language to its tag, so that `German`, `tedesco`
  and `Deutsch` all identify `de`, for sources naming languages in words (`@metreeca/core/language`)
- `inferTag` function inferring the language of a web page from the query parameters, path segments or file name of
  its address, telling apart the localised versions of a page (`@metreeca/core/language`)

### Changed

- `dedent`, `text` and `markdown` template tags compute the shared margin from the literal sections alone and insert
  interpolated values verbatim, so a multi-line value no longer suppresses the dedent (`@metreeca/core/strings`)

### Fixed

- `hierarchical` IRI variant checking the value as written, so `isIRI` rejects `http:path`, `http:/path` and
  `http:///path` rather than accepting the `http://path/` the URL API repairs them into (`@metreeca/core/resource`)

## [0.13.0](https://github.com/grafctory/core/compare/v0.12.1...v0.13.0) - 2026-10-17

### Added

- `memo` function for deferring keyed values to first use, computing each one at most once per key, exported from
  `@metreeca/core`
- `locale` comparator factory ordering strings by the collation rules of a locale, honouring `Intl.Collator` options
  such as case sensitivity or numeric ordering, and placing nullish values first (`@metreeca/core/order`)
- `Comparator` type naming the comparison functions that factories and combinators accept and return, so custom
  comparators can be declared and passed around with an explicit contract (`@metreeca/core/order`)
- `Lexicon` prefix maps with `compact` and `expand` converting between IRIs and the prefixed names used in SPARQL and
  Turtle text, plus the `CURIE` type and `isCURIE` guard, created with `createLexicon` (`@metreeca/core/resource`)

### Changed

- `nullish` and `defined` combinators renamed to `absent` and `present`, after the values each places first, and no
  longer treating `null` and `undefined` as equal: both keep undefined values at the outer end (`@metreeca/core/order`)
- `app` namespace renamed to `base` and moved to the `base:/` origin, so the module loads in hosts that register an
  `app` scheme of their own and reject `app:` IRIs, such as Electron shells (`@metreeca/core/resource`)

## [0.12.1](https://github.com/grafctory/core/compare/v0.12.0...v0.12.1) - 2026-10-14

### Changed

- Published exports declare the `@metreeca/source` condition, resolving each entry point to its TypeScript source in
  checkouts linked for local development, while registry consumers keep resolving to the compiled `dist` modules

## [0.12.0](https://github.com/grafctory/core/compare/v0.11.0...v0.12.0) - 2026-10-01

### Added

- `getIRIParent` extracting the identifier of the collection enclosing a reference, keeping its hierarchical, internal
  or relative variant, and returning `undefined` for root paths, opaque identifiers and references with no path
  (`@metreeca/core/resource`)

### Changed

- `createRelay` returns handler and fallback results as-is, no longer deep-freezing structured values; the relay itself
  is now frozen (`@metreeca/core/relay`); callers relying on frozen results wrap them explicitly, as in
  `immutable(relay(handlers))`

### Removed

- Relay handler delegation: handlers no longer receive a `delegate` function invoking the fallback, and `Handler` and
  `Handlers` drop their delegate type parameter (`@metreeca/core/relay`); factor the shared logic into a function
  called directly, as in `value: v => v ? v : common()`, and drop the third type argument from `Handler<V, R, D>` and
  `Handlers<O, R, D>`

## [0.11.0](https://github.com/grafctory/core/compare/v0.10.0...v0.11.0) - 2026-09-24

### Added

- `Issue` type naming the atomic violations a `Trace` is built from, as self-contained human-readable text opening by
  convention with the constraint facet incurring the violation, exported from `@metreeca/core/trace`
- `nonempty` reducing a `Some` value to the values it must hold, typed as a non-empty tuple so that a caller reads the
  first element without a presence check, and throwing a `TypeError` where the input holds none
  (`@metreeca/core/arrays`)
- `DeepReadonly<T>` and `DeepPartial<T>` types stating at the type level what the deep operations enforce at run time,
  the first refusing a write at any nesting depth, the second making every slot optional at any depth while holding a
  stated slot to its declared type (`@metreeca/core/values`)
- `Atomic` type naming the values the deep operations take whole rather than descending into them, that is a
  `Primitive`, a function and the built-in objects a value graph commonly holds (`@metreeca/core/values`)
- `URLLike` type naming a URL supplied either as a parsed `URL` instance or as a string, together with the matching
  `isURLLike` guard, which admits any string whether or not it parses as a URL, leaving parsing and resolution against
  a base to the consumer (`@metreeca/core`)

### Changed

- `@metreeca/core/structures` module renamed to `@metreeca/core/values`; the `equals`, `immutable` and `seal`
  operations and the `DeepReadonly`, `DeepPartial` and `Atomic` types are unchanged
- Source layout reorganised: `values/` → `types/`, `runtime/` → `services/`, `functional/` → `patterns/`, `standard/` →
  `standards/`; import specifiers are unchanged
- `State` is now the generic constraint `State<T>` checked against the state type handed to `createState`: state types
  are declared as plain interfaces or object types and no longer extend `State`, while a transition returning anything
  other than the state itself, as well as a non-object type, is refused by the compiler (`@metreeca/core/state`)
- `Version<T>` is now read-only at any depth, matching the frozen snapshot `capture()` hands out, so a write to a
  captured version is refused by the compiler rather than throwing at run time (`@metreeca/core/state`)
- `isIRI` now rejects network-path references (`//host/path`), which name an authority no variant admits, and the
  operations built on it (`isNestedIRI`, `getIRIBase`, `resolve`, `internalize`, `relativize`) reject or throw
  accordingly (`@metreeca/core/resource`)

### Fixed

- `isNestedIRI`, `internalize` and `relativize` now match identifiers on scheme and authority, in place of the WHATWG
  origin, which every scheme outside the special set serialises as the opaque string `"null"`: identifiers differing
  only by authority, as under `app:` and `file:`, are no longer taken for the same origin, and a base carrying an
  authority yields path-relative rather than root-relative references (`@metreeca/core/resource`)
- `relativize` now produces references resolving back to the given identifier under any conforming parser, prefixing a
  first segment carrying a colon with a `./` dot segment and falling back to the absolute reference where a relative
  one would open with an empty segment reading as an authority (`@metreeca/core/resource`)

## [0.10.0](https://github.com/grafctory/core/compare/v0.9.22...v0.10.0) - 2026-09-09

### Added

- `Optional<T>` type extending a type with the empty value `undefined` alone, leaving `null` out, exported from
  `@metreeca/core`
- `Awaitables<T>` type accepting a series of values supplied either synchronously or asynchronously, for uniform
  consumption with `for await`, exported from `@metreeca/core/async`
- `map` function for binding a value to a mapper of its own, always calling it and reporting its result unchanged,
  exported from `@metreeca/core`
- `opt` function for binding an optional value to a mapper of its own, short-circuiting an undefined value to
  `undefined` without calling the mapper, or to a fallback supplied either outright or deferred until the value turns
  out to be missing, exported from `@metreeca/core`
- `isPromiseLike` guard recognising any thenable value, whatever the promise implementation that produced it, exported
  from `@metreeca/core`
- `isNullable` guard validating a `Nullable` value, accepting absence under either the `undefined` or the `null` marker
  without consulting the given guard, as the counterpart of `isOptional`, exported from `@metreeca/core`
- `unescape` function reading string literal content back from its escapes, taking the JSON forms or a syntax of the
  caller's choosing and recovering rather than rejecting sequences the syntax doesn't account for, exported from
  `@metreeca/core/strings`
- `Many<T>` type accepting a collection of values whatever its shape, from an array to a `Set`, a `Map` view or a
  generator, exported from `@metreeca/core/arrays`
- `required`, `optional` and `multiple` functions for reducing an optional, single or multi-valued input to exactly one
  value, at most one value or an array of values, throwing a `TypeError` when the input doesn't match the expected
  cardinality, exported from `@metreeca/core/arrays`
- `difference` function for reducing collections to their set difference, keeping the elements of the first collection
  absent from every other one, deduplicating by `Set` identity by default or by an optional custom equality, exported
  from `@metreeca/core/arrays`
- `nameTag` function for naming the language a tag identifies, given in English or in a language of the caller's
  choosing, falling back on the tag as it stands when no name is available, exported from `@metreeca/core/language`
- `TagPattern` and `TagRangePattern` regular expressions matching the BCP 47 language tag and the RFC 4647 basic
  language range grammars whatever the case of their subtags, carrying no flags, so that their source may be reused as
  it stands where flags aren't available, for wherever a pattern is called for rather than a guard, exported from
  `@metreeca/core/language`
- `IdentifierPattern` regular expression matching the ECMAScript identifier name grammar, for wherever a pattern is
  called for rather than a guard, exported from `@metreeca/core`

### Changed

- `Awaitable<T>` type now defaulting its type parameter to any value, so that it may be written unparameterised
  (`@metreeca/core/async`)
- `isPromise` guard now recognising native `Promise` instances alone, so that `catch()` and `finally()` may be relied
  on alongside `then()`; foreign promise implementations and bare thenables are matched by `isPromiseLike` instead
  (`@metreeca/core`)
- `isDefined` guard now taking an optional type guard, rejecting absence on its own and narrowing the result to the
  guarded type stripped of `undefined`, so that a guard tolerating `undefined` may be constrained to present values;
  taking a second argument, it is no longer assignable to the predicate of `filter()` and the like, where it now reads
  `values.filter(value => isDefined(value))` (`@metreeca/core`)
- `assert` function now narrowing its result to the guarded type when validating against a type guard, while a plain
  predicate still leaves it at the declared type of the value (`@metreeca/core`)
- `assert` default error message now naming the expected type in angle brackets, as in `expected <string> value`,
  matching the messages produced by the `type` validator of `@metreeca/core/trace` (`@metreeca/core`)
- `Some<T>` type now accepting any collection of values alongside a bare value or an array, so that sets, map views and
  generators may be passed without conversion; strings stay singular (`@metreeca/core/arrays`)
- `some`, `unique`, `union` and `intersection` functions now taking collections rather than arrays alone, drawing each
  source once, so that single-pass iterators are safe to pass (`@metreeca/core/arrays`)

### Removed

- `given` function, superseded by `map` and `opt`, which take the value and the mapper in a single call
  (`@metreeca/core`)
- `isLiteral` guard, whose enum-like sets are matched by testing the value against the expected primitive guard and
  looking it up in the set of accepted values (`@metreeca/core`)

## [0.9.22](https://github.com/grafctory/core/compare/v0.9.21...v0.9.22) - 2026-08-28

### Added

- `glob` function for compiling a wildcard pattern over slash-separated names into an anchored regular expression,
  taking `?` for a single character, `*` for a run within one segment and `**` for a run across segments, exported from
  `@metreeca/core/strings`
- `Nullable<V>` type extending a type with the empty values `undefined` and `null`, as the converse of the built-in
  `NonNullable`, exported from `@metreeca/core`
- `@metreeca/core/bucket` module for bulk content storage, exposing the `Bucket` keyed blob store contract, streaming
  opaque byte values in and out one key at a time
- `createMemoryBucket` function for building a `Bucket` holding values in the process heap, retaining them for the life
  of the process, dropping them once an optional time to live elapses since their last use, or dropping the least
  recently used ones beyond an optional byte budget, exported from `@metreeca/core/bucket`

## [0.9.21](https://github.com/grafctory/core/compare/v0.9.20...v0.9.21) - 2026-08-26

### Changed

- Publishing and documentation workflows updated to Node.js 24 action runtimes; no library changes

## [0.9.20](https://github.com/grafctory/core/compare/v0.9.19...v0.9.20) - 2026-08-26

### Added

- `some` function for normalising an optional or single-or-many value into an array, exported from the new
  `@metreeca/core/arrays` module
- `unique` function for retaining the unique values of an array, deduplicating by `Set` identity by default or by an
  optional custom equality, exported from `@metreeca/core/arrays`
- `union` and `intersection` functions for combining arrays into their set union or narrowing them to their shared
  intersection, deduplicating by `Set` identity by default or by an optional custom equality, exported from
  `@metreeca/core/arrays`
- `Some<T>` type modelling a value that may be absent, singular, or plural, exported from `@metreeca/core/arrays`
- `lazy` function for deferring a `Lazy` reference behind a memoising accessor that computes it at most once on first
  use, exported from `@metreeca/core`
- `eager` function for resolving a `Lazy` reference to its value on every call, exported from `@metreeca/core`
- `@metreeca/core/trace` module of composable value validators reporting every violation at once as a structured
  `Trace`, exposing the `Validator`, `Trace`, `Modal`, and `Keyed` types, the `TraceError` error, the `pass` constant,
  and the `integer`, `length`, `pattern`, `normalised`, `gt`, `gte`, `lt`, `lte`, `domain`, `array`, `object`, `entry`,
  `size`, `keys`, `values`, `test`, `fail`, `required`, `optional`, `nullable`, `all`, `any`, `one`, and `type`
  validators
- `app` predefined open namespace rooted at the synthetic `app:/` origin, minting IRIs for application-local resources
  with no deployment origin of their own, exported from `@metreeca/core/resource`
- `xsd` predefined closed namespace exposing well-known XML Schema 1.1 datatype IRIs, exported from the new
  `@metreeca/core/datatype` module
- `isNumeric`, `isTemporal`, and `isBinary` predicates for classifying XSD datatype IRIs, exported from
  `@metreeca/core/datatype`
- `getNamespaceIRI` and `getNamespaceBase` accessors for retrieving the IRI of a namespace and the base identifier
  references minted within it resolve against, exported from `@metreeca/core/resource`
- `@metreeca/core/strings` module of general-purpose string operations, exposing the `Text`, `Markdown`, and `Resolver`
  types, the `text` and `markdown` content tags, and the `clip`, `tidy`, `split`, `fill`, `dedent`, `escape`,
  `isWellFormed`, and `toWellFormed` operations
- `Awaitable<T>` type modelling a value supplied either directly or as a promise, exported from `@metreeca/core/async`
- `Primitive` type modelling ECMAScript primitive values (`undefined`, `null`, boolean, number, bigint, string, symbol),
  exported from `@metreeca/core`
- `isPrimitive` type guard for validating primitive values, rejecting objects and functions, exported from
  `@metreeca/core`
- `Defined<V>` type stripping `undefined` from a type while retaining `null`, exported from `@metreeca/core`
- `@metreeca/core/numbers` module of general-purpose number operations, exposing the `add`, `sub`, `mul`, and `div`
  operations, each preserving the numeric type, `number` or `bigint`, of the value it operates on, with `bigint`
  quotients rounded to the nearest integer, halves away from zero
- `given` function for binding a value to a mapper of its own, short-circuiting an undefined value to `undefined`
  without calling the mapper and reporting a defined result for a value that cannot be `undefined`, exported from
  `@metreeca/core`

### Changed

- `Scope.resolve` now accepts several keys forming a composite, sharing a value only when every component matches by
  reference identity in the same order; single-key and anonymous allocation are unchanged
  (`@metreeca/core/scope`)
- `nests` renamed to `isNestedIRI` and `base` renamed to `getIRIBase` (`@metreeca/core/resource`)
- `assert` and `error` moved from `@metreeca/core/report` to `@metreeca/core`
- `@metreeca/core/deep` module renamed to `@metreeca/core/structures`; the `equals`, `immutable`, and `seal` operations
  are unchanged
- `isIRI` now rejects identifiers carrying isolated UTF-16 surrogates in every variant, and the operations built on it
  (`isNestedIRI`, `getIRIBase`, `resolve`, `internalize`, `relativize`, `createNamespace`) reject or throw accordingly
  (`@metreeca/core/resource`)
- `encodeBase64` now encodes in the standard alphabet of RFC 4648 § 4, retaining the trailing `=` padding, and takes a
  `url` flag selecting the URL-safe unpadded variant of RFC 4648 § 5 it previously applied unconditionally;
  `decodeBase64` is unchanged, accepting either alphabet, padded or unpadded (`@metreeca/core/base64`)
- `isDefined` is now a type guard narrowing its argument to `Defined<V>`, stripping `undefined` from its declared type,
  instead of returning a plain `boolean`; the runtime check is unchanged (`@metreeca/core`)

### Removed

- `@metreeca/core/report` module (`assert` and `error` are now exported from `@metreeca/core`)
- `time` execution timing function (was exported from `@metreeca/core/report`)
- `asIRI` validating factory; validate identifiers with `isIRI` instead (was exported from `@metreeca/core/resource`)
- `DeepPartial` type (was exported from `@metreeca/core/deep`)
- `@metreeca/core/problem` module; the `Problem` type and the `createFetch` assembler are migrated to a dedicated
  fetch package
- `createMutex` factory and `Mutex` type; mutual exclusion is redundant for the synchronous critical sections of a
  single-threaded event loop (were exported from `@metreeca/core/async`)

## [0.9.19](https://github.com/grafctory/core/compare/v0.9.18...v0.9.19) - 2026-06-20

### Added

- `nests` function for checking parent/child relationships between hierarchical URI/IRI identifiers
- `base` function for extracting the base identifier (scheme + authority + `/`) from a hierarchical URI/IRI, usable for
  reference resolution; returns `undefined` for non-hierarchical inputs
- `seal` function for attaching typed content to objects under symbol keys, producing deep immutable clones
- `Eager<T>` utility type unwrapping a `Lazy<T>` reference to its eager counterpart
- `isEager` type guard for validating eager (non-function) `Lazy<T>` values
- `DeepPartial<T>` utility type recursively widening JSON-like types into a subset view, preserving tuple arity, element
  labels, variadic segments, and index signatures
- `encodeBase64` / `decodeBase64` functions for URL-safe base64 encoding of UTF-8 text (RFC 4648 § 5), exported from the
  new `@metreeca/core/base64` module
- `createScope` factory and `Scope` type for identity-keyed numeric value allocation, exported from the new
  `@metreeca/core/scope` module
- `Scalar` type for non-null atomic JSON values (`boolean | number | string`), the scalar member of `Value`
- `isScalar` type guard for validating JSON scalar values

### Changed

- `equals` now short-circuits on reference-identical arguments, skipping deep traversal entirely
- `manageState` now throws `TypeError` instead of `Error` for invalid instances
- `Namespace` is now an object type accessed via property lookup (`ns.term`, `ns["term"]`) instead of a callable; the
  namespace IRI is retrieved via `ns[""]` instead of `ns()`
- `Terms<T>` type merged into `Namespace<T>`
- `createFetch` is now idempotent: wrapping a fetch function already produced by `createFetch` returns it unchanged
  instead of stacking guards, so composition collapses to a single guard
- `createRelay` now returns immutable values, deep-freezing structured results (objects, arrays)
- `createState`, `createNamespace`, `createMutex`, `createThrottle`, and `manageState` now return immutable objects
- `Manager.capture()` now returns an immutable version snapshot
- Rename `error` module to `report` (import from `@metreeca/core/report`)
- Rename `nested` module to `deep` (import from `@metreeca/core/deep`)
- Split `Problem` and `createFetch` from `resource` into new `problem` module (import from `@metreeca/core/problem`)
- `Problem` now cites RFC 9457 (which obsoletes RFC 7807) as its reference standard; the wire format is unchanged
- Reorganize source layout: `basic/` → `common/`, `network/` → `standard/`, `async/` → `common/async/`
- `isLazy` now accepts the type guard parameter as optional and rejects functions with non-zero arity regardless
- `matchTag`, `isTagRange`, `TagRange`, and `TagRangePattern` now implement RFC 4647 basic language ranges and basic
  filtering (§ 2.1 / § 3.3.1) instead of extended ranges and extended filtering; a range is a subtag sequence or the
  standalone `*` wildcard, matching a tag when equal or a subtag prefix of it, and ranges with `*` in subtag positions
  (for example `de-*`, `*-CH`) are no longer valid

### Removed

- `URI` type alias (use `IRI` instead — every valid URI is a valid IRI)
- `isURI` type guard (use `isIRI` instead)
- `asURI` validating cast (use `asIRI` instead)
- `asTag` validating cast (use `isTag` instead)
- `asTagRange` validating cast (use `isTagRange` instead)
- `Some<T>` utility type (inlined as `T | readonly T[]` where used)
- `isSome` type guard

### Fixed

- `equals` now correctly distinguishes `-0` from `+0` using `Object.is` semantics in the short-circuit path
- `createNamespace` now validates that the namespace IRI is absolute (rejects relative and root-relative references)
- `Namespace<T>` closed type now rejects unknown terms at compile time (previously allowed any string key)
- `createNamespace` crashing with `TypeError` when terms collide with `Function.prototype` properties (`name`,
  `length`, `caller`)
- `Relay` overload resolution picking partial over complete handlers

## [0.9.18](https://github.com/grafctory/core/compare/v0.9.17...v0.9.18) - 2026-02-09

### Added

- `Guard<T>` type alias for type guard functions
- `Guarded<G>` type alias for extracting guarded types from guard arrays
- `isAny` wildcard type guard (always succeeds)
- `isUnion` type guard for validating values against multiple guards (union types)
- `isOptional` type guard for validating optional values (`undefined | T`)
- `isLiteral` type guard for validating literal values (single or array of literals)
- `isSome` type guard for validating `Some<T>` values (single value or array of values)
- `isLazy` type guard for validating `Lazy<T>` values (plain value or no-arg function)
- `"hierarchical"` variant for URI/IRI validation (absolute with `/`-rooted path, usable as resolution base)
- Optional `is` parameter to `isArray`/`asArray` for element validation; receives `(value, index)`
- Tuple template validation for `isArray` with exact length matching
- Optional `is` parameter to `isObject`/`asObject` supporting predicate `(value, key)` or template validation
- `key` symbol for open template validation in `isObject`
- `assert` validation function in `report` module
- `asIdentifier`, `asBoolean`, `asNumber`, `asString`, `asArray`, `asObject` validating cast functions
- `immutable(value, guard)` overload for type guard validation with memoization
- `IdentifierPattern` regex constant for ECMAScript identifier validation
- `TagPattern` regex constant for BCP 47 language tag validation
- `TagRangePattern` regex constant for BCP 47 extended language range validation

### Changed

- Change `isDefined` to only check for `undefined` (no longer excludes `null`)
- Rename `report` module to `error`, then back to `report`
- Consolidate `json` module into main index module; import from `@metreeca/core` instead of `@metreeca/core/json`
- Change default `variant` parameter from `"absolute"` to `"relative"` for `isURI`, `isIRI`, `asURI`, `asIRI`
- Change `isObject` type parameter from `<K, V>` to `<T extends Record<PropertyKey, unknown>>`
- Change `asTag`, `asTagRange`, `asURI`, `asIRI` to accept `unknown` values (throws `TypeError` for non-strings)
- Change `immutable` to remove setters from accessor properties for true immutability

### Removed

- `isScalar` type guard (use `isBoolean(v) || isNumber(v) || isString(v)` instead)

## [0.9.17](https://github.com/grafctory/core/compare/v0.9.16...v0.9.17) - 2025-12-17

### Added

- `Some<T>` utility type for accepting single values or arrays uniformly
- `Lazy<T>` utility type for deferred value evaluation
- `isRegExp` and `isDate` type guards
- Optional `equal` parameter to `equals()` function for custom equality

### Changed

- Make `name` parameter optional in `Namespace` type
- Replace branded types with plain type aliases for better runtime validation compatibility
