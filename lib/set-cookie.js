var defaultParseOptions = {
  decodeValues: true,
  map: false,
  silent: false,
  split: "auto", // auto = split strings but not arrays
};

function isForbiddenKey(key) {
  return typeof key !== "string" || key in {};
}

function createNullObj() {
  return Object.create(null);
}

function isNonEmptyString(str) {
  return typeof str === "string" && !!str.trim();
}

function parseString(setCookieValue, options) {
  var parts = setCookieValue.split(";");

  // the name-value-pair is everything before the first ";", even if it is empty
  var nameValuePairStr = parts.shift();
  if (!isNonEmptyString(nameValuePairStr)) {
    return null;
  }
  var parsed = parseNameValuePair(nameValuePairStr);
  var name = parsed.name;
  var value = parsed.value;
  // rfc6265bis 5.7 step 2: ignore the cookie if both the name and the value are empty
  if (!name && !value) {
    return null;
  }

  options = options
    ? Object.assign({}, defaultParseOptions, options)
    : defaultParseOptions;

  if (isForbiddenKey(name)) {
    if (!options.silent) {
      console.warn("set-cookie-parser: dropping cookie due to name:", name);
    }
    return null;
  }

  try {
    value = options.decodeValues ? decodeURIComponent(value) : value; // decode cookie value
  } catch (e) {
    if (!options.silent) {
      console.error(
        "set-cookie-parser: failed to decode cookie value. Set options.decodeValues=false to disable decoding.",
        e
      );
    }
  }

  var cookie = createNullObj();
  cookie.name = name;
  cookie.value = value;

  parts.forEach(function (part) {
    var eqIdx = part.indexOf("=");
    var key = (eqIdx === -1 ? part : part.substring(0, eqIdx))
      .trim()
      .toLowerCase();
    // name/value are reserved fields set from the name-value-pair; an attribute
    // with one of these keys must not overwrite them
    if (isForbiddenKey(key) || key === "name" || key === "value") {
      if (!options.silent) {
        console.warn("set-cookie-parser: ignoring attribute:", part);
      }
      return;
    }
    var value = eqIdx === -1 ? "" : part.substring(eqIdx + 1).trim();
    if (key === "expires") {
      var expires = parseCookieDate(value, options);
      if (Number.isNaN(expires.getTime())) {
        if (!options.silent) {
          console.error(
            "set-cookie-parser: failed to parse expires time:",
            value
          );
        }
      } else {
        cookie.expires = expires;
      }
    } else if (key === "max-age") {
      // rfc6265 5.2.2: ignore a max-age whose value isn't all digits after an optional leading "-"
      if (/^-?\d+$/.test(value)) {
        cookie.maxAge = parseInt(value, 10);
      } else if (!options.silent) {
        console.error("set-cookie-parser: failed to parse max-age:", value);
      }
    } else if (key === "secure") {
      cookie.secure = true;
    } else if (key === "httponly") {
      cookie.httpOnly = true;
    } else if (key === "samesite") {
      cookie.sameSite = value;
    } else if (key === "partitioned") {
      cookie.partitioned = true;
    } else if (key) {
      cookie[key] = value;
    }
  });

  return cookie;
}

var MONTHS = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];

// Parses an Expires value with the rfc6265 5.1.1 cookie-date algorithm. The date is always UTC,
// and any time zone in the string is ignored, like browsers do. new Date() reads a date without a
// zone (e.g. the asctime format "Wed Oct 21 07:28:00 2015") as local time, and maps two digit
// years 50-69 to the 1900s. Values the algorithm can't read still go through new Date(), see
// parseFallbackDate().
function parseCookieDate(str, options) {
  // A bare number such as "0" or "-1" is not a date. new Date("0") would read it as the year 2000
  // in local time.
  if (/^[+-]?\d+$/.test(str)) {
    return new Date(NaN);
  }

  var tokens = str.split(/[\t\x20-\x2F\x3B-\x40\x5B-\x60\x7B-\x7E]+/);
  var time, day, month, year, match;
  var zone = [];
  for (var i = 0; i < tokens.length; i++) {
    var token = tokens[i];
    if (!token) {
      continue;
    }
    if (
      !time &&
      (match = /^(\d{1,2}):(\d{1,2}):(\d{1,2})(?:\D|$)/.exec(token))
    ) {
      time = match;
    } else if (
      day === undefined &&
      (match = /^(\d{1,2})(?:\D|$)/.exec(token))
    ) {
      day = parseInt(match[1], 10);
    } else if (
      month === undefined &&
      MONTHS.indexOf(token.slice(0, 3).toLowerCase()) !== -1
    ) {
      month = MONTHS.indexOf(token.slice(0, 3).toLowerCase());
    } else if (
      year === undefined &&
      (match = /^(\d{2,4})(?:\D|$)/.exec(token))
    ) {
      year = parseInt(match[1], 10);
    } else if (isZoneToken(token)) {
      zone.push(token);
    }
  }

  if (year >= 70 && year <= 99) {
    year += 1900;
  } else if (year >= 0 && year <= 69) {
    year += 2000;
  }

  if (time && day >= 1 && day <= 31 && month !== undefined && year >= 1601) {
    var hours = parseInt(time[1], 10);
    var minutes = parseInt(time[2], 10);
    var seconds = parseInt(time[3], 10);
    if (hours <= 23 && minutes <= 59 && seconds <= 59) {
      var date = new Date(Date.UTC(year, month, day, hours, minutes, seconds));
      if (date.getUTCDate() === day) {
        if (zone.length && !options.silent) {
          console.warn(
            "set-cookie-parser: ignoring time zone in expires, cookie dates are always UTC (rfc6265 5.1.1):",
            str
          );
        }
        return date;
      }
      // a day that doesn't exist in that month (e.g. 31 Feb)
      return new Date(NaN);
    }
  }

  return parseFallbackDate(str);
}

// An offset such as "+0200" or "-05:00" after a time or after "GMT"/"UTC"
var OFFSET = /(?::\d{2}(?:\.\d+)?|gmt|utc?|[ap]m)\s*[+-]\d/i;

// new Date() reads most dates without a zone as local time, so the result would depend on the
// machine. With a "Z" at the end they are read as UTC. A date with an offset is left alone, because
// the "Z" could override it. If the "Z" makes the date unreadable (e.g. after "EST" or "PM"), it is
// read without it.
function parseFallbackDate(str) {
  var date = new Date(str);
  if (Number.isNaN(date.getTime()) || OFFSET.test(str)) {
    return date;
  }
  var utcDate = new Date(str + "Z");
  return Number.isNaN(utcDate.getTime()) ? date : utcDate;
}

var WEEKDAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

// A token the date algorithm skips that names a zone other than UTC, e.g. "PST" or "PST8PDT", or
// the digits of an offset like "+0200" (the "+" is a delimiter). "GMT", "UTC", "UT", "Z", day names
// and offsets that are all zeros don't change the time, so they don't count. The four US POSIX
// zones are the only letters-and-digits names new Date() applies.
function isZoneToken(token) {
  if (/^(est5edt|cst6cdt|mst7mdt|pst8pdt)$/i.test(token)) {
    return true;
  }
  if (/^[a-z]+$/i.test(token)) {
    var lower = token.toLowerCase();
    return (
      !/^(gmt|utc|ut|z)$/.test(lower) &&
      WEEKDAYS.indexOf(lower.slice(0, 3)) === -1
    );
  }
  return /^\d{1,2}(:?\d{2})?$/.test(token) && /[1-9]/.test(token);
}

function parseNameValuePair(nameValuePairStr) {
  // Parses name-value-pair according to rfc6265bis draft

  var name = "";
  var value = "";
  var nameValueArr = nameValuePairStr.split("=");
  if (nameValueArr.length > 1) {
    name = nameValueArr.shift();
    value = nameValueArr.join("="); // everything after the first =, joined by a "=" if there was more than one part
  } else {
    value = nameValuePairStr;
  }

  // rfc6265 5.2: remove any leading or trailing WSP characters from the name string and the value string
  return { name: trimWsp(name), value: trimWsp(value) };
}

// Trims only WSP (SP / HTAB), per rfc6265. Unlike String.prototype.trim(), this leaves other
// whitespace (e.g. NBSP) alone, and it is linear-time.
function trimWsp(str) {
  var start = 0;
  var end = str.length;
  while (start < end && isWsp(str.charCodeAt(start))) {
    start += 1;
  }
  while (end > start && isWsp(str.charCodeAt(end - 1))) {
    end -= 1;
  }
  return str.substring(start, end);
}

function isWsp(code) {
  return code === 0x20 || code === 0x09;
}

function parseSetCookie(input, options) {
  options = options
    ? Object.assign({}, defaultParseOptions, options)
    : defaultParseOptions;

  if (!input) {
    if (!options.map) {
      return [];
    } else {
      return createNullObj();
    }
  }

  if (input.headers) {
    if (typeof input.headers.getSetCookie === "function") {
      // for fetch responses - they combine headers of the same type in the headers array,
      // but getSetCookie returns an uncombined array
      input = input.headers.getSetCookie();
    } else if (input.headers["set-cookie"]) {
      // fast-path for node.js (which automatically normalizes header names to lower-case)
      input = input.headers["set-cookie"];
    } else {
      // slow-path for other environments - see #25
      var sch =
        input.headers[
          Object.keys(input.headers).find(function (key) {
            return key.toLowerCase() === "set-cookie";
          })
        ];
      // warn if called on a request-like object with a cookie header rather than a set-cookie header - see #34, 36
      if (!sch && input.headers.cookie && !options.silent) {
        console.warn(
          "Warning: set-cookie-parser appears to have been called on a request object. It is designed to parse Set-Cookie headers from responses, not Cookie headers from requests."
        );
      }
      input = sch;
    }
  }

  var split = options.split;
  var isArray = Array.isArray(input);

  if (split === "auto") {
    split = !isArray;
  }

  if (!isArray) {
    input = [input];
  }

  input = input.filter(isNonEmptyString);

  if (split) {
    input = input.map(splitCookiesString).flat();
  }

  if (!options.map) {
    return input
      .map(function (str) {
        return parseString(str, options);
      })
      .filter(Boolean);
  } else {
    var cookies = createNullObj();
    return input.reduce(function (cookies, str) {
      var cookie = parseString(str, options);
      if (cookie) {
        cookies[cookie.name] = cookie;
      }
      return cookies;
    }, cookies);
  }
}

/*
  Set-Cookie header field-values are sometimes comma joined in one string. This splits them without choking on commas
  that are within a single set-cookie field-value, such as in the Expires portion.

  This is uncommon, but explicitly allowed - see https://tools.ietf.org/html/rfc2616#section-4.2
  Node.js does this for every header *except* set-cookie - see https://github.com/nodejs/node/blob/d5e363b77ebaf1caf67cd7528224b651c86815c1/lib/_http_incoming.js#L128
  React Native's fetch does this for *every* header, including set-cookie.

  Based on: https://github.com/google/j2objc/commit/16820fdbc8f76ca0c33472810ce0cb03d20efe25
  Credits to: https://github.com/tomball for original and https://github.com/chrusart for JavaScript implementation
*/
function splitCookiesString(cookiesString) {
  if (Array.isArray(cookiesString)) {
    return cookiesString;
  }
  if (typeof cookiesString !== "string") {
    return [];
  }

  var cookiesStrings = [];
  var pos = 0;
  var start;
  var ch;
  var lastComma;
  var nextStart;
  var cookiesSeparatorFound;

  function skipWhitespace() {
    while (pos < cookiesString.length && /\s/.test(cookiesString.charAt(pos))) {
      pos += 1;
    }
    return pos < cookiesString.length;
  }

  function notSpecialChar() {
    ch = cookiesString.charAt(pos);

    return ch !== "=" && ch !== ";" && ch !== ",";
  }

  while (pos < cookiesString.length) {
    start = pos;
    cookiesSeparatorFound = false;

    while (skipWhitespace()) {
      ch = cookiesString.charAt(pos);
      if (ch === ",") {
        // ',' is a cookie separator if we have later first '=', not ';' or ','
        lastComma = pos;
        pos += 1;

        skipWhitespace();
        nextStart = pos;

        while (pos < cookiesString.length && notSpecialChar()) {
          pos += 1;
        }

        // currently special character
        if (pos < cookiesString.length && cookiesString.charAt(pos) === "=") {
          // we found cookies separator
          cookiesSeparatorFound = true;
          // pos is inside the next cookie, so back up and return it.
          pos = nextStart;
          cookiesStrings.push(cookiesString.substring(start, lastComma));
          start = pos;
        } else {
          // in param ',' or param separator ';',
          // we continue from that comma
          pos = lastComma + 1;
        }
      } else {
        pos += 1;
      }
    }

    if (!cookiesSeparatorFound || pos >= cookiesString.length) {
      cookiesStrings.push(cookiesString.substring(start, cookiesString.length));
    }
  }

  return cookiesStrings;
}

// named export for CJS
parseSetCookie.parseSetCookie = parseSetCookie;
// for backwards compatibility
parseSetCookie.parse = parseSetCookie;
parseSetCookie.parseString = parseString;
parseSetCookie.splitCookiesString = splitCookiesString;

// EXPORTS
// (this section is replaced by build-cjs.js)

// named export for ESM
export { parseSetCookie };
// for backwards compatibility
export default parseSetCookie;
export { parseSetCookie as parse, parseString, splitCookiesString };
