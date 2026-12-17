# Change log

## [v4.1.1](https://github.com/nfriedly/set-cookie-parser/tree/v4.1.1) - 2026-12-17

Fixed:
* Drop `expires` values that are a plain number, per the spec. (Also because they cannot be reliably converted to the correct date - e.g. unix timestamps are all treated as sometime in 1970 by JS because unix uses seconds while JS uses milliseconds.)


## [v4.1.0](https://github.com/nfriedly/set-cookie-parser/tree/v4.1.0) - 2026-12-12

Changed:
* Performance improvement in `parseString()` - stop at the first `=` in each name-value pair.

## [v4.0.0](https://github.com/nfriedly/set-cookie-parser/tree/v4.0.0) - 2026-11-18

Breaking:
* All expires times are now parsed as UTC, ignoring any timezone specified in the header ([#97](https://github.com/nfriedly/set-cookie-parser/pull/97))
   - This matches both RFC6265 and current browser behavior
   - If a non-UTC timezone is specified a warning will now be logged, suppresable with the `silent: true` option. ([#98](https://github.com/nfriedly/set-cookie-parser/pull/98))


## [v3.2.3](https://github.com/nfriedly/set-cookie-parser/tree/v3.2.3) - 2026-11-16

Fixed:
* Ignore a set-cookie string whose name-value-pair is just `=` ([#95](https://github.com/nfriedly/set-cookie-parser/pull/95))


## [v3.2.2](https://github.com/nfriedly/set-cookie-parser/tree/v3.2.2) - 2026-10-30

Fixed:
* Ignore a set-cookie string whose name-value-pair is empty ([#92](https://github.com/nfriedly/set-cookie-parser/pull/92))

## [v3.2.1](https://github.com/nfriedly/set-cookie-parser/tree/v3.2.1) - 2026-10-21

Added:
* Added an error log when an `expires` or `max-age` value is un-parseable.

## [v3.2.0](https://github.com/nfriedly/set-cookie-parser/tree/v3.2.0) - 2026-10-21

Security:
* Drop attributes named `name` or `value` because they would otherwise overwrite the existing name/value on the output cookie object

Added:
* Added additional logging when a cookie or attribute is dropped

Changed:
* Expand `options.silent` to cover all warnings and errors

## [v3.1.4](https://github.com/nfriedly/set-cookie-parser/tree/v3.1.4) - 2026-10-16

Fixed:
* Invalid Max-Age values are now dropped rather than being coerced to a number ([#90](https://github.com/nfriedly/set-cookie-parser/pull/90))
* Unparsable Expires values are now dropped rather than being added to the cookie object as an Invalid Date ([#91](https://github.com/nfriedly/set-cookie-parser/pull/91))

## [v3.1.3](https://github.com/nfriedly/set-cookie-parser/tree/v3.1.3) - 2026-10-08

Fixed:
* Whitespace is now correctly trimmed around the cookie name and value

## [v3.1.2](https://github.com/nfriedly/set-cookie-parser/tree/v3.1.1) - 2026-07-09

Fixed:
* No longer throws when attempting to parse a set-cookie string with no name-value pair, e.g parseSetCookie(";")


## [v3.1.1](https://github.com/nfriedly/set-cookie-parser/tree/v3.1.1) - 2026-06-23

Fixed:
* Whitespace is now correctly trimmed around attribute names and values


## [v3.1.0](https://github.com/nfriedly/set-cookie-parser/tree/v3.1.0) - 2026-01-12

Added:
* Included TypeScript definitions in the library

## [v3.0.1](https://github.com/nfriedly/set-cookie-parser/tree/v3.0.1) - 2026-01-12

Fixed:
* CJS version of library is now included in npm release

## [v3.0.0](https://github.com/nfriedly/set-cookie-parser/tree/v3.0.0) - 2026-01-12

### Summary of v3 changes
* Library now supports both ESM and CJS
* Combined cookie headers are now split automatically
* API has been simplified to a single named export: `parseSetCookie` (with other exports for backwards compatibility)

Changed:
* Library is now written as an ES module, with CJS automatically built for backwards-compatibility
* `parse` function renamed to `parseSetCookie` (with alias for backwards compatibility)

Added:
* Library now splits combined cookies automatically based on input type.
* The new `split` option overrides this behavior, set to `true` to always split or `false` for the previous behavior of never plitting automatically.

Removed / Soft-deprecated:
* default export, `parse()`, `parseString()`, and `splitCookieString()` methods are no longer documented, but are still present for backwards compatibility.

## [v2.7.3](https://github.com/nfriedly/set-cookie-parser/tree/v2.7.3) - 2026-10-23

Security:

* Drop attributes named name or value because they would otherwise overwrite the existing name/value on the output cookie object. (Backport from v3.2.0)


## [v2.7.2](https://github.com/nfriedly/set-cookie-parser/tree/v2.7.2) - 2025-10-27

Fixed:
* Prevent Object prototype pollution by malicious cookies
* Removed cookie values from error logs due to their potentially sensitive nature

## [v2.7.1](https://github.com/nfriedly/set-cookie-parser/tree/v2.7.1) - 2024-10-21
* Docs: added link to [V3 discussion](https://github.com/nfriedly/set-cookie-parser/discussions/68) in readme

## [v2.7.0](https://github.com/nfriedly/set-cookie-parser/tree/v2.7.0) - 2024-08-01
* Added support for `partitioned` attribute
* Set up automatic publishing to npm from github actions, with provenance

Docs:
* Added changelog

## [v2.6.0](https://github.com/nfriedly/set-cookie-parser/tree/v2.6.0) - 2023-05-18
* Add support for getSetCookie() method on fetch response headers objects.

### [v2.5.1](https://github.com/nfriedly/set-cookie-parser/tree/v2.5.1) - 2024-07-25
* Change name-value-pair parsing to follow 6265bis
  * When there's no `=` in the "name=value" part, now the name is '' and the value is the entire string. Previously it was the other way around.


## [v2.5.0](https://github.com/nfriedly/set-cookie-parser/tree/v2.5.0) - 2022-06-04
* Add `"sideEffects": false` to `package.json` to help bundlers like Webpack and Rollup

## [v2.4.8](https://github.com/nfriedly/set-cookie-parser/tree/v2.4.8) - 2021-02-26
* Revert to ES5

## [v2.4.7](https://github.com/nfriedly/set-cookie-parser/tree/v2.4.7) - 2021-01-16
* Handle cases where `decodeURIComponent()` throws when decoding a value by logging an error and returning the original value
* Switch to ES6

## [v2.4.6](https://github.com/nfriedly/set-cookie-parser/tree/v2.4.6) - 2020-05-30
* Return an empty object rather than an empty array for falsy input when `options.map` is enabled

## [v2.4.5](https://github.com/nfriedly/set-cookie-parser/tree/v2.4.5) - 2020-04-04
* Document new silent option
* No functional changes

## [v2.4.4](https://github.com/nfriedly/set-cookie-parser/tree/v2.4.4) - 2020-04-04
*  Log a warning if the library appears to have been used incorrectly on a request rather than on a response.
   * New `silent` option to suppress this behavior

## [v2.4.3](https://github.com/nfriedly/set-cookie-parser/tree/v2.4.3) - 2020-01-29
* Fix `parseString` export, add default options

## [v2.4.2](https://github.com/nfriedly/set-cookie-parser/tree/v2.4.2) - 2020-01-29
* Documentation improvements
* No functional changes

## [v2.4.1](https://github.com/nfriedly/set-cookie-parser/tree/v2.4.1) - 2019-12-13
* Documentation improvements
* No functional changes

## [v2.4.0](https://github.com/nfriedly/set-cookie-parser/tree/v2.4.0) - 2019-08-15
* Documented `parse`, `parseString`, & `splitCookiesString` methods
* Attempted but failed to export `parseString` method
* No functional changes

## [v2.3.8](https://github.com/nfriedly/set-cookie-parser/tree/v2.3.8) - 2019-07-15
* Drop testing on node < 8 due to ESLint
* No functional changes

## [v2.3.7](https://github.com/nfriedly/set-cookie-parser/tree/v2.3.7) - 2019-07-15 (unpublished)
* Development dependency bump
* No functional changes

## [v2.3.6](https://github.com/nfriedly/set-cookie-parser/tree/v2.3.6) - 2019-07-15 (unpublished)
* Support arbitrary capitalization of `Set-Cookie` header name for non-node.js environments

## [v2.3.5](https://github.com/nfriedly/set-cookie-parser/tree/v2.3.5) - 2019-01-29
* Clarify documentation of `map` option
* No functional changes

## [v2.3.4](https://github.com/nfriedly/set-cookie-parser/tree/v2.3.4) - 2019-01-28 (unpublished)
* Fixed automated publishing to npm
* No functional changes

## [v2.3.3](https://github.com/nfriedly/set-cookie-parser/tree/v2.3.3) - 2019-01-28 (unpublished)
* No functional changes

## [v2.3.2](https://github.com/nfriedly/set-cookie-parser/tree/v2.3.2) - 2019-01-28 (unpublished)
* No functional changes

## [v2.3.1](https://github.com/nfriedly/set-cookie-parser/tree/v2.3.1) - 2019-01-28 (unpublished)
* No functional changes

## [v2.3.0](https://github.com/nfriedly/set-cookie-parser/tree/v2.3.0) - 2018-11-12 (unpublished)

* New `map` option to return an Object with cookies keyed by name rather than an array of cookies

## [v2.2.1](https://github.com/nfriedly/set-cookie-parser/tree/v2.2.1) - 2018-07-10
* Revert to ES5

## [v2.2.0](https://github.com/nfriedly/set-cookie-parser/tree/v2.2.0) - 2018-07-08
* Add `splitCookiesString` to separate multiple comma-separated Set-Cookie headers
* Changed code from ES5 to ES6

## [v2.1.2](https://github.com/nfriedly/set-cookie-parser/tree/v2.1.2) - 2018-05-26

Docs
* Fixed a broken link

## [v2.1.1](https://github.com/nfriedly/set-cookie-parser/tree/v2.1.1) - 2018-02-26

* Updated automated release script

## [v2.1.0](https://github.com/nfriedly/set-cookie-parser/tree/v2.1.0) - 2018-02-26

Added

* Support for `SameSite` attribute

##  [v2.0.0](https://github.com/nfriedly/set-cookie-parser/tree/v2.0.0) - 2016-12-13
* Added decodeValues option (calls `decodeURIComponent()` on each cookie value), enabled by default.
* Added `splitCookiesString` method.

## [v1.0.2](https://github.com/nfriedly/set-cookie-parser/tree/v1.0.2) - 2016-02-08

Docs:

* Update badges and keywords

## [v1.0.1](https://github.com/nfriedly/set-cookie-parser/tree/v1.0.1) - 2015-07-01

Docs:
* Added output example

## [v1.0.0](https://github.com/nfriedly/set-cookie-parser/tree/v1.0.0) - 2015-07-01

Initial release
