#!/usr/bin/env node
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/semver/internal/constants.js
var require_constants = __commonJS({
  "node_modules/semver/internal/constants.js"(exports, module) {
    "use strict";
    var SEMVER_SPEC_VERSION = "2.0.0";
    var MAX_LENGTH = 256;
    var MAX_SAFE_INTEGER = Number.MAX_SAFE_INTEGER || /* istanbul ignore next */
    9007199254740991;
    var MAX_SAFE_COMPONENT_LENGTH = 16;
    var MAX_SAFE_BUILD_LENGTH = MAX_LENGTH - 6;
    var WHITESPACE_CHARACTERS = [
      "	",
      "\n",
      "\v",
      "\f",
      "\r",
      " ",
      "\xA0",
      "\u1680",
      "\u2000",
      "\u2001",
      "\u2002",
      "\u2003",
      "\u2004",
      "\u2005",
      "\u2006",
      "\u2007",
      "\u2008",
      "\u2009",
      "\u200A",
      "\u2028",
      "\u2029",
      "\u202F",
      "\u205F",
      "\u3000",
      "\uFEFF"
    ];
    var RELEASE_TYPES = [
      "major",
      "premajor",
      "minor",
      "preminor",
      "patch",
      "prepatch",
      "prerelease"
    ];
    module.exports = {
      MAX_LENGTH,
      MAX_SAFE_COMPONENT_LENGTH,
      MAX_SAFE_BUILD_LENGTH,
      MAX_SAFE_INTEGER,
      WHITESPACE_CHARACTERS,
      RELEASE_TYPES,
      SEMVER_SPEC_VERSION,
      FLAG_INCLUDE_PRERELEASE: 1,
      FLAG_LOOSE: 2
    };
  }
});

// node_modules/semver/internal/debug.js
var require_debug = __commonJS({
  "node_modules/semver/internal/debug.js"(exports, module) {
    "use strict";
    var debug = typeof process === "object" && process.env && process.env.NODE_DEBUG && /\bsemver\b/i.test(process.env.NODE_DEBUG) ? (...args) => console.error("SEMVER", ...args) : () => {
    };
    module.exports = debug;
  }
});

// node_modules/semver/internal/re.js
var require_re = __commonJS({
  "node_modules/semver/internal/re.js"(exports, module) {
    "use strict";
    var {
      MAX_SAFE_COMPONENT_LENGTH,
      MAX_SAFE_BUILD_LENGTH,
      MAX_LENGTH
    } = require_constants();
    var debug = require_debug();
    exports = module.exports = {};
    var re = exports.re = [];
    var safeRe = exports.safeRe = [];
    var src = exports.src = [];
    var safeSrc = exports.safeSrc = [];
    var t = exports.t = {};
    var R = 0;
    var LETTERDASHNUMBER = "[a-zA-Z0-9-]";
    var safeRegexReplacements = [
      ["\\s", 1],
      ["\\d", MAX_LENGTH],
      [LETTERDASHNUMBER, MAX_SAFE_BUILD_LENGTH]
    ];
    var makeSafeRegex = (value) => {
      for (const [token, max] of safeRegexReplacements) {
        value = value.split(`${token}*`).join(`${token}{0,${max}}`).split(`${token}+`).join(`${token}{1,${max}}`);
      }
      return value;
    };
    var createToken = (name, value, isGlobal) => {
      const safe = makeSafeRegex(value);
      const index = R++;
      debug(name, index, value);
      t[name] = index;
      src[index] = value;
      safeSrc[index] = safe;
      re[index] = new RegExp(value, isGlobal ? "g" : void 0);
      safeRe[index] = new RegExp(safe, isGlobal ? "g" : void 0);
    };
    createToken("NUMERICIDENTIFIER", "0|[1-9]\\d*");
    createToken("NUMERICIDENTIFIERLOOSE", "\\d+");
    createToken("NONNUMERICIDENTIFIER", `\\d*[a-zA-Z-]${LETTERDASHNUMBER}*`);
    createToken("MAINVERSION", `(${src[t.NUMERICIDENTIFIER]})\\.(${src[t.NUMERICIDENTIFIER]})\\.(${src[t.NUMERICIDENTIFIER]})`);
    createToken("MAINVERSIONLOOSE", `(${src[t.NUMERICIDENTIFIERLOOSE]})\\.(${src[t.NUMERICIDENTIFIERLOOSE]})\\.(${src[t.NUMERICIDENTIFIERLOOSE]})`);
    createToken("PRERELEASEIDENTIFIER", `(?:${src[t.NONNUMERICIDENTIFIER]}|${src[t.NUMERICIDENTIFIER]})`);
    createToken("PRERELEASEIDENTIFIERLOOSE", `(?:${src[t.NONNUMERICIDENTIFIER]}|${src[t.NUMERICIDENTIFIERLOOSE]})`);
    createToken("PRERELEASE", `(?:-(${src[t.PRERELEASEIDENTIFIER]}(?:\\.${src[t.PRERELEASEIDENTIFIER]})*))`);
    createToken("PRERELEASELOOSE", `(?:-?(${src[t.PRERELEASEIDENTIFIERLOOSE]}(?:\\.${src[t.PRERELEASEIDENTIFIERLOOSE]})*))`);
    createToken("BUILDIDENTIFIER", `${LETTERDASHNUMBER}+`);
    createToken("BUILD", `(?:\\+(${src[t.BUILDIDENTIFIER]}(?:\\.${src[t.BUILDIDENTIFIER]})*))`);
    createToken("FULLPLAIN", `v?${src[t.MAINVERSION]}${src[t.PRERELEASE]}?${src[t.BUILD]}?`);
    createToken("FULL", `^${src[t.FULLPLAIN]}$`);
    createToken("LOOSEPLAIN", `[v=\\s]*${src[t.MAINVERSIONLOOSE]}${src[t.PRERELEASELOOSE]}?${src[t.BUILD]}?`);
    createToken("LOOSE", `^${src[t.LOOSEPLAIN]}$`);
    createToken("GTLT", "((?:<|>)?=?)");
    createToken("XRANGEIDENTIFIERLOOSE", `${src[t.NUMERICIDENTIFIERLOOSE]}|x|X|\\*`);
    createToken("XRANGEIDENTIFIER", `${src[t.NUMERICIDENTIFIER]}|x|X|\\*`);
    createToken("XRANGEPLAIN", `[v=\\s]*(${src[t.XRANGEIDENTIFIER]})(?:\\.(${src[t.XRANGEIDENTIFIER]})(?:\\.(${src[t.XRANGEIDENTIFIER]})(?:${src[t.PRERELEASE]})?${src[t.BUILD]}?)?)?`);
    createToken("XRANGEPLAINLOOSE", `[v=\\s]*(${src[t.XRANGEIDENTIFIERLOOSE]})(?:\\.(${src[t.XRANGEIDENTIFIERLOOSE]})(?:\\.(${src[t.XRANGEIDENTIFIERLOOSE]})(?:${src[t.PRERELEASELOOSE]})?${src[t.BUILD]}?)?)?`);
    createToken("XRANGE", `^${src[t.GTLT]}\\s*${src[t.XRANGEPLAIN]}$`);
    createToken("XRANGELOOSE", `^${src[t.GTLT]}\\s*${src[t.XRANGEPLAINLOOSE]}$`);
    createToken("COERCEPLAIN", `${"(^|[^\\d])(\\d{1,"}${MAX_SAFE_COMPONENT_LENGTH}})(?:\\.(\\d{1,${MAX_SAFE_COMPONENT_LENGTH}}))?(?:\\.(\\d{1,${MAX_SAFE_COMPONENT_LENGTH}}))?`);
    createToken("COERCE", `${src[t.COERCEPLAIN]}(?:$|[^\\d])`);
    createToken("COERCEFULL", src[t.COERCEPLAIN] + `(?:${src[t.PRERELEASE]})?(?:${src[t.BUILD]})?(?:$|[^\\d])`);
    createToken("COERCERTL", src[t.COERCE], true);
    createToken("COERCERTLFULL", src[t.COERCEFULL], true);
    createToken("LONETILDE", "(?:~>?)");
    createToken("TILDETRIM", `(\\s*)${src[t.LONETILDE]}\\s+`, true);
    exports.tildeTrimReplace = "$1~";
    createToken("TILDE", `^${src[t.LONETILDE]}${src[t.XRANGEPLAIN]}$`);
    createToken("TILDELOOSE", `^${src[t.LONETILDE]}${src[t.XRANGEPLAINLOOSE]}$`);
    createToken("LONECARET", "(?:\\^)");
    createToken("CARETTRIM", `(\\s*)${src[t.LONECARET]}\\s+`, true);
    exports.caretTrimReplace = "$1^";
    createToken("CARET", `^${src[t.LONECARET]}${src[t.XRANGEPLAIN]}$`);
    createToken("CARETLOOSE", `^${src[t.LONECARET]}${src[t.XRANGEPLAINLOOSE]}$`);
    createToken("COMPARATORLOOSE", `^${src[t.GTLT]}\\s*(${src[t.LOOSEPLAIN]})$|^$`);
    createToken("COMPARATOR", `^${src[t.GTLT]}\\s*(${src[t.FULLPLAIN]})$|^$`);
    createToken("COMPARATORTRIM", `(\\s*)${src[t.GTLT]}\\s*(${src[t.LOOSEPLAIN]}|${src[t.XRANGEPLAIN]})`, true);
    exports.comparatorTrimReplace = "$1$2$3";
    createToken("HYPHENRANGE", `^\\s*(${src[t.XRANGEPLAIN]})\\s+-\\s+(${src[t.XRANGEPLAIN]})\\s*$`);
    createToken("HYPHENRANGELOOSE", `^\\s*(${src[t.XRANGEPLAINLOOSE]})\\s+-\\s+(${src[t.XRANGEPLAINLOOSE]})\\s*$`);
    createToken("STAR", "(<|>)?=?\\s*\\*");
    createToken("GTE0", "^\\s*>=\\s*0\\.0\\.0\\s*$");
    createToken("GTE0PRE", "^\\s*>=\\s*0\\.0\\.0-0\\s*$");
  }
});

// node_modules/semver/internal/parse-options.js
var require_parse_options = __commonJS({
  "node_modules/semver/internal/parse-options.js"(exports, module) {
    "use strict";
    var looseOption = Object.freeze({ loose: true });
    var emptyOpts = Object.freeze({});
    var parseOptions = (options) => {
      if (!options) {
        return emptyOpts;
      }
      if (typeof options !== "object") {
        return looseOption;
      }
      return options;
    };
    module.exports = parseOptions;
  }
});

// node_modules/semver/internal/identifiers.js
var require_identifiers = __commonJS({
  "node_modules/semver/internal/identifiers.js"(exports, module) {
    "use strict";
    var numeric = /^[0-9]+$/;
    var compareIdentifiers = (a, b) => {
      if (typeof a === "number" && typeof b === "number") {
        return a === b ? 0 : a < b ? -1 : 1;
      }
      const anum = numeric.test(a);
      const bnum = numeric.test(b);
      if (anum && bnum) {
        a = +a;
        b = +b;
      }
      return a === b ? 0 : anum && !bnum ? -1 : bnum && !anum ? 1 : a < b ? -1 : 1;
    };
    var rcompareIdentifiers = (a, b) => compareIdentifiers(b, a);
    module.exports = {
      compareIdentifiers,
      rcompareIdentifiers
    };
  }
});

// node_modules/semver/classes/semver.js
var require_semver = __commonJS({
  "node_modules/semver/classes/semver.js"(exports, module) {
    "use strict";
    var debug = require_debug();
    var { MAX_LENGTH, MAX_SAFE_INTEGER } = require_constants();
    var { safeRe: re, t } = require_re();
    var parseOptions = require_parse_options();
    var { compareIdentifiers } = require_identifiers();
    var isPrereleaseIdentifier = (prerelease2, identifier) => {
      const identifiers = identifier.split(".");
      if (identifiers.length > prerelease2.length) {
        return false;
      }
      for (let i = 0; i < identifiers.length; i++) {
        if (compareIdentifiers(prerelease2[i], identifiers[i]) !== 0) {
          return false;
        }
      }
      return true;
    };
    var SemVer = class _SemVer {
      constructor(version, options) {
        options = parseOptions(options);
        if (version instanceof _SemVer) {
          if (version.loose === !!options.loose && version.includePrerelease === !!options.includePrerelease) {
            return version;
          } else {
            version = version.version;
          }
        } else if (typeof version !== "string") {
          throw new TypeError(`Invalid version. Must be a string. Got type "${typeof version}".`);
        }
        if (version.length > MAX_LENGTH) {
          throw new TypeError(
            `version is longer than ${MAX_LENGTH} characters`
          );
        }
        debug("SemVer", version, options);
        this.options = options;
        this.loose = !!options.loose;
        this.includePrerelease = !!options.includePrerelease;
        const m = version.trim().match(options.loose ? re[t.LOOSE] : re[t.FULL]);
        if (!m) {
          throw new TypeError(`Invalid Version: ${version}`);
        }
        this.raw = version;
        this.major = +m[1];
        this.minor = +m[2];
        this.patch = +m[3];
        if (this.major > MAX_SAFE_INTEGER || this.major < 0) {
          throw new TypeError("Invalid major version");
        }
        if (this.minor > MAX_SAFE_INTEGER || this.minor < 0) {
          throw new TypeError("Invalid minor version");
        }
        if (this.patch > MAX_SAFE_INTEGER || this.patch < 0) {
          throw new TypeError("Invalid patch version");
        }
        if (!m[4]) {
          this.prerelease = [];
        } else {
          this.prerelease = m[4].split(".").map((id) => {
            if (/^[0-9]+$/.test(id)) {
              const num = +id;
              if (num >= 0 && num < MAX_SAFE_INTEGER) {
                return num;
              }
            }
            return id;
          });
        }
        this.build = m[5] ? m[5].split(".") : [];
        this.format();
      }
      format() {
        this.version = `${this.major}.${this.minor}.${this.patch}`;
        if (this.prerelease.length) {
          this.version += `-${this.prerelease.join(".")}`;
        }
        return this.version;
      }
      toString() {
        return this.version;
      }
      compare(other) {
        debug("SemVer.compare", this.version, this.options, other);
        if (!(other instanceof _SemVer)) {
          if (typeof other === "string" && other === this.version) {
            return 0;
          }
          other = new _SemVer(other, this.options);
        }
        if (other.version === this.version) {
          return 0;
        }
        return this.compareMain(other) || this.comparePre(other);
      }
      compareMain(other) {
        if (!(other instanceof _SemVer)) {
          other = new _SemVer(other, this.options);
        }
        if (this.major < other.major) {
          return -1;
        }
        if (this.major > other.major) {
          return 1;
        }
        if (this.minor < other.minor) {
          return -1;
        }
        if (this.minor > other.minor) {
          return 1;
        }
        if (this.patch < other.patch) {
          return -1;
        }
        if (this.patch > other.patch) {
          return 1;
        }
        return 0;
      }
      comparePre(other) {
        if (!(other instanceof _SemVer)) {
          other = new _SemVer(other, this.options);
        }
        if (this.prerelease.length && !other.prerelease.length) {
          return -1;
        } else if (!this.prerelease.length && other.prerelease.length) {
          return 1;
        } else if (!this.prerelease.length && !other.prerelease.length) {
          return 0;
        }
        let i = 0;
        do {
          const a = this.prerelease[i];
          const b = other.prerelease[i];
          debug("prerelease compare", i, a, b);
          if (a === void 0 && b === void 0) {
            return 0;
          } else if (b === void 0) {
            return 1;
          } else if (a === void 0) {
            return -1;
          } else if (a === b) {
            continue;
          } else {
            return compareIdentifiers(a, b);
          }
        } while (++i);
      }
      compareBuild(other) {
        if (!(other instanceof _SemVer)) {
          other = new _SemVer(other, this.options);
        }
        let i = 0;
        do {
          const a = this.build[i];
          const b = other.build[i];
          debug("build compare", i, a, b);
          if (a === void 0 && b === void 0) {
            return 0;
          } else if (b === void 0) {
            return 1;
          } else if (a === void 0) {
            return -1;
          } else if (a === b) {
            continue;
          } else {
            return compareIdentifiers(a, b);
          }
        } while (++i);
      }
      // preminor will bump the version up to the next minor release, and immediately
      // down to pre-release. premajor and prepatch work the same way.
      inc(release, identifier, identifierBase) {
        if (release.startsWith("pre")) {
          if (!identifier && identifierBase === false) {
            throw new Error("invalid increment argument: identifier is empty");
          }
          if (identifier) {
            const match = `-${identifier}`.match(this.options.loose ? re[t.PRERELEASELOOSE] : re[t.PRERELEASE]);
            if (!match || match[1] !== identifier) {
              throw new Error(`invalid identifier: ${identifier}`);
            }
          }
        }
        switch (release) {
          case "premajor":
            this.prerelease.length = 0;
            this.patch = 0;
            this.minor = 0;
            this.major++;
            this.inc("pre", identifier, identifierBase);
            break;
          case "preminor":
            this.prerelease.length = 0;
            this.patch = 0;
            this.minor++;
            this.inc("pre", identifier, identifierBase);
            break;
          case "prepatch":
            this.prerelease.length = 0;
            this.inc("patch", identifier, identifierBase);
            this.inc("pre", identifier, identifierBase);
            break;
          // If the input is a non-prerelease version, this acts the same as
          // prepatch.
          case "prerelease":
            if (this.prerelease.length === 0) {
              this.inc("patch", identifier, identifierBase);
            }
            this.inc("pre", identifier, identifierBase);
            break;
          case "release":
            if (this.prerelease.length === 0) {
              throw new Error(`version ${this.raw} is not a prerelease`);
            }
            this.prerelease.length = 0;
            break;
          case "major":
            if (this.minor !== 0 || this.patch !== 0 || this.prerelease.length === 0) {
              this.major++;
            }
            this.minor = 0;
            this.patch = 0;
            this.prerelease = [];
            break;
          case "minor":
            if (this.patch !== 0 || this.prerelease.length === 0) {
              this.minor++;
            }
            this.patch = 0;
            this.prerelease = [];
            break;
          case "patch":
            if (this.prerelease.length === 0) {
              this.patch++;
            }
            this.prerelease = [];
            break;
          // This probably shouldn't be used publicly.
          // 1.0.0 'pre' would become 1.0.0-0 which is the wrong direction.
          case "pre": {
            const base = Number(identifierBase) ? 1 : 0;
            if (this.prerelease.length === 0) {
              this.prerelease = [base];
            } else {
              let i = this.prerelease.length;
              while (--i >= 0) {
                if (typeof this.prerelease[i] === "number") {
                  this.prerelease[i]++;
                  i = -2;
                }
              }
              if (i === -1) {
                if (identifier === this.prerelease.join(".") && identifierBase === false) {
                  throw new Error("invalid increment argument: identifier already exists");
                }
                this.prerelease.push(base);
              }
            }
            if (identifier) {
              let prerelease2 = [identifier, base];
              if (identifierBase === false) {
                prerelease2 = [identifier];
              }
              if (isPrereleaseIdentifier(this.prerelease, identifier)) {
                const prereleaseBase = this.prerelease[identifier.split(".").length];
                if (isNaN(prereleaseBase)) {
                  this.prerelease = prerelease2;
                }
              } else {
                this.prerelease = prerelease2;
              }
            }
            break;
          }
          default:
            throw new Error(`invalid increment argument: ${release}`);
        }
        this.raw = this.format();
        if (this.build.length) {
          this.raw += `+${this.build.join(".")}`;
        }
        return this;
      }
    };
    module.exports = SemVer;
  }
});

// node_modules/semver/functions/parse.js
var require_parse = __commonJS({
  "node_modules/semver/functions/parse.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var parse = (version, options, throwErrors = false) => {
      if (version instanceof SemVer) {
        return version;
      }
      try {
        return new SemVer(version, options);
      } catch (er) {
        if (!throwErrors) {
          return null;
        }
        throw er;
      }
    };
    module.exports = parse;
  }
});

// node_modules/semver/functions/valid.js
var require_valid = __commonJS({
  "node_modules/semver/functions/valid.js"(exports, module) {
    "use strict";
    var parse = require_parse();
    var valid3 = (version, options) => {
      const v = parse(version, options);
      return v ? v.version : null;
    };
    module.exports = valid3;
  }
});

// node_modules/semver/functions/clean.js
var require_clean = __commonJS({
  "node_modules/semver/functions/clean.js"(exports, module) {
    "use strict";
    var parse = require_parse();
    var clean = (version, options) => {
      const s = parse(version.trim().replace(/^[=v]+/, ""), options);
      return s ? s.version : null;
    };
    module.exports = clean;
  }
});

// node_modules/semver/functions/inc.js
var require_inc = __commonJS({
  "node_modules/semver/functions/inc.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var inc = (version, release, options, identifier, identifierBase) => {
      if (typeof options === "string") {
        identifierBase = identifier;
        identifier = options;
        options = void 0;
      }
      try {
        return new SemVer(
          version instanceof SemVer ? version.version : version,
          options
        ).inc(release, identifier, identifierBase).version;
      } catch (er) {
        return null;
      }
    };
    module.exports = inc;
  }
});

// node_modules/semver/functions/diff.js
var require_diff = __commonJS({
  "node_modules/semver/functions/diff.js"(exports, module) {
    "use strict";
    var parse = require_parse();
    var diff = (version1, version2) => {
      const v1 = parse(version1, null, true);
      const v2 = parse(version2, null, true);
      const comparison = v1.compare(v2);
      if (comparison === 0) {
        return null;
      }
      const v1Higher = comparison > 0;
      const highVersion = v1Higher ? v1 : v2;
      const lowVersion = v1Higher ? v2 : v1;
      const highHasPre = !!highVersion.prerelease.length;
      const lowHasPre = !!lowVersion.prerelease.length;
      if (lowHasPre && !highHasPre) {
        if (!lowVersion.patch && !lowVersion.minor) {
          return "major";
        }
        if (lowVersion.compareMain(highVersion) === 0) {
          if (lowVersion.minor && !lowVersion.patch) {
            return "minor";
          }
          return "patch";
        }
      }
      const prefix = highHasPre ? "pre" : "";
      if (v1.major !== v2.major) {
        return prefix + "major";
      }
      if (v1.minor !== v2.minor) {
        return prefix + "minor";
      }
      if (v1.patch !== v2.patch) {
        return prefix + "patch";
      }
      return "prerelease";
    };
    module.exports = diff;
  }
});

// node_modules/semver/functions/major.js
var require_major = __commonJS({
  "node_modules/semver/functions/major.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var major = (a, loose) => new SemVer(a, loose).major;
    module.exports = major;
  }
});

// node_modules/semver/functions/minor.js
var require_minor = __commonJS({
  "node_modules/semver/functions/minor.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var minor = (a, loose) => new SemVer(a, loose).minor;
    module.exports = minor;
  }
});

// node_modules/semver/functions/patch.js
var require_patch = __commonJS({
  "node_modules/semver/functions/patch.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var patch = (a, loose) => new SemVer(a, loose).patch;
    module.exports = patch;
  }
});

// node_modules/semver/functions/prerelease.js
var require_prerelease = __commonJS({
  "node_modules/semver/functions/prerelease.js"(exports, module) {
    "use strict";
    var parse = require_parse();
    var prerelease2 = (version, options) => {
      const parsed = parse(version, options);
      return parsed && parsed.prerelease.length ? parsed.prerelease : null;
    };
    module.exports = prerelease2;
  }
});

// node_modules/semver/functions/compare.js
var require_compare = __commonJS({
  "node_modules/semver/functions/compare.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var compare2 = (a, b, loose) => new SemVer(a, loose).compare(new SemVer(b, loose));
    module.exports = compare2;
  }
});

// node_modules/semver/functions/rcompare.js
var require_rcompare = __commonJS({
  "node_modules/semver/functions/rcompare.js"(exports, module) {
    "use strict";
    var compare2 = require_compare();
    var rcompare2 = (a, b, loose) => compare2(b, a, loose);
    module.exports = rcompare2;
  }
});

// node_modules/semver/functions/compare-loose.js
var require_compare_loose = __commonJS({
  "node_modules/semver/functions/compare-loose.js"(exports, module) {
    "use strict";
    var compare2 = require_compare();
    var compareLoose = (a, b) => compare2(a, b, true);
    module.exports = compareLoose;
  }
});

// node_modules/semver/functions/compare-build.js
var require_compare_build = __commonJS({
  "node_modules/semver/functions/compare-build.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var compareBuild = (a, b, loose) => {
      const versionA = new SemVer(a, loose);
      const versionB = new SemVer(b, loose);
      return versionA.compare(versionB) || versionA.compareBuild(versionB);
    };
    module.exports = compareBuild;
  }
});

// node_modules/semver/functions/sort.js
var require_sort = __commonJS({
  "node_modules/semver/functions/sort.js"(exports, module) {
    "use strict";
    var compareBuild = require_compare_build();
    var sort = (list, loose) => list.sort((a, b) => compareBuild(a, b, loose));
    module.exports = sort;
  }
});

// node_modules/semver/functions/rsort.js
var require_rsort = __commonJS({
  "node_modules/semver/functions/rsort.js"(exports, module) {
    "use strict";
    var compareBuild = require_compare_build();
    var rsort = (list, loose) => list.sort((a, b) => compareBuild(b, a, loose));
    module.exports = rsort;
  }
});

// node_modules/semver/functions/gt.js
var require_gt = __commonJS({
  "node_modules/semver/functions/gt.js"(exports, module) {
    "use strict";
    var compare2 = require_compare();
    var gt2 = (a, b, loose) => compare2(a, b, loose) > 0;
    module.exports = gt2;
  }
});

// node_modules/semver/functions/lt.js
var require_lt = __commonJS({
  "node_modules/semver/functions/lt.js"(exports, module) {
    "use strict";
    var compare2 = require_compare();
    var lt2 = (a, b, loose) => compare2(a, b, loose) < 0;
    module.exports = lt2;
  }
});

// node_modules/semver/functions/eq.js
var require_eq = __commonJS({
  "node_modules/semver/functions/eq.js"(exports, module) {
    "use strict";
    var compare2 = require_compare();
    var eq = (a, b, loose) => compare2(a, b, loose) === 0;
    module.exports = eq;
  }
});

// node_modules/semver/functions/neq.js
var require_neq = __commonJS({
  "node_modules/semver/functions/neq.js"(exports, module) {
    "use strict";
    var compare2 = require_compare();
    var neq = (a, b, loose) => compare2(a, b, loose) !== 0;
    module.exports = neq;
  }
});

// node_modules/semver/functions/gte.js
var require_gte = __commonJS({
  "node_modules/semver/functions/gte.js"(exports, module) {
    "use strict";
    var compare2 = require_compare();
    var gte2 = (a, b, loose) => compare2(a, b, loose) >= 0;
    module.exports = gte2;
  }
});

// node_modules/semver/functions/lte.js
var require_lte = __commonJS({
  "node_modules/semver/functions/lte.js"(exports, module) {
    "use strict";
    var compare2 = require_compare();
    var lte2 = (a, b, loose) => compare2(a, b, loose) <= 0;
    module.exports = lte2;
  }
});

// node_modules/semver/functions/cmp.js
var require_cmp = __commonJS({
  "node_modules/semver/functions/cmp.js"(exports, module) {
    "use strict";
    var eq = require_eq();
    var neq = require_neq();
    var gt2 = require_gt();
    var gte2 = require_gte();
    var lt2 = require_lt();
    var lte2 = require_lte();
    var cmp = (a, op, b, loose) => {
      switch (op) {
        case "===":
          if (typeof a === "object") {
            a = a.version;
          }
          if (typeof b === "object") {
            b = b.version;
          }
          return a === b;
        case "!==":
          if (typeof a === "object") {
            a = a.version;
          }
          if (typeof b === "object") {
            b = b.version;
          }
          return a !== b;
        case "":
        case "=":
        case "==":
          return eq(a, b, loose);
        case "!=":
          return neq(a, b, loose);
        case ">":
          return gt2(a, b, loose);
        case ">=":
          return gte2(a, b, loose);
        case "<":
          return lt2(a, b, loose);
        case "<=":
          return lte2(a, b, loose);
        default:
          throw new TypeError(`Invalid operator: ${op}`);
      }
    };
    module.exports = cmp;
  }
});

// node_modules/semver/functions/coerce.js
var require_coerce = __commonJS({
  "node_modules/semver/functions/coerce.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var parse = require_parse();
    var { safeRe: re, t } = require_re();
    var coerce2 = (version, options) => {
      if (version instanceof SemVer) {
        return version;
      }
      if (typeof version === "number") {
        version = String(version);
      }
      if (typeof version !== "string") {
        return null;
      }
      options = options || {};
      let match = null;
      if (!options.rtl) {
        match = version.match(options.includePrerelease ? re[t.COERCEFULL] : re[t.COERCE]);
      } else {
        const coerceRtlRegex = options.includePrerelease ? re[t.COERCERTLFULL] : re[t.COERCERTL];
        let next;
        while ((next = coerceRtlRegex.exec(version)) && (!match || match.index + match[0].length !== version.length)) {
          if (!match || next.index + next[0].length !== match.index + match[0].length) {
            match = next;
          }
          coerceRtlRegex.lastIndex = next.index + next[1].length + next[2].length;
        }
        coerceRtlRegex.lastIndex = -1;
      }
      if (match === null) {
        return null;
      }
      const major = match[2];
      const minor = match[3] || "0";
      const patch = match[4] || "0";
      const prerelease2 = options.includePrerelease && match[5] ? `-${match[5]}` : "";
      const build = options.includePrerelease && match[6] ? `+${match[6]}` : "";
      return parse(`${major}.${minor}.${patch}${prerelease2}${build}`, options);
    };
    module.exports = coerce2;
  }
});

// node_modules/semver/functions/truncate.js
var require_truncate = __commonJS({
  "node_modules/semver/functions/truncate.js"(exports, module) {
    "use strict";
    var parse = require_parse();
    var constants = require_constants();
    var SemVer = require_semver();
    var truncate = (version, truncation, options) => {
      if (!constants.RELEASE_TYPES.includes(truncation)) {
        return null;
      }
      const clonedVersion = cloneInputVersion(version, options);
      return clonedVersion && doTruncation(clonedVersion, truncation);
    };
    var cloneInputVersion = (version, options) => {
      const versionStringToParse = version instanceof SemVer ? version.version : version;
      return parse(versionStringToParse, options);
    };
    var doTruncation = (version, truncation) => {
      if (isPrerelease(truncation)) {
        return version.version;
      }
      version.prerelease = [];
      switch (truncation) {
        case "major":
          version.minor = 0;
          version.patch = 0;
          break;
        case "minor":
          version.patch = 0;
          break;
      }
      return version.format();
    };
    var isPrerelease = (type) => {
      return type.startsWith("pre");
    };
    module.exports = truncate;
  }
});

// node_modules/semver/internal/lrucache.js
var require_lrucache = __commonJS({
  "node_modules/semver/internal/lrucache.js"(exports, module) {
    "use strict";
    var LRUCache = class {
      constructor() {
        this.max = 1e3;
        this.map = /* @__PURE__ */ new Map();
      }
      get(key) {
        const value = this.map.get(key);
        if (value === void 0) {
          return void 0;
        } else {
          this.map.delete(key);
          this.map.set(key, value);
          return value;
        }
      }
      delete(key) {
        return this.map.delete(key);
      }
      set(key, value) {
        const deleted = this.delete(key);
        if (!deleted && value !== void 0) {
          if (this.map.size >= this.max) {
            const firstKey = this.map.keys().next().value;
            this.delete(firstKey);
          }
          this.map.set(key, value);
        }
        return this;
      }
    };
    module.exports = LRUCache;
  }
});

// node_modules/semver/internal/trim-comparator-whitespace.js
var require_trim_comparator_whitespace = __commonJS({
  "node_modules/semver/internal/trim-comparator-whitespace.js"(exports, module) {
    "use strict";
    var {
      MAX_LENGTH,
      MAX_SAFE_BUILD_LENGTH,
      WHITESPACE_CHARACTERS
    } = require_constants();
    var whitespace = new Uint8Array(65536);
    for (const char of WHITESPACE_CHARACTERS) {
      whitespace[char.charCodeAt(0)] = 1;
    }
    var isWhitespace = (char) => char !== void 0 && whitespace[char.charCodeAt(0)] === 1;
    var isVersionPrefix = (char) => char === "v" || char === "=" || isWhitespace(char);
    var isDigit = (char) => char !== void 0 && char >= "0" && char <= "9";
    var isLetter = (char) => char !== void 0 && (char >= "a" && char <= "z" || char >= "A" && char <= "Z");
    var isIdentifierCharacter = (char) => isDigit(char) || isLetter(char) || char === "-";
    var isVersionStart = (char) => isDigit(char) || char === "x" || char === "X" || char === "*";
    var findDigitsEndIndex = (range, start, limit, digitRuns) => {
      if (!isDigit(range[start])) {
        return start;
      }
      if (start >= digitRuns.start && start < digitRuns.end) {
        return Math.min(start + limit, digitRuns.end);
      }
      if (start >= digitRuns.previousStart && start < digitRuns.previousEnd) {
        return Math.min(start + limit, digitRuns.previousEnd);
      }
      let end = start + 1;
      while (isDigit(range[end])) {
        end++;
      }
      digitRuns.previousStart = digitRuns.start;
      digitRuns.previousEnd = digitRuns.end;
      digitRuns.start = start;
      digitRuns.end = end;
      return Math.min(start + limit, end);
    };
    var findVersionNumberEndIndex = (range, start, loose, digitRuns) => {
      if (!loose && range[start] === "0") {
        return start + 1;
      }
      return findDigitsEndIndex(range, start, loose ? MAX_LENGTH : MAX_LENGTH + 1, digitRuns);
    };
    var findPrereleaseIdentifierEndIndex = (range, start, loose, digitRuns) => {
      const digitsEnd = findDigitsEndIndex(range, start, MAX_LENGTH, digitRuns);
      if (isLetter(range[digitsEnd]) || range[digitsEnd] === "-") {
        let end = digitsEnd + 1;
        const limit = end + MAX_SAFE_BUILD_LENGTH;
        while (end < limit && isIdentifierCharacter(range[end])) {
          end++;
        }
        return end;
      }
      return findVersionNumberEndIndex(range, start, loose, digitRuns);
    };
    var findPrereleaseEndIndex = (range, start, loose, digitRuns) => {
      const hyphen = range[start] === "-";
      if (!loose && !hyphen) {
        return start;
      }
      const identifierStart = start + (hyphen ? 1 : 0);
      let end = findPrereleaseIdentifierEndIndex(range, identifierStart, loose, digitRuns);
      if (end === identifierStart) {
        if (!loose || !hyphen) {
          return start;
        }
        end = findPrereleaseIdentifierEndIndex(range, start, loose, digitRuns);
      }
      while (range[end] === ".") {
        const next = findPrereleaseIdentifierEndIndex(range, end + 1, loose, digitRuns);
        if (next === end + 1) {
          break;
        }
        end = next;
      }
      return end;
    };
    var findBuildIdentifierEndIndex = (range, start) => {
      let end = start;
      while (end - start < MAX_SAFE_BUILD_LENGTH && isIdentifierCharacter(range[end])) {
        end++;
      }
      return end;
    };
    var findBuildEndIndex = (range, start) => {
      if (range[start] !== "+") {
        return start;
      }
      let end = findBuildIdentifierEndIndex(range, start + 1);
      if (end === start + 1) {
        return start;
      }
      while (range[end] === ".") {
        const next = findBuildIdentifierEndIndex(range, end + 1);
        if (next === end + 1) {
          break;
        }
        end = next;
      }
      return end;
    };
    var findLooseFullVersionEndIndex = (range, start, digitRuns) => {
      let end = start;
      for (let component = 0; component < 3; component++) {
        const next = findVersionNumberEndIndex(range, end, true, digitRuns);
        if (next === end) {
          return start;
        }
        end = next;
        if (component < 2) {
          if (range[end] !== ".") {
            return start;
          }
          end++;
        }
      }
      const prereleaseEnd = findPrereleaseEndIndex(range, end, true, digitRuns);
      return findBuildEndIndex(range, prereleaseEnd);
    };
    var findPartialVersionComponentEndIndex = (range, start, digitRuns) => {
      if (isDigit(range[start])) {
        return findVersionNumberEndIndex(range, start, false, digitRuns);
      }
      return isVersionStart(range[start]) ? start + 1 : start;
    };
    var findPartialVersionEndIndex = (range, start, digitRuns) => {
      let end = findPartialVersionComponentEndIndex(range, start, digitRuns);
      for (let component = 0; component < 2; component++) {
        if (range[end] !== ".") {
          return end;
        }
        const next = findPartialVersionComponentEndIndex(range, end + 1, digitRuns);
        if (next === end + 1) {
          return end;
        }
        end = next;
      }
      const prereleaseEnd = findPrereleaseEndIndex(range, end, false, digitRuns);
      return findBuildEndIndex(range, prereleaseEnd);
    };
    var findVersionEndIndex = (range, start, digitRuns) => {
      const fullVersionEnd = findLooseFullVersionEndIndex(range, start, digitRuns);
      return fullVersionEnd !== start ? fullVersionEnd : findPartialVersionEndIndex(range, start, digitRuns);
    };
    var findRemovableWhitespaceIndex = (range, matchStart) => {
      let position = matchStart;
      if (isWhitespace(range[position])) {
        position++;
      }
      if (range[position] === "<" || range[position] === ">") {
        position++;
      }
      if (range[position] === "=") {
        position++;
      }
      return isWhitespace(range[position]) ? position : -1;
    };
    var trimComparatorWhitespace = (range) => {
      let result = "";
      let copyFrom = 0;
      let cursor = 0;
      const digitRuns = { start: -1, end: -1, previousStart: -1, previousEnd: -1 };
      while (cursor < range.length) {
        const matchStart = cursor;
        if (range[cursor] === "<" || range[cursor] === ">") {
          cursor++;
        } else if (!isVersionPrefix(range[cursor]) && !isVersionStart(range[cursor])) {
          cursor++;
          continue;
        }
        while (cursor < range.length && isVersionPrefix(range[cursor])) {
          cursor++;
        }
        if (!isVersionStart(range[cursor])) {
          continue;
        }
        const whitespacePosition = findRemovableWhitespaceIndex(range, matchStart);
        if (whitespacePosition !== -1) {
          result += range.slice(copyFrom, whitespacePosition);
          copyFrom = whitespacePosition + 1;
        }
        cursor = findVersionEndIndex(range, cursor, digitRuns);
      }
      return result + range.slice(copyFrom);
    };
    module.exports = trimComparatorWhitespace;
  }
});

// node_modules/semver/classes/range.js
var require_range = __commonJS({
  "node_modules/semver/classes/range.js"(exports, module) {
    "use strict";
    var SPACE_CHARACTERS = /\s+/g;
    var Range = class _Range {
      constructor(range, options) {
        options = parseOptions(options);
        if (range instanceof _Range) {
          if (range.loose === !!options.loose && range.includePrerelease === !!options.includePrerelease) {
            return range;
          } else {
            return new _Range(range.raw, options);
          }
        }
        if (range instanceof Comparator) {
          this.raw = range.value;
          this.set = [[range]];
          this.formatted = void 0;
          return this;
        }
        this.options = options;
        this.loose = !!options.loose;
        this.includePrerelease = !!options.includePrerelease;
        this.raw = range.trim().replace(SPACE_CHARACTERS, " ");
        this.set = this.raw.split("||").map((r) => this.parseRange(r.trim())).filter((c) => c.length);
        if (!this.set.length) {
          throw new TypeError(`Invalid SemVer Range: ${this.raw}`);
        }
        if (this.set.length > 1) {
          const first = this.set[0];
          this.set = this.set.filter((c) => !isNullSet(c[0]));
          if (this.set.length === 0) {
            this.set = [first];
          } else if (this.set.length > 1) {
            for (const c of this.set) {
              if (c.length === 1 && isAny(c[0])) {
                this.set = [c];
                break;
              }
            }
          }
        }
        this.formatted = void 0;
      }
      get range() {
        if (this.formatted === void 0) {
          this.formatted = "";
          for (let i = 0; i < this.set.length; i++) {
            if (i > 0) {
              this.formatted += "||";
            }
            const comps = this.set[i];
            for (let k = 0; k < comps.length; k++) {
              if (k > 0) {
                this.formatted += " ";
              }
              this.formatted += comps[k].toString().trim();
            }
          }
        }
        return this.formatted;
      }
      format() {
        return this.range;
      }
      toString() {
        return this.range;
      }
      parseRange(range) {
        range = range.replace(BUILDSTRIPRE, "");
        const memoOpts = (this.options.includePrerelease && FLAG_INCLUDE_PRERELEASE) | (this.options.loose && FLAG_LOOSE);
        const memoKey = memoOpts + ":" + range;
        const cached = cache.get(memoKey);
        if (cached) {
          return cached;
        }
        const loose = this.options.loose;
        const hr = loose ? re[t.HYPHENRANGELOOSE] : re[t.HYPHENRANGE];
        range = range.replace(hr, hyphenReplace(this.options.includePrerelease));
        debug("hyphen replace", range);
        range = trimComparatorWhitespace(range);
        debug("comparator trim", range);
        range = range.replace(re[t.TILDETRIM], tildeTrimReplace);
        debug("tilde trim", range);
        range = range.replace(re[t.CARETTRIM], caretTrimReplace);
        debug("caret trim", range);
        let rangeList = range.split(" ").map((comp) => parseComparator(comp, this.options)).join(" ").split(/\s+/).map((comp) => replaceGTE0(comp, this.options));
        if (loose) {
          rangeList = rangeList.filter((comp) => {
            debug("loose invalid filter", comp, this.options);
            return !!comp.match(re[t.COMPARATORLOOSE]);
          });
        }
        debug("range list", rangeList);
        const rangeMap = /* @__PURE__ */ new Map();
        const comparators = rangeList.map((comp) => new Comparator(comp, this.options));
        for (const comp of comparators) {
          if (isNullSet(comp)) {
            return [comp];
          }
          rangeMap.set(comp.value, comp);
        }
        if (rangeMap.size > 1 && rangeMap.has("")) {
          rangeMap.delete("");
        }
        const result = [...rangeMap.values()];
        cache.set(memoKey, result);
        return result;
      }
      intersects(range, options) {
        if (!(range instanceof _Range)) {
          throw new TypeError("a Range is required");
        }
        return this.set.some((thisComparators) => {
          return isSatisfiable(thisComparators, options) && range.set.some((rangeComparators) => {
            return isSatisfiable(rangeComparators, options) && thisComparators.every((thisComparator) => {
              return rangeComparators.every((rangeComparator) => {
                return thisComparator.intersects(rangeComparator, options);
              });
            });
          });
        });
      }
      // if ANY of the sets match ALL of its comparators, then pass
      test(version) {
        if (!version) {
          return false;
        }
        if (typeof version === "string") {
          try {
            version = new SemVer(version, this.options);
          } catch (er) {
            return false;
          }
        }
        for (let i = 0; i < this.set.length; i++) {
          if (testSet(this.set[i], version, this.options)) {
            return true;
          }
        }
        return false;
      }
    };
    module.exports = Range;
    var LRU = require_lrucache();
    var cache = new LRU();
    var parseOptions = require_parse_options();
    var Comparator = require_comparator();
    var debug = require_debug();
    var SemVer = require_semver();
    var trimComparatorWhitespace = require_trim_comparator_whitespace();
    var {
      safeRe: re,
      src,
      t,
      tildeTrimReplace,
      caretTrimReplace
    } = require_re();
    var { FLAG_INCLUDE_PRERELEASE, FLAG_LOOSE } = require_constants();
    var BUILDSTRIPRE = new RegExp(src[t.BUILD], "g");
    var isNullSet = (c) => c.value === "<0.0.0-0";
    var isAny = (c) => c.value === "";
    var isSatisfiable = (comparators, options) => {
      let result = true;
      const remainingComparators = comparators.slice();
      let testComparator = remainingComparators.pop();
      while (result && remainingComparators.length) {
        result = remainingComparators.every((otherComparator) => {
          return testComparator.intersects(otherComparator, options);
        });
        testComparator = remainingComparators.pop();
      }
      return result;
    };
    var parseComparator = (comp, options) => {
      comp = comp.replace(re[t.BUILD], "");
      debug("comp", comp, options);
      comp = replaceCarets(comp, options);
      debug("caret", comp);
      comp = replaceTildes(comp, options);
      debug("tildes", comp);
      comp = replaceXRanges(comp, options);
      debug("xrange", comp);
      comp = replaceStars(comp, options);
      debug("stars", comp);
      return comp;
    };
    var isX = (id) => !id || id.toLowerCase() === "x" || id === "*";
    var invalidXRangeOrder = (M, m, p) => isX(M) && !isX(m) || isX(m) && p && !isX(p);
    var replaceTildes = (comp, options) => {
      return comp.trim().split(/\s+/).map((c) => replaceTilde(c, options)).join(" ");
    };
    var replaceTilde = (comp, options) => {
      const r = options.loose ? re[t.TILDELOOSE] : re[t.TILDE];
      const z = options.includePrerelease ? "-0" : "";
      return comp.replace(r, (_, M, m, p, pr) => {
        debug("tilde", comp, _, M, m, p, pr);
        let ret;
        if (isX(M)) {
          ret = "";
        } else if (isX(m)) {
          ret = `>=${M}.0.0${z} <${+M + 1}.0.0-0`;
        } else if (isX(p)) {
          ret = `>=${M}.${m}.0${z} <${M}.${+m + 1}.0-0`;
        } else if (pr) {
          debug("replaceTilde pr", pr);
          ret = `>=${M}.${m}.${p}-${pr} <${M}.${+m + 1}.0-0`;
        } else {
          ret = `>=${M}.${m}.${p} <${M}.${+m + 1}.0-0`;
        }
        debug("tilde return", ret);
        return ret;
      });
    };
    var replaceCarets = (comp, options) => {
      return comp.trim().split(/\s+/).map((c) => replaceCaret(c, options)).join(" ");
    };
    var replaceCaret = (comp, options) => {
      debug("caret", comp, options);
      const r = options.loose ? re[t.CARETLOOSE] : re[t.CARET];
      const z = options.includePrerelease ? "-0" : "";
      return comp.replace(r, (_, M, m, p, pr) => {
        debug("caret", comp, _, M, m, p, pr);
        let ret;
        if (isX(M)) {
          ret = "";
        } else if (isX(m)) {
          ret = `>=${M}.0.0${z} <${+M + 1}.0.0-0`;
        } else if (isX(p)) {
          if (M === "0") {
            ret = `>=${M}.${m}.0${z} <${M}.${+m + 1}.0-0`;
          } else {
            ret = `>=${M}.${m}.0${z} <${+M + 1}.0.0-0`;
          }
        } else if (pr) {
          debug("replaceCaret pr", pr);
          if (M === "0") {
            if (m === "0") {
              ret = `>=${M}.${m}.${p}-${pr} <${M}.${m}.${+p + 1}-0`;
            } else {
              ret = `>=${M}.${m}.${p}-${pr} <${M}.${+m + 1}.0-0`;
            }
          } else {
            ret = `>=${M}.${m}.${p}-${pr} <${+M + 1}.0.0-0`;
          }
        } else {
          debug("no pr");
          if (M === "0") {
            if (m === "0") {
              ret = `>=${M}.${m}.${p} <${M}.${m}.${+p + 1}-0`;
            } else {
              ret = `>=${M}.${m}.${p} <${M}.${+m + 1}.0-0`;
            }
          } else {
            ret = `>=${M}.${m}.${p} <${+M + 1}.0.0-0`;
          }
        }
        debug("caret return", ret);
        return ret;
      });
    };
    var replaceXRanges = (comp, options) => {
      debug("replaceXRanges", comp, options);
      return comp.split(/\s+/).map((c) => replaceXRange(c, options)).join(" ");
    };
    var replaceXRange = (comp, options) => {
      comp = comp.trim();
      const r = options.loose ? re[t.XRANGELOOSE] : re[t.XRANGE];
      return comp.replace(r, (ret, gtlt, M, m, p, pr) => {
        debug("xRange", comp, ret, gtlt, M, m, p, pr);
        if (invalidXRangeOrder(M, m, p)) {
          return comp;
        }
        const xM = isX(M);
        const xm = xM || isX(m);
        const xp = xm || isX(p);
        const anyX = xp;
        if (gtlt === "=" && anyX) {
          gtlt = "";
        }
        pr = options.includePrerelease ? "-0" : "";
        if (xM) {
          if (gtlt === ">" || gtlt === "<") {
            ret = "<0.0.0-0";
          } else {
            ret = "*";
          }
        } else if (gtlt && anyX) {
          if (xm) {
            m = 0;
          }
          p = 0;
          if (gtlt === ">") {
            gtlt = ">=";
            if (xm) {
              M = +M + 1;
              m = 0;
              p = 0;
            } else {
              m = +m + 1;
              p = 0;
            }
          } else if (gtlt === "<=") {
            gtlt = "<";
            if (xm) {
              M = +M + 1;
            } else {
              m = +m + 1;
            }
          }
          if (gtlt === "<") {
            pr = "-0";
          }
          ret = `${gtlt + M}.${m}.${p}${pr}`;
        } else if (xm) {
          ret = `>=${M}.0.0${pr} <${+M + 1}.0.0-0`;
        } else if (xp) {
          ret = `>=${M}.${m}.0${pr} <${M}.${+m + 1}.0-0`;
        }
        debug("xRange return", ret);
        return ret;
      });
    };
    var replaceStars = (comp, options) => {
      debug("replaceStars", comp, options);
      return comp.trim().replace(re[t.STAR], "");
    };
    var replaceGTE0 = (comp, options) => {
      debug("replaceGTE0", comp, options);
      return comp.trim().replace(re[options.includePrerelease ? t.GTE0PRE : t.GTE0], "");
    };
    var hyphenReplace = (incPr) => ($0, from, fM, fm, fp, fpr, fb, to, tM, tm, tp, tpr) => {
      if (isX(fM)) {
        from = "";
      } else if (isX(fm)) {
        from = `>=${fM}.0.0${incPr ? "-0" : ""}`;
      } else if (isX(fp)) {
        from = `>=${fM}.${fm}.0${incPr ? "-0" : ""}`;
      } else if (fpr) {
        from = `>=${from}`;
      } else {
        from = `>=${from}${incPr ? "-0" : ""}`;
      }
      if (isX(tM)) {
        to = "";
      } else if (isX(tm)) {
        to = `<${+tM + 1}.0.0-0`;
      } else if (isX(tp)) {
        to = `<${tM}.${+tm + 1}.0-0`;
      } else if (tpr) {
        to = `<=${tM}.${tm}.${tp}-${tpr}`;
      } else if (incPr) {
        to = `<${tM}.${tm}.${+tp + 1}-0`;
      } else {
        to = `<=${to}`;
      }
      return `${from} ${to}`.trim();
    };
    var testSet = (set, version, options) => {
      for (let i = 0; i < set.length; i++) {
        if (!set[i].test(version)) {
          return false;
        }
      }
      if (version.prerelease.length && !options.includePrerelease) {
        for (let i = 0; i < set.length; i++) {
          debug(set[i].semver);
          if (set[i].semver === Comparator.ANY) {
            continue;
          }
          if (set[i].semver.prerelease.length > 0) {
            const allowed = set[i].semver;
            if (allowed.major === version.major && allowed.minor === version.minor && allowed.patch === version.patch) {
              return true;
            }
          }
        }
        return false;
      }
      return true;
    };
  }
});

// node_modules/semver/classes/comparator.js
var require_comparator = __commonJS({
  "node_modules/semver/classes/comparator.js"(exports, module) {
    "use strict";
    var ANY = Symbol("SemVer ANY");
    var Comparator = class _Comparator {
      static get ANY() {
        return ANY;
      }
      constructor(comp, options) {
        options = parseOptions(options);
        if (comp instanceof _Comparator) {
          if (comp.loose === !!options.loose) {
            return comp;
          } else {
            comp = comp.value;
          }
        }
        comp = comp.trim().split(/\s+/).join(" ");
        debug("comparator", comp, options);
        this.options = options;
        this.loose = !!options.loose;
        this.parse(comp);
        if (this.semver === ANY) {
          this.value = "";
        } else {
          this.value = this.operator + this.semver.version;
        }
        debug("comp", this);
      }
      parse(comp) {
        const r = this.options.loose ? re[t.COMPARATORLOOSE] : re[t.COMPARATOR];
        const m = comp.match(r);
        if (!m) {
          throw new TypeError(`Invalid comparator: ${comp}`);
        }
        this.operator = m[1] !== void 0 ? m[1] : "";
        if (this.operator === "=") {
          this.operator = "";
        }
        if (!m[2]) {
          this.semver = ANY;
        } else {
          this.semver = new SemVer(m[2], this.options.loose);
        }
      }
      toString() {
        return this.value;
      }
      test(version) {
        debug("Comparator.test", version, this.options.loose);
        if (this.semver === ANY || version === ANY) {
          return true;
        }
        if (typeof version === "string") {
          try {
            version = new SemVer(version, this.options);
          } catch (er) {
            return false;
          }
        }
        return cmp(version, this.operator, this.semver, this.options);
      }
      intersects(comp, options) {
        if (!(comp instanceof _Comparator)) {
          throw new TypeError("a Comparator is required");
        }
        if (this.operator === "") {
          if (this.value === "") {
            return true;
          }
          return new Range(comp.value, options).test(this.value);
        } else if (comp.operator === "") {
          if (comp.value === "") {
            return true;
          }
          return new Range(this.value, options).test(comp.semver);
        }
        options = parseOptions(options);
        if (options.includePrerelease && (this.value === "<0.0.0-0" || comp.value === "<0.0.0-0")) {
          return false;
        }
        if (!options.includePrerelease && (this.value.startsWith("<0.0.0") || comp.value.startsWith("<0.0.0"))) {
          return false;
        }
        if (this.operator.startsWith(">") && comp.operator.startsWith(">")) {
          return true;
        }
        if (this.operator.startsWith("<") && comp.operator.startsWith("<")) {
          return true;
        }
        if (this.semver.version === comp.semver.version && this.operator.includes("=") && comp.operator.includes("=")) {
          return true;
        }
        if (cmp(this.semver, "<", comp.semver, options) && this.operator.startsWith(">") && comp.operator.startsWith("<")) {
          return true;
        }
        if (cmp(this.semver, ">", comp.semver, options) && this.operator.startsWith("<") && comp.operator.startsWith(">")) {
          return true;
        }
        return false;
      }
    };
    module.exports = Comparator;
    var parseOptions = require_parse_options();
    var { safeRe: re, t } = require_re();
    var cmp = require_cmp();
    var debug = require_debug();
    var SemVer = require_semver();
    var Range = require_range();
  }
});

// node_modules/semver/functions/satisfies.js
var require_satisfies = __commonJS({
  "node_modules/semver/functions/satisfies.js"(exports, module) {
    "use strict";
    var Range = require_range();
    var satisfies = (version, range, options) => {
      try {
        range = new Range(range, options);
      } catch (er) {
        return false;
      }
      return range.test(version);
    };
    module.exports = satisfies;
  }
});

// node_modules/semver/ranges/to-comparators.js
var require_to_comparators = __commonJS({
  "node_modules/semver/ranges/to-comparators.js"(exports, module) {
    "use strict";
    var Range = require_range();
    var toComparators = (range, options) => new Range(range, options).set.map((comp) => comp.map((c) => c.value).join(" ").trim().split(" "));
    module.exports = toComparators;
  }
});

// node_modules/semver/ranges/max-satisfying.js
var require_max_satisfying = __commonJS({
  "node_modules/semver/ranges/max-satisfying.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var Range = require_range();
    var maxSatisfying2 = (versions, range, options) => {
      let max = null;
      let maxSV = null;
      let rangeObj = null;
      try {
        rangeObj = new Range(range, options);
      } catch (er) {
        return null;
      }
      versions.forEach((v) => {
        if (rangeObj.test(v)) {
          if (!max || maxSV.compare(v) === -1) {
            max = v;
            maxSV = new SemVer(max, options);
          }
        }
      });
      return max;
    };
    module.exports = maxSatisfying2;
  }
});

// node_modules/semver/ranges/min-satisfying.js
var require_min_satisfying = __commonJS({
  "node_modules/semver/ranges/min-satisfying.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var Range = require_range();
    var minSatisfying = (versions, range, options) => {
      let min = null;
      let minSV = null;
      let rangeObj = null;
      try {
        rangeObj = new Range(range, options);
      } catch (er) {
        return null;
      }
      versions.forEach((v) => {
        if (rangeObj.test(v)) {
          if (!min || minSV.compare(v) === 1) {
            min = v;
            minSV = new SemVer(min, options);
          }
        }
      });
      return min;
    };
    module.exports = minSatisfying;
  }
});

// node_modules/semver/ranges/min-version.js
var require_min_version = __commonJS({
  "node_modules/semver/ranges/min-version.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var Range = require_range();
    var gt2 = require_gt();
    var minVersion = (range, loose) => {
      range = new Range(range, loose);
      let minver = new SemVer("0.0.0");
      if (range.test(minver)) {
        return minver;
      }
      minver = new SemVer("0.0.0-0");
      if (range.test(minver)) {
        return minver;
      }
      minver = null;
      for (let i = 0; i < range.set.length; ++i) {
        const comparators = range.set[i];
        let setMin = null;
        comparators.forEach((comparator) => {
          const compver = new SemVer(comparator.semver.version);
          switch (comparator.operator) {
            case ">":
              if (compver.prerelease.length === 0) {
                compver.patch++;
              } else {
                compver.prerelease.push(0);
              }
              compver.raw = compver.format();
            /* fallthrough */
            case "":
            case ">=":
              if (!setMin || gt2(compver, setMin)) {
                setMin = compver;
              }
              break;
            case "<":
            case "<=":
              break;
            /* istanbul ignore next */
            default:
              throw new Error(`Unexpected operation: ${comparator.operator}`);
          }
        });
        if (setMin && (!minver || gt2(minver, setMin))) {
          minver = setMin;
        }
      }
      if (minver && range.test(minver)) {
        return minver;
      }
      return null;
    };
    module.exports = minVersion;
  }
});

// node_modules/semver/ranges/valid.js
var require_valid2 = __commonJS({
  "node_modules/semver/ranges/valid.js"(exports, module) {
    "use strict";
    var Range = require_range();
    var validRange = (range, options) => {
      try {
        return new Range(range, options).range || "*";
      } catch (er) {
        return null;
      }
    };
    module.exports = validRange;
  }
});

// node_modules/semver/ranges/outside.js
var require_outside = __commonJS({
  "node_modules/semver/ranges/outside.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var Comparator = require_comparator();
    var { ANY } = Comparator;
    var Range = require_range();
    var satisfies = require_satisfies();
    var gt2 = require_gt();
    var lt2 = require_lt();
    var lte2 = require_lte();
    var gte2 = require_gte();
    var outside = (version, range, hilo, options) => {
      version = new SemVer(version, options);
      range = new Range(range, options);
      let gtfn, ltefn, ltfn, comp, ecomp;
      switch (hilo) {
        case ">":
          gtfn = gt2;
          ltefn = lte2;
          ltfn = lt2;
          comp = ">";
          ecomp = ">=";
          break;
        case "<":
          gtfn = lt2;
          ltefn = gte2;
          ltfn = gt2;
          comp = "<";
          ecomp = "<=";
          break;
        default:
          throw new TypeError('Must provide a hilo val of "<" or ">"');
      }
      if (satisfies(version, range, options)) {
        return false;
      }
      for (let i = 0; i < range.set.length; ++i) {
        const comparators = range.set[i];
        let high = null;
        let low = null;
        comparators.forEach((comparator) => {
          if (comparator.semver === ANY) {
            comparator = new Comparator(">=0.0.0");
          }
          high = high || comparator;
          low = low || comparator;
          if (gtfn(comparator.semver, high.semver, options)) {
            high = comparator;
          } else if (ltfn(comparator.semver, low.semver, options)) {
            low = comparator;
          }
        });
        if (high.operator === comp || high.operator === ecomp) {
          return false;
        }
        if ((!low.operator || low.operator === comp) && ltefn(version, low.semver)) {
          return false;
        } else if (low.operator === ecomp && ltfn(version, low.semver)) {
          return false;
        }
      }
      return true;
    };
    module.exports = outside;
  }
});

// node_modules/semver/ranges/gtr.js
var require_gtr = __commonJS({
  "node_modules/semver/ranges/gtr.js"(exports, module) {
    "use strict";
    var outside = require_outside();
    var gtr = (version, range, options) => outside(version, range, ">", options);
    module.exports = gtr;
  }
});

// node_modules/semver/ranges/ltr.js
var require_ltr = __commonJS({
  "node_modules/semver/ranges/ltr.js"(exports, module) {
    "use strict";
    var outside = require_outside();
    var ltr = (version, range, options) => outside(version, range, "<", options);
    module.exports = ltr;
  }
});

// node_modules/semver/ranges/intersects.js
var require_intersects = __commonJS({
  "node_modules/semver/ranges/intersects.js"(exports, module) {
    "use strict";
    var Range = require_range();
    var intersects = (r1, r2, options) => {
      r1 = new Range(r1, options);
      r2 = new Range(r2, options);
      return r1.intersects(r2, options);
    };
    module.exports = intersects;
  }
});

// node_modules/semver/ranges/simplify.js
var require_simplify = __commonJS({
  "node_modules/semver/ranges/simplify.js"(exports, module) {
    "use strict";
    var satisfies = require_satisfies();
    var compare2 = require_compare();
    module.exports = (versions, range, options) => {
      const set = [];
      let first = null;
      let prev = null;
      const v = versions.sort((a, b) => compare2(a, b, options));
      for (const version of v) {
        const included = satisfies(version, range, options);
        if (included) {
          prev = version;
          if (!first) {
            first = version;
          }
        } else {
          if (prev) {
            set.push([first, prev]);
          }
          prev = null;
          first = null;
        }
      }
      if (first) {
        set.push([first, null]);
      }
      const ranges = [];
      for (const [min, max] of set) {
        if (min === max) {
          ranges.push(min);
        } else if (!max && min === v[0]) {
          ranges.push("*");
        } else if (!max) {
          ranges.push(`>=${min}`);
        } else if (min === v[0]) {
          ranges.push(`<=${max}`);
        } else {
          ranges.push(`${min} - ${max}`);
        }
      }
      const simplified = ranges.join(" || ");
      const original = typeof range.raw === "string" ? range.raw : String(range);
      return simplified.length < original.length ? simplified : range;
    };
  }
});

// node_modules/semver/ranges/subset.js
var require_subset = __commonJS({
  "node_modules/semver/ranges/subset.js"(exports, module) {
    "use strict";
    var Range = require_range();
    var Comparator = require_comparator();
    var { ANY } = Comparator;
    var satisfies = require_satisfies();
    var compare2 = require_compare();
    var subset = (sub, dom, options = {}) => {
      if (sub === dom) {
        return true;
      }
      sub = new Range(sub, options);
      dom = new Range(dom, options);
      let sawNonNull = false;
      OUTER: for (const simpleSub of sub.set) {
        for (const simpleDom of dom.set) {
          const isSub = simpleSubset(simpleSub, simpleDom, options);
          sawNonNull = sawNonNull || isSub !== null;
          if (isSub) {
            continue OUTER;
          }
        }
        if (sawNonNull) {
          return false;
        }
      }
      return true;
    };
    var minimumVersionWithPreRelease = [new Comparator(">=0.0.0-0")];
    var minimumVersion = [new Comparator(">=0.0.0")];
    var simpleSubset = (sub, dom, options) => {
      if (sub === dom) {
        return true;
      }
      if (sub.length === 1 && sub[0].semver === ANY) {
        if (dom.length === 1 && dom[0].semver === ANY) {
          return true;
        } else if (options.includePrerelease) {
          sub = minimumVersionWithPreRelease;
        } else {
          sub = minimumVersion;
        }
      }
      if (dom.length === 1 && dom[0].semver === ANY) {
        if (options.includePrerelease) {
          return true;
        } else {
          dom = minimumVersion;
        }
      }
      const eqSet = /* @__PURE__ */ new Set();
      let gt2, lt2;
      for (const c of sub) {
        if (c.operator === ">" || c.operator === ">=") {
          gt2 = higherGT(gt2, c, options);
        } else if (c.operator === "<" || c.operator === "<=") {
          lt2 = lowerLT(lt2, c, options);
        } else {
          eqSet.add(c.semver);
        }
      }
      if (eqSet.size > 1) {
        return null;
      }
      let gtltComp;
      if (gt2 && lt2) {
        gtltComp = compare2(gt2.semver, lt2.semver, options);
        if (gtltComp > 0) {
          return null;
        } else if (gtltComp === 0 && (gt2.operator !== ">=" || lt2.operator !== "<=")) {
          return null;
        }
      }
      for (const eq of eqSet) {
        if (gt2 && !satisfies(eq, String(gt2), options)) {
          return null;
        }
        if (lt2 && !satisfies(eq, String(lt2), options)) {
          return null;
        }
        for (const c of dom) {
          if (!satisfies(eq, String(c), options)) {
            return false;
          }
        }
        return true;
      }
      let higher, lower;
      let hasDomLT, hasDomGT;
      let needDomLTPre = lt2 && !options.includePrerelease && lt2.semver.prerelease.length ? lt2.semver : false;
      let needDomGTPre = gt2 && !options.includePrerelease && gt2.semver.prerelease.length ? gt2.semver : false;
      if (needDomLTPre && needDomLTPre.prerelease.length === 1 && lt2.operator === "<" && needDomLTPre.prerelease[0] === 0) {
        needDomLTPre = false;
      }
      for (const c of dom) {
        hasDomGT = hasDomGT || c.operator === ">" || c.operator === ">=";
        hasDomLT = hasDomLT || c.operator === "<" || c.operator === "<=";
        if (gt2) {
          if (needDomGTPre) {
            if (c.semver.prerelease && c.semver.prerelease.length && c.semver.major === needDomGTPre.major && c.semver.minor === needDomGTPre.minor && c.semver.patch === needDomGTPre.patch) {
              needDomGTPre = false;
            }
          }
          if (c.operator === ">" || c.operator === ">=") {
            higher = higherGT(gt2, c, options);
            if (higher === c && higher !== gt2) {
              return false;
            }
          } else if (gt2.operator === ">=" && !c.test(gt2.semver)) {
            return false;
          }
        }
        if (lt2) {
          if (needDomLTPre) {
            if (c.semver.prerelease && c.semver.prerelease.length && c.semver.major === needDomLTPre.major && c.semver.minor === needDomLTPre.minor && c.semver.patch === needDomLTPre.patch) {
              needDomLTPre = false;
            }
          }
          if (c.operator === "<" || c.operator === "<=") {
            lower = lowerLT(lt2, c, options);
            if (lower === c && lower !== lt2) {
              return false;
            }
          } else if (lt2.operator === "<=" && !c.test(lt2.semver)) {
            return false;
          }
        }
        if (!c.operator && (lt2 || gt2) && gtltComp !== 0) {
          return false;
        }
      }
      if (gt2 && hasDomLT && !lt2 && gtltComp !== 0) {
        return false;
      }
      if (lt2 && hasDomGT && !gt2 && gtltComp !== 0) {
        return false;
      }
      if (needDomGTPre || needDomLTPre) {
        return false;
      }
      return true;
    };
    var higherGT = (a, b, options) => {
      if (!a) {
        return b;
      }
      const comp = compare2(a.semver, b.semver, options);
      return comp > 0 ? a : comp < 0 ? b : b.operator === ">" && a.operator === ">=" ? b : a;
    };
    var lowerLT = (a, b, options) => {
      if (!a) {
        return b;
      }
      const comp = compare2(a.semver, b.semver, options);
      return comp < 0 ? a : comp > 0 ? b : b.operator === "<" && a.operator === "<=" ? b : a;
    };
    module.exports = subset;
  }
});

// node_modules/semver/index.js
var require_semver2 = __commonJS({
  "node_modules/semver/index.js"(exports, module) {
    "use strict";
    var internalRe = require_re();
    var constants = require_constants();
    var SemVer = require_semver();
    var identifiers = require_identifiers();
    var parse = require_parse();
    var valid3 = require_valid();
    var clean = require_clean();
    var inc = require_inc();
    var diff = require_diff();
    var major = require_major();
    var minor = require_minor();
    var patch = require_patch();
    var prerelease2 = require_prerelease();
    var compare2 = require_compare();
    var rcompare2 = require_rcompare();
    var compareLoose = require_compare_loose();
    var compareBuild = require_compare_build();
    var sort = require_sort();
    var rsort = require_rsort();
    var gt2 = require_gt();
    var lt2 = require_lt();
    var eq = require_eq();
    var neq = require_neq();
    var gte2 = require_gte();
    var lte2 = require_lte();
    var cmp = require_cmp();
    var coerce2 = require_coerce();
    var truncate = require_truncate();
    var Comparator = require_comparator();
    var Range = require_range();
    var satisfies = require_satisfies();
    var toComparators = require_to_comparators();
    var maxSatisfying2 = require_max_satisfying();
    var minSatisfying = require_min_satisfying();
    var minVersion = require_min_version();
    var validRange = require_valid2();
    var outside = require_outside();
    var gtr = require_gtr();
    var ltr = require_ltr();
    var intersects = require_intersects();
    var simplifyRange = require_simplify();
    var subset = require_subset();
    module.exports = {
      parse,
      valid: valid3,
      clean,
      inc,
      diff,
      major,
      minor,
      patch,
      prerelease: prerelease2,
      compare: compare2,
      rcompare: rcompare2,
      compareLoose,
      compareBuild,
      sort,
      rsort,
      gt: gt2,
      lt: lt2,
      eq,
      neq,
      gte: gte2,
      lte: lte2,
      cmp,
      coerce: coerce2,
      truncate,
      Comparator,
      Range,
      satisfies,
      toComparators,
      maxSatisfying: maxSatisfying2,
      minSatisfying,
      minVersion,
      validRange,
      outside,
      gtr,
      ltr,
      intersects,
      simplifyRange,
      subset,
      SemVer,
      re: internalRe.re,
      src: internalRe.src,
      tokens: internalRe.t,
      SEMVER_SPEC_VERSION: constants.SEMVER_SPEC_VERSION,
      RELEASE_TYPES: constants.RELEASE_TYPES,
      compareIdentifiers: identifiers.compareIdentifiers,
      rcompareIdentifiers: identifiers.rcompareIdentifiers
    };
  }
});

// packages/cli/src/main.ts
import { access as access2, readFile as readFile3 } from "node:fs/promises";
import { dirname as dirname2, resolve as resolve3 } from "node:path";

// packages/core/src/parse/ansi-c.ts
var SIMPLE = {
  a: "\x07",
  b: "\b",
  e: "\x1B",
  E: "\x1B",
  f: "\f",
  n: "\n",
  r: "\r",
  t: "	",
  v: "\v",
  "\\": "\\",
  "'": "'",
  '"': '"',
  "?": "?"
};
function opensAnsiC(text, at) {
  return text[at] === "$" && text[at + 1] === "'";
}
function ansiCEnd(text, quoteAt) {
  for (let i = quoteAt + 1; i < text.length; i++) {
    if (text[i] === "\\") i++;
    else if (text[i] === "'") return i;
  }
  return -1;
}
function decodeAnsiC(body) {
  return body.replace(
    /\\(?:([0-7]{1,3})|x([0-9a-fA-F]{1,2})|u([0-9a-fA-F]{1,4})|U([0-9a-fA-F]{1,8})|(.))/gs,
    (whole, oct, hex, u4, u8, ch) => {
      if (oct !== void 0) return String.fromCharCode(parseInt(oct, 8) & 255);
      if (hex !== void 0) return String.fromCharCode(parseInt(hex, 16));
      const code = parseInt(u4 ?? u8 ?? "", 16);
      if (u4 !== void 0 || u8 !== void 0) {
        return code <= 1114111 ? String.fromCodePoint(code) : whole;
      }
      return Object.hasOwn(SIMPLE, ch) ? SIMPLE[ch] : whole;
    }
  );
}

// packages/core/src/parse/dynamic.ts
var SUBSTITUTION_MARK = "\uE000";
var BACKTICK_MARK = "\uE001";
var XARGS_MARK = "\uE002";
var VARIABLE_MARK = "\uE003";
var REASONS = {
  [SUBSTITUTION_MARK]: "command substitution",
  [BACKTICK_MARK]: "backticks",
  [XARGS_MARK]: "xargs",
  [VARIABLE_MARK]: "variable"
};
function dynamicReason(word) {
  for (const ch of word) if (Object.hasOwn(REASONS, ch)) return REASONS[ch];
  return void 0;
}
var MAX_COMMAND_LENGTH = 64 * 1024;
var SCAN_BUDGET_FACTOR = 32;
var ParseLimitError = class extends Error {
};
function scanBudget(commandLength) {
  return { left: SCAN_BUDGET_FACTOR * commandLength + 1024 };
}
function spend(budget, text, start, end) {
  budget.left -= (end === -1 ? text.length : end) - start;
  if (budget.left < 0) throw new ParseLimitError("command too deeply nested");
}
function closingParen(text, start) {
  let depth = 1;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (ch === "\\") {
      i++;
    } else if (ch === "'" || ch === '"') {
      for (i++; i < text.length && text[i] !== ch; i++) if (ch === '"' && text[i] === "\\") i++;
    } else if (ch === "(") {
      depth++;
    } else if (ch === ")" && --depth === 0) {
      return i;
    }
  }
  return -1;
}
function closingBacktick(text, start) {
  for (let i = start; i < text.length; i++) {
    if (text[i] === "\\") i++;
    else if (text[i] === "`") return i;
  }
  return -1;
}
function maskSubstitutions(text, budget = scanBudget(text.length)) {
  const inners = [];
  let masked = "";
  let single = false;
  let double = false;
  let ansi = false;
  let dollarAt = -2;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "$") dollarAt = i;
    if (single) {
      if (ansi && ch === "\\") {
        masked += ch + (text[++i] ?? "");
        continue;
      }
      single = ch !== "'";
    } else if (ch === "\\") {
      masked += ch + (text[++i] ?? "");
      continue;
    } else if (ch === "'" && !double) {
      single = true;
      ansi = dollarAt === i - 1;
    } else if (ch === '"') {
      double = !double;
    } else if (ch === "$" && text[i + 1] === "(" && text[i + 2] !== "(") {
      const end = closingParen(text, i + 2);
      spend(budget, text, i + 2, end);
      if (end !== -1) {
        inners.push(text.slice(i + 2, end));
        masked += SUBSTITUTION_MARK;
        i = end;
        continue;
      }
    } else if (ch === "`") {
      const end = closingBacktick(text, i + 1);
      spend(budget, text, i + 1, end);
      if (end !== -1) {
        inners.push(text.slice(i + 1, end).replace(/\\`/g, "`"));
        masked += BACKTICK_MARK;
        i = end;
        continue;
      }
    }
    masked += ch;
  }
  return { masked, inners };
}
var MAX_WORDS = 64;
var SEQUENCE = /^(?:-?\d+|[A-Za-z])\.\.(?:-?\d+|[A-Za-z])(?:\.\.-?\d+)?$/;
function braceGroup(word, start) {
  const commas = [];
  let depth = 0;
  for (let i = start; i < word.length; i++) {
    const ch = word[i];
    if (ch === "\\") i++;
    else if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) return { end: i, commas };
    else if (ch === "," && depth === 1) commas.push(i);
  }
  return void 0;
}
function expandBraces(word) {
  for (let start = word.indexOf("{"); start !== -1; start = word.indexOf("{", start + 1)) {
    if (word[start - 1] === "$") continue;
    const group = braceGroup(word, start);
    if (!group) continue;
    const body = word.slice(start + 1, group.end);
    if (group.commas.length === 0) {
      if (SEQUENCE.test(body)) return void 0;
      continue;
    }
    const bounds = [start, ...group.commas, group.end];
    const tails = expandBraces(word.slice(group.end + 1));
    if (!tails) return void 0;
    const out = [];
    for (let k = 0; k + 1 < bounds.length; k++) {
      const alternatives = expandBraces(word.slice(bounds[k] + 1, bounds[k + 1]));
      if (!alternatives) return void 0;
      for (const a of alternatives) for (const t of tails) out.push(word.slice(0, start) + a + t);
      if (out.length > MAX_WORDS) return void 0;
    }
    return out;
  }
  return [word];
}

// packages/core/src/parse/variables.ts
var ASSIGNMENT = /([A-Za-z_]\w*)(\+?)=("[^"]*"|'[^']*'|[^\s"'\\]*)\s*/y;
var SETTERS = /^(?:read|unset|declare|typeset|local|mapfile|readarray|for|select|getopts|eval|source|\.)(?=\s|$)/;
var NOT_LITERAL = /[$`\\'"\uE000-\uF8FF;&|<>(){}\n\t#*?~!]/;
var OTHER_SHELL = /[|()]|(?<![&>])&(?![&>])/;
var Assignments = class {
  vars = /* @__PURE__ */ new Map();
  usable;
  /** `masked` is the whole command text: with a pipe or subshell in it, nothing is remembered. */
  constructor(masked) {
    this.usable = !OTHER_SHELL.test(masked);
  }
  /** Learn from one command of the line. Returns the command with known variables filled in. */
  apply(part) {
    const filled = this.fill(part);
    const m = /^(?:export\s+)?(?=[A-Za-z_]\w*\+?=)/.exec(filled);
    if (!m) {
      if (SETTERS.test(filled)) this.vars.clear();
      return filled;
    }
    let at = m[0].length;
    const found = [];
    for (; ; ) {
      ASSIGNMENT.lastIndex = at;
      const a = ASSIGNMENT.exec(filled);
      if (!a) break;
      found.push([a[1], a[2], a[3].replace(/^(["'])(.*)\1$/s, "$2")]);
      at = ASSIGNMENT.lastIndex;
    }
    const pure = at >= filled.length;
    for (const [name, plus, value] of found) {
      if (pure && this.usable && !plus && !NOT_LITERAL.test(value)) this.vars.set(name, value);
      else this.vars.delete(name);
    }
    return filled;
  }
  /** `text` with `$NAME` and `${NAME}` replaced by their known values, outside single quotes. */
  fill(text) {
    if (this.vars.size === 0) return text;
    let out = "";
    let single = false;
    let double = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (single) {
        single = ch !== "'";
      } else if (ch === "\\") {
        out += ch + (text[++i] ?? "");
        continue;
      } else if (ch === "'" && !double) {
        single = true;
      } else if (ch === '"') {
        double = !double;
      } else if (ch === "$") {
        const ref = /^\$(?:([A-Za-z_]\w*)|\{([A-Za-z_]\w*)\})/.exec(text.slice(i));
        const value = ref ? this.vars.get(ref[1] ?? ref[2]) : void 0;
        if (ref && value !== void 0) {
          out += value;
          i += ref[0].length - 1;
          continue;
        }
      }
      out += ch;
    }
    return out;
  }
};

// packages/core/src/parse/shell.ts
var MAX_DEPTH = 4;
var ShellScan = class {
  // the character just read was an unescaped `$`
  constructor(text) {
    this.text = text;
  }
  quote = "";
  comment = false;
  pos = 0;
  boundary = true;
  ansi = false;
  // inside $'...', where a backslash escapes the next character
  dollar = false;
  /** Read one character (two for a backslash escape). */
  step() {
    const ch = this.text[this.pos++];
    const afterDollar = this.dollar;
    this.dollar = ch === "$" && !this.quote && !this.comment;
    if (this.comment) {
      if (ch === "\n") {
        this.comment = false;
        this.boundary = true;
      }
    } else if (this.quote) {
      if (ch === "\\" && (this.quote === '"' || this.ansi)) this.pos++;
      else if (ch === this.quote) this.quote = "";
      this.boundary = false;
    } else if (ch === "\\") {
      this.pos++;
      this.boundary = false;
    } else if (ch === '"' || ch === "'") {
      this.quote = ch;
      this.ansi = ch === "'" && afterDollar;
      this.boundary = false;
    } else if (ch === "#" && this.boundary) {
      this.comment = true;
    } else {
      this.boundary = /[\s;&|()<>]/.test(ch);
    }
  }
  /** True when index `idx`, asked in increasing order, is outside quotes and comments. */
  outsideAt(idx) {
    while (this.pos < idx) this.step();
    return !this.quote && !this.comment;
  }
};
function stripComments(text) {
  if (!text.includes("#")) return text;
  const scan = new ShellScan(text);
  const out = [];
  while (scan.pos < text.length) {
    const start = scan.pos;
    scan.step();
    if (!scan.comment) out.push(text.slice(start, scan.pos));
  }
  return out.join("");
}
function stripHeredocs(command) {
  const lines = command.split("\n");
  const out = [];
  const unterminated = /* @__PURE__ */ new Set();
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    out.push(line);
    let next = i + 1;
    const marker = /(?<!<)<<(?!<)(-?)\s*(?:'([^']+)'|"([^"]+)"|\\?([A-Za-z_][\w.-]*))/g;
    const quotes = new ShellScan(line);
    let m;
    while ((m = marker.exec(line)) !== null) {
      if (!quotes.outsideAt(m.index)) continue;
      const dash = m[1] === "-";
      const delimiter = m[2] ?? m[3] ?? m[4];
      const key = (dash ? "-" : "") + delimiter;
      if (unterminated.has(key)) continue;
      let end = -1;
      for (let k = next; k < lines.length; k++) {
        const text = lines[k].replace(/\r$/, "");
        if ((dash ? text.replace(/^\t+/, "") : text) === delimiter) {
          end = k;
          break;
        }
      }
      if (end !== -1) next = end + 1;
      else unterminated.add(key);
    }
    i = next;
  }
  return out.join("\n");
}
function splitCommands(input) {
  const parts = [];
  let current = "";
  let quote = "";
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === "\\" && quote === '"') {
        current += ch + (input[++i] ?? "");
        continue;
      }
      if (ch === quote) quote = "";
      current += ch;
      continue;
    }
    if (ch === "\\") {
      current += ch + (input[++i] ?? "");
      continue;
    }
    if (opensAnsiC(input, i)) {
      const end = ansiCEnd(input, i + 1);
      const stop = end === -1 ? input.length : end + 1;
      current += input.slice(i, stop);
      i = stop - 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === "&" && (input[i - 1] === ">" || input[i - 1] === "<" || input[i + 1] === ">")) {
      current += ch;
      continue;
    }
    if (";\n|&()`".includes(ch)) {
      parts.push(current);
      current = "";
      continue;
    }
    current += ch;
  }
  parts.push(current);
  return parts.map((p) => p.trim()).filter(Boolean);
}
function unquotedWords(text) {
  const out = [];
  const re = /\$'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|'([^']*)'|(\S+)/gs;
  let m;
  while ((m = re.exec(text)) !== null) {
    out.push(
      m[1] !== void 0 ? decodeAnsiC(m[1]) : m[2] !== void 0 ? m[2].replace(/\\([$`"\\])/g, "$1") : m[3] ?? m[4]
    );
  }
  return out;
}
var KEYWORD = /^(?:then|do|else|elif|if|while|until|!|\{)(?=\s)\s*/;
var ASSIGNMENT2 = /^[A-Za-z_]\w*=(?:"[^"]*"|'[^']*'|\S*)\s*/;
var WORD = /^(?:"(?:[^"\\]|\\.)*"|'[^']*'|\\.|[^\s"'\\])+\s*/;
var WRAPPERS = {
  sudo: {
    short: "ugUCDhprtTR",
    long: ["user", "group", "other-user", "close-from", "chdir", "host", "prompt", "role", "type"]
  },
  env: { short: "uCS", long: ["unset", "chdir", "split-string"] },
  command: { short: "", long: [] },
  corepack: { short: "", long: [] },
  exec: { short: "a", long: [] },
  nohup: { short: "", long: [] },
  nice: { short: "n", long: ["adjustment"] },
  time: { short: "fo", long: ["format", "output"] },
  timeout: { short: "sk", long: ["signal", "kill-after"], positional: 1 },
  xargs: {
    short: "nIPLdEsa",
    long: ["max-args", "max-procs", "max-lines", "delimiter", "eof", "max-chars", "arg-file"]
  }
};
function unquoteWord(word) {
  return word.replace(/"((?:[^"\\]|\\.)*)"|'([^']*)'|\\(.)/g, (_m, d, s, e) => d ?? s ?? e);
}
function baseName(word) {
  const bare = unquoteWord(word.trim());
  return bare.slice(bare.lastIndexOf("/") + 1);
}
function takeWord(text) {
  const m = WORD.exec(text);
  return m ? [m[0].trim(), text.slice(m[0].length)] : void 0;
}
function skipWrapperArguments(name, wrapper, text) {
  let rest = text;
  for (; ; ) {
    const taken = takeWord(rest);
    if (!taken || !taken[0].startsWith("-") || taken[0] === "-") break;
    const [word, after] = taken;
    rest = after;
    if (word === "--") break;
    if (name === "command" && /^-[a-zA-Z]*[vV]/.test(word)) return "";
    const long = /^--([\w-]+)$/.exec(word);
    const cluster = /^-([A-Za-z]+)$/.exec(word);
    const takesValue2 = long ? wrapper.long.includes(long[1]) : cluster !== null && wrapper.short.includes(cluster[1].slice(-1));
    if (takesValue2) rest = takeWord(rest)?.[1] ?? "";
  }
  for (let i = 0; i < (wrapper.positional ?? 0); i++) rest = takeWord(rest)?.[1] ?? "";
  return rest;
}
function stripLeading(command) {
  let rest = command;
  let xargs = false;
  for (; ; ) {
    const m = KEYWORD.exec(rest) ?? ASSIGNMENT2.exec(rest);
    if (m) {
      rest = rest.slice(m[0].length);
      continue;
    }
    const taken = takeWord(rest);
    const name = taken ? baseName(taken[0]) : "";
    if (!taken || !Object.hasOwn(WRAPPERS, name)) return { command: rest, xargs };
    if (name === "xargs") xargs = true;
    rest = skipWrapperArguments(name, WRAPPERS[name], taken[1]);
  }
}
function unquoteCommandWord(text) {
  const taken = takeWord(text);
  if (!taken || !/["'\\]/.test(taken[0])) return text;
  const word = unquoteWord(taken[0]);
  return /\s/.test(word) ? text : word + text.slice(taken[0].length);
}
var RUNNER = /^(?:\S*\/)?(npm|pnpm|yarn|bun|bunx|npx)(?:@\S*)?(?=\s|$)/;
var SHELL = /^(?:\S*\/)?(?:sh|bash|zsh|dash)(?=\s)/;
function findManagerCalls(input, depth = 0) {
  return findCalls(input, depth, scanBudget(input.length));
}
function findCalls(input, depth, budget) {
  if (depth > MAX_DEPTH) return [];
  const found = [];
  const texts = [input];
  for (let t = 0; t < texts.length; t++) {
    const { masked, inners } = maskSubstitutions(stripComments(stripHeredocs(texts[t])), budget);
    texts.push(...inners);
    const assigned = new Assignments(masked);
    for (const written of splitCommands(masked)) {
      const part = assigned.apply(written);
      const leading = stripLeading(part);
      const command = unquoteCommandWord(leading.command);
      const runner = RUNNER.exec(command);
      if (runner) {
        const tail = leading.xargs ? ` ${XARGS_MARK}` : "";
        found.push(runner[1] + command.slice(runner[0].length) + tail);
      } else if (SHELL.test(command)) {
        const words2 = unquotedWords(command);
        const flag = words2.findIndex((w) => /^-[A-Za-z]*c[A-Za-z]*$/.test(w));
        if (flag !== -1 && words2[flag + 1] !== void 0) {
          found.push(...findCalls(words2[flag + 1], depth + 1, budget));
        }
      } else if (/^eval(?=\s)/.test(command)) {
        found.push(...findCalls(unquotedWords(command).slice(1).join(" "), depth + 1, budget));
      }
    }
  }
  return found;
}

// packages/core/src/parse/npm-spec.ts
function parseSpec(rawSpec) {
  if (!rawSpec || typeof rawSpec !== "string") {
    return null;
  }
  const trimmed = rawSpec.trim();
  if (!trimmed) {
    return null;
  }
  if (trimmed.startsWith("@")) {
    const slashIdx = trimmed.indexOf("/");
    if (slashIdx === -1) {
      return null;
    }
    const scope = trimmed.substring(0, slashIdx);
    const rest = trimmed.substring(slashIdx + 1);
    if (!isValidScope(scope)) {
      return null;
    }
    const atIdx2 = rest.indexOf("@");
    if (atIdx2 === -1) {
      if (!isValidName(rest)) {
        return null;
      }
      return { name: `${scope}/${rest}`, range: void 0 };
    }
    const name2 = rest.substring(0, atIdx2);
    const version2 = rest.substring(atIdx2 + 1);
    if (!isValidName(name2) || !version2) {
      return null;
    }
    return { name: `${scope}/${name2}`, range: version2 };
  }
  const atIdx = trimmed.indexOf("@");
  if (atIdx === -1) {
    if (!isValidName(trimmed)) {
      return null;
    }
    return { name: trimmed, range: void 0 };
  }
  const name = trimmed.substring(0, atIdx);
  const version = trimmed.substring(atIdx + 1);
  if (!isValidName(name) || !version) {
    return null;
  }
  return { name, range: version };
}
function formatSpec(spec) {
  if (spec.range) {
    return `${spec.name}@${spec.range}`;
  }
  return spec.name;
}
function isValidName(name) {
  if (!name) {
    return false;
  }
  if (name[0] === "-" || name[0] === "." || name[name.length - 1] === "-" || name[name.length - 1] === ".") {
    return false;
  }
  return /^[a-z0-9_.-]+$/.test(name);
}
function isValidScope(scope) {
  if (!scope.startsWith("@") || scope.length < 2) {
    return false;
  }
  const name = scope.substring(1);
  return /^[a-z0-9-]+$/.test(name);
}
function resolveAlias(rawSpec) {
  const outer = parseSpec(rawSpec);
  if (!outer?.range?.startsWith("npm:")) {
    return null;
  }
  const real = parseSpec(outer.range.slice("npm:".length));
  return real ? { ...real, alias: outer.name } : null;
}
function dependencySpec(name, range, source, path) {
  const withPath = path && path.length > 0 ? { path } : {};
  const rawSpec = `${name}@${range}`;
  const aliased = resolveAlias(rawSpec);
  if (aliased) {
    return {
      rawSpec: formatSpec(aliased),
      name: aliased.name,
      range: aliased.range,
      alias: aliased.alias,
      source,
      ...withPath
    };
  }
  const parsed = parseSpec(rawSpec);
  return parsed ? { rawSpec, name: parsed.name, range: parsed.range, source, ...withPath } : null;
}

// packages/core/src/parse/subcommand.ts
var NPM_INSTALL_ALIASES = [
  "i",
  "in",
  "ins",
  "inst",
  "insta",
  "instal",
  "install",
  "isnt",
  "isnta",
  "isntal",
  "isntall",
  "add",
  "it",
  "install-test",
  "install-ci-test"
];
var INSTALL = {
  npm: NPM_INSTALL_ALIASES,
  pnpm: ["add", "install", "i"],
  yarn: ["add"],
  bun: ["add", "a", "install", "i"]
};
var CREATE = {
  npm: ["init", "create", "innit"],
  pnpm: ["create"],
  yarn: ["create"],
  bun: ["create"]
};
var COMMON_VALUE_FLAGS = ["--registry", "--tag", "--loglevel", "--cache", "--userconfig"];
var VALUE_FLAGS = {
  npm: [
    ...COMMON_VALUE_FLAGS,
    "--prefix",
    "-C",
    "--workspace",
    "-w",
    "--omit",
    "--include",
    "--scope",
    "--otp",
    "--before",
    "--install-strategy",
    "--save-prefix"
  ],
  pnpm: [...COMMON_VALUE_FLAGS, "--dir", "-C", "--filter", "-F", "--reporter", "--store-dir"],
  yarn: [...COMMON_VALUE_FLAGS, "--cwd", "--modules-folder", "--network-timeout", "--mutex"],
  bun: [...COMMON_VALUE_FLAGS, "--cwd", "--cache-dir", "--config", "--backend"]
};
function takesValue(manager, flag) {
  return VALUE_FLAGS[manager].includes(flag);
}
function isManager(word) {
  return word === "npm" || word === "pnpm" || word === "yarn" || word === "bun";
}
function skipOptions(tokens, i, manager) {
  while (i < tokens.length) {
    const t = tokens[i];
    if (t === "--" || !t.startsWith("-") || t === "-") return i;
    i += !t.includes("=") && takesValue(manager, t) ? 2 : 1;
  }
  return i;
}
function stripGlobalOptions(tokens) {
  const manager = tokens[0];
  if (!isManager(manager)) return tokens;
  let i = skipOptions(tokens, 1, manager);
  if (manager === "yarn" && tokens[i] === "workspace") i = skipOptions(tokens, i + 2, manager);
  else if (manager === "yarn" && tokens[i] === "global") i = skipOptions(tokens, i + 1, manager);
  return [manager, ...tokens.slice(i)];
}
function parseSubcommand(tokens) {
  const manager = tokens[0];
  if (!isManager(manager) || tokens.length < 2) return null;
  const sub = tokens[1];
  const kind = INSTALL[manager].includes(sub) ? "install" : CREATE[manager].includes(sub) ? "create" : null;
  if (!kind) return null;
  const args = [];
  let i = 2;
  while (i < tokens.length) {
    i = skipOptions(tokens, i, manager);
    if (i >= tokens.length) break;
    if (tokens[i] === "--") {
      if (kind === "create") break;
      i++;
      continue;
    }
    args.push(tokens[i++]);
    if (kind === "create") break;
  }
  return { kind, args };
}
function createPackage(initializer) {
  const scoped = /^(@[^/@]+)(?:\/([^@/]*))?(@.*)?$/.exec(initializer);
  if (scoped) {
    const [, scope, name, version = ""] = scoped;
    return name ? `${scope}/create-${name}${version}` : `${scope}/create${version}`;
  }
  const plain = /^([^@/.][^@/]*)(@.*)?$/.exec(initializer);
  return plain ? `create-${plain[1]}${plain[2] ?? ""}` : void 0;
}

// packages/core/src/parse/install-command.ts
var TOO_LARGE = "command too large or too deeply nested to read";
function parseInstallCommand(command) {
  if (!command || typeof command !== "string") {
    return { specs: [], skipped: [] };
  }
  if (command.length > MAX_COMMAND_LENGTH) {
    return { specs: [], skipped: [], dynamic: [TOO_LARGE] };
  }
  try {
    const installCommands = extractInstallCommands(command);
    if (installCommands.length === 0) {
      return { specs: [], skipped: [] };
    }
    const specs = [];
    const dynamic = /* @__PURE__ */ new Set();
    const skipped = [];
    for (const installCmd of installCommands) {
      const { manager, tokens, runner } = parseCommand(installCmd);
      if (!manager) {
        continue;
      }
      const words2 = [];
      for (const word of tokens) {
        const reason = dynamicReason(word);
        const expanded = reason ? void 0 : expandBraces(word);
        if (expanded) words2.push(...expanded);
        else dynamic.add(reason ?? "brace expansion");
      }
      for (const token of words2) {
        const classified = classifyToken(token);
        if (classified.type === "package") {
          if (classified.value) {
            const aliased = resolveAlias(classified.value);
            if (aliased) {
              specs.push({
                rawSpec: formatSpec(aliased),
                name: aliased.name,
                range: aliased.range,
                alias: aliased.alias,
                source: "command"
              });
              continue;
            }
            const parsed = parseSpec(classified.value);
            if (parsed) {
              specs.push({
                rawSpec: classified.value,
                name: parsed.name,
                range: parsed.range,
                source: "command",
                ...runner ? { runner: true } : {}
              });
            }
          }
        } else if (classified.type === "skipped") {
          if (classified.reason) {
            skipped.push({
              raw: token,
              reason: classified.reason
            });
          }
        }
      }
    }
    return dynamic.size > 0 ? { specs, skipped, dynamic: [...dynamic] } : { specs, skipped };
  } catch (error) {
    if (error instanceof ParseLimitError) return { specs: [], skipped: [], dynamic: [TOO_LARGE] };
    return { specs: [], skipped: [] };
  }
}
function extractInstallCommands(input) {
  return findManagerCalls(input);
}
function runnerPrefixLength(tokens) {
  const [a, b] = tokens;
  if (a === "npx" || a === "bunx") return 1;
  if (a === "npm" && (b === "exec" || b === "x")) return 2;
  if ((a === "pnpm" || a === "yarn") && b === "dlx") return 2;
  if (a === "bun" && b === "x") return 2;
  return 0;
}
var RUNNER_VALUE_FLAGS = ["--registry", "--cache", "--userconfig", "-c", "--call"];
function parseRunner(tokens) {
  const prefix = runnerPrefixLength(tokens);
  if (prefix === 0) return null;
  const explicit = [];
  let first;
  for (let i = prefix; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === "--") {
      first = tokens[i + 1];
      break;
    }
    if (t === "-p" || t === "--package") {
      if (i + 1 < tokens.length) explicit.push(tokens[++i]);
    } else if (t.startsWith("--package=")) {
      explicit.push(t.slice("--package=".length));
    } else if (RUNNER_VALUE_FLAGS.includes(t)) {
      i++;
    } else if (!t.startsWith("-")) {
      first = t;
      break;
    }
  }
  const packages = explicit.length > 0 ? explicit : first ? [first] : [];
  return { manager: tokens.slice(0, prefix).join(" "), tokens: packages, runner: true };
}
function parseCommand(input) {
  const tokens = stripGlobalOptions(tokenize(input));
  const runner = parseRunner(tokens);
  if (runner) {
    return runner;
  }
  const sub = parseSubcommand(tokens);
  if (!sub) {
    return { manager: null, tokens: [] };
  }
  if (sub.kind === "create") {
    if (sub.args[0] && dynamicReason(sub.args[0])) {
      return { manager: tokens[0], tokens: [sub.args[0]], runner: true };
    }
    const created = sub.args[0] ? createPackage(sub.args[0]) : void 0;
    return { manager: tokens[0], tokens: created ? [created] : [], runner: true };
  }
  return { manager: tokens[0], tokens: sub.args };
}
function tokenize(input) {
  const tokens = [];
  let current = "";
  let inQuote = false;
  let quoteChar = "";
  let dropNext = false;
  const flush = () => {
    if (current && !dropNext) tokens.push(current);
    if (current) dropNext = false;
    current = "";
  };
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (!inQuote && opensAnsiC(input, i) && input[i - 1] !== "\\") {
      const end = ansiCEnd(input, i + 1);
      current += decodeAnsiC(input.slice(i + 2, end === -1 ? input.length : end));
      i = end === -1 ? input.length : end;
      continue;
    }
    if (char === "\\" && (!inQuote || quoteChar === '"')) {
      const next = input[i + 1];
      if (next === "\n") {
        i++;
        continue;
      }
      if (next !== void 0 && (!inQuote || '$`"\\'.includes(next))) {
        current += next;
        i++;
        continue;
      }
      current += char;
      continue;
    }
    if (!inQuote && char === "$" && input[i + 1] === '"') continue;
    if ((!inQuote || quoteChar === '"') && char === "$") {
      if (/[A-Za-z_{0-9@*]/.test(input[i + 1] ?? "")) {
        current += VARIABLE_MARK;
        continue;
      }
    }
    if (char === '"' || char === "'" || char === "`") {
      if (!inQuote) {
        inQuote = true;
        quoteChar = char;
      } else if (char === quoteChar) {
        inQuote = false;
        quoteChar = "";
      } else {
        current += char;
      }
      continue;
    }
    if (!inQuote) {
      const op = REDIRECTION.exec(input.slice(i));
      if (op) {
        if (/^\d+$/.test(current)) current = "";
        flush();
        i += op[0].length - 1;
        if (op[0].endsWith("&")) i += /^(?:\d+|-)-?/.exec(input.slice(i + 1))?.[0].length ?? 0;
        else dropNext = true;
        continue;
      }
    }
    if (!inQuote && (char === " " || char === "	" || char === "\n")) {
      flush();
      continue;
    }
    current += char;
  }
  flush();
  return tokens;
}
var REDIRECTION = /^(?:&>>?|(?:<<<|<>|>>|>\||[<>])&?)/;
function classifyToken(word) {
  const token = word.trim();
  if (!token) {
    return { type: "noise" };
  }
  if (token.startsWith("./") || token.startsWith("../") || token === ".") {
    return { type: "skipped", reason: "local-path" };
  }
  if (token.startsWith("file:")) {
    return { type: "skipped", reason: "file:" };
  }
  if (token.startsWith("git+") || token.startsWith("git://")) {
    return { type: "skipped", reason: "git-url" };
  }
  if ((token.startsWith("http://") || token.startsWith("https://")) && token.endsWith(".tgz")) {
    return { type: "skipped", reason: "tarball" };
  }
  return { type: "package", value: token };
}

// packages/core/src/parse/package-json.ts
var DEPENDENCY_FIELDS = [
  "dependencies",
  "devDependencies",
  "optionalDependencies",
  "peerDependencies"
];
function nonRegistryReason(range) {
  if (/^(?:github:|git\+|git:\/\/)/.test(range)) return "git-url";
  if (range.startsWith("file:")) return "file:";
  if (range.startsWith("link:") || range.startsWith("portal:")) return "local-path";
  if (range.startsWith("workspace:") || range.startsWith("catalog:")) return "workspace";
  if (/^https?:/.test(range)) return "tarball";
  return void 0;
}
function parsePackageJson(text, options = {}) {
  if (!text || typeof text !== "string") {
    return { specs: [], skipped: [] };
  }
  try {
    let pkg;
    try {
      pkg = JSON.parse(text);
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : "unknown error";
      return {
        specs: [],
        skipped: [],
        error: `Invalid JSON in package.json: ${errorMsg}`
      };
    }
    if (!pkg || typeof pkg !== "object" || Array.isArray(pkg)) {
      return { specs: [], skipped: [], error: "package.json must be a JSON object" };
    }
    const siblings = new Set(options.workspaceNames ?? []);
    const privateScopes2 = new Set(options.privateScopes ?? []);
    const specs = [];
    const skipped = [];
    for (const field of DEPENDENCY_FIELDS) {
      const depsObj = pkg[field];
      if (!depsObj || typeof depsObj !== "object") {
        continue;
      }
      for (const [name, version] of Object.entries(depsObj)) {
        if (typeof version !== "string") {
          continue;
        }
        const rawSpec = `${name}@${version}`;
        const notRegistry = nonRegistryReason(version);
        const spec = notRegistry ? null : dependencySpec(name, version, "package.json");
        const reason = notRegistry ?? (spec && siblings.has(spec.name) ? "workspace" : void 0) ?? (spec && privateScopes2.has(spec.name.split("/")[0]) ? "private-registry" : void 0);
        if (reason) {
          skipped.push({ raw: rawSpec, reason });
        } else if (spec) {
          specs.push(spec);
        }
      }
    }
    return { specs, skipped };
  } catch {
    return {
      specs: [],
      skipped: [],
      error: "Unexpected error parsing package.json"
    };
  }
}

// packages/core/src/parse/package-lock.ts
function parsePackageLock(text) {
  if (!text || typeof text !== "string") {
    return { specs: [], skipped: [] };
  }
  try {
    let lock;
    try {
      lock = JSON.parse(text);
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : "unknown error";
      return {
        specs: [],
        skipped: [],
        error: `Invalid JSON in package-lock.json: ${errorMsg}`
      };
    }
    if (!lock || typeof lock !== "object") {
      return { specs: [], skipped: [] };
    }
    const { lockfileVersion } = lock;
    if (!lockfileVersion) {
      return {
        specs: [],
        skipped: [],
        error: "No lockfileVersion found"
      };
    }
    const version = Number(lockfileVersion);
    if (!Number.isInteger(version) || version < 1 || version > 3) {
      return {
        specs: [],
        skipped: [],
        error: `Unsupported lockfileVersion: ${version}`
      };
    }
    const specs = [];
    if (version === 1) {
      extractFromV1(lock, specs);
    } else if (version === 2 || version === 3) {
      extractFromV2V3(lock, specs);
    }
    return { specs, skipped: [] };
  } catch {
    return {
      specs: [],
      skipped: [],
      error: "Unexpected error parsing package-lock.json"
    };
  }
}
function extractFromV1(lock, specs) {
  const dependencies = lock.dependencies;
  if (!dependencies || typeof dependencies !== "object") {
    return;
  }
  for (const [name, depData] of Object.entries(dependencies)) {
    if (typeof depData !== "object" || !depData) {
      continue;
    }
    const dep = depData;
    const version = dep.version;
    if (!version || typeof version !== "string") {
      continue;
    }
    const spec = dependencySpec(name, version, "lockfile");
    if (spec) specs.push(spec);
    const nested = dep.dependencies;
    if (nested && typeof nested === "object") {
      extractFromV1Nested(nested, specs, [name]);
    }
  }
}
function extractFromV1Nested(dependencies, specs, path) {
  for (const [name, depData] of Object.entries(dependencies)) {
    if (typeof depData !== "object" || !depData) {
      continue;
    }
    const dep = depData;
    const version = dep.version;
    if (!version || typeof version !== "string") {
      continue;
    }
    const spec = dependencySpec(name, version, "lockfile", path);
    if (spec) specs.push(spec);
    const nested = dep.dependencies;
    if (nested && typeof nested === "object") {
      extractFromV1Nested(nested, specs, [...path, name]);
    }
  }
}
function extractFromV2V3(lock, specs) {
  const packages = lock.packages;
  if (!packages || typeof packages !== "object") {
    return;
  }
  for (const [pkgPath, pkgData] of Object.entries(packages)) {
    if (typeof pkgData !== "object" || !pkgData) {
      continue;
    }
    if (pkgPath === "" || pkgPath === ".") {
      continue;
    }
    const pkg = pkgData;
    const name = pkg.name || nameFromInstallPath(pkgPath);
    const version = pkg.version;
    if (!name || !version || typeof name !== "string" || typeof version !== "string") {
      continue;
    }
    const rawSpec = `${name}@${version}`;
    const parsed = parseSpec(rawSpec);
    if (parsed) {
      const path = extractPath(pkgPath);
      specs.push({
        rawSpec,
        name: parsed.name,
        range: parsed.range,
        source: "lockfile",
        path: path.length > 0 ? path : void 0
      });
    }
  }
}
function extractPath(pkgPath) {
  if (!pkgPath || pkgPath === "" || pkgPath === ".") {
    return [];
  }
  let normalized = pkgPath;
  if (normalized.startsWith("node_modules/")) {
    normalized = normalized.substring("node_modules/".length);
  }
  const parts = normalized.split("/node_modules/");
  const lastPart = parts[parts.length - 1];
  if (!lastPart) {
    return [];
  }
  return [lastPart];
}
function nameFromInstallPath(pkgPath) {
  const marker = "node_modules/";
  const idx = pkgPath.lastIndexOf(marker);
  if (idx === -1) return void 0;
  return pkgPath.slice(idx + marker.length) || void 0;
}

// packages/core/src/rules/thresholds.ts
var thresholds = {
  // Changeling detection
  changelingMaxDistanceShort: 1,
  // names of 4-5 chars
  changelingMaxDistanceLong: 2,
  // names ≥ 6 chars
  changelingShortNameMax: 5,
  // max length to use short distance rule
  changelingDownloadRatio: 0.01,
  // spec downloads / popular downloads
  changelingMaxAbsoluteDownloads: 1e5,
  // absolute download threshold (changelings are obscure)
  // Dormancy and abandonment
  dormancyMonths: 24,
  // no release in 24+ months = DORMANT
  abandonedMonths: 36,
  // no release in 36+ months + archived/inactive = ABANDONED
  // Security patterns
  securityHoldingPattern: /^0\.0\.\d+-security$/,
  typosquatKeyword: "typosquat"
};

// packages/core/src/rules/changeling.ts
function isChangelingCandidate(specName, popularPackages) {
  return findLookalike(specName, popularPackages) !== null;
}
function findLookalike(specName, popularPackages) {
  if (specName.startsWith("@") || popularPackages.some((p) => p.name === specName)) {
    return null;
  }
  const maxDistance = specName.length <= thresholds.changelingShortNameMax ? thresholds.changelingMaxDistanceShort : thresholds.changelingMaxDistanceLong;
  const folded = normalizeName(specName);
  let best = null;
  let bestDistance = Infinity;
  for (const p of popularPackages) {
    const distance = damerauLevenshteinDistance(specName, p.name);
    const matches = distance <= maxDistance || normalizeName(p.name) === folded;
    if (matches && distance < bestDistance) {
      best = p.name;
      bestDistance = distance;
    }
  }
  return best;
}
function detectChangeling(specName, specDownloads, popularPackages) {
  if (!specDownloads) {
    return null;
  }
  if (specName.startsWith("@")) {
    return null;
  }
  const maxDistance = specName.length <= thresholds.changelingShortNameMax ? thresholds.changelingMaxDistanceShort : thresholds.changelingMaxDistanceLong;
  const specFolded = normalizeName(specName);
  let best = null;
  let bestDistance = Infinity;
  for (const popular of popularPackages) {
    if (popular.name === specName) {
      continue;
    }
    const distance = damerauLevenshteinDistance(specName, popular.name);
    if (distance >= bestDistance) continue;
    const within = distance <= maxDistance;
    if (within && specDownloads > thresholds.changelingMaxAbsoluteDownloads) continue;
    if (!within && specFolded !== normalizeName(popular.name)) continue;
    if (specDownloads / popular.weeklyDownloads < thresholds.changelingDownloadRatio) {
      best = popular.name;
      bestDistance = distance;
    }
  }
  return best;
}
function damerauLevenshteinDistance(a, b) {
  const len1 = a.length;
  const len2 = b.length;
  const dp = [];
  for (let i = 0; i <= len1; i++) {
    dp[i] = [i];
  }
  for (let j = 0; j <= len2; j++) {
    dp[0][j] = j;
  }
  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[len1][len2];
}
function normalizeName(name) {
  let normalized = name.replace(/[_.]/g, "-");
  normalized = normalized.replace(/-+/g, "-");
  normalized = normalized.replace(/^-+|-+$/g, "");
  return normalized.toLowerCase();
}

// packages/core/src/rules/successor.ts
var import_semver = __toESM(require_semver2(), 1);
function extractSuccessorFromMessage(msg) {
  const useMatch = msg.match(/use\s+(@?[\w\-/]+)\s+instead/i);
  if (useMatch) {
    return {
      kind: "package",
      value: useMatch[1],
      sourceUrl: `https://registry.npmjs.org/${useMatch[1]}`,
      reason: "deprecation message"
    };
  }
  return void 0;
}
var NO_FIXED_VERSION = "no fixed version known; consider replacing";
function lowerBound(introduced) {
  return (0, import_semver.valid)(introduced) ?? (0, import_semver.coerce)(introduced)?.version ?? "0.0.0";
}
function isAffectedBy(advisory, version) {
  if (advisory.affectedVersions?.includes(version)) return true;
  const ranges = advisory.affectedRanges ?? advisory.fixedRanges;
  return ranges.some((r) => {
    if (!(0, import_semver.gte)(version, lowerBound(r.introduced))) return false;
    const fixed = "fixed" in r && r.fixed !== void 0 ? (0, import_semver.valid)(r.fixed) : null;
    if (fixed) return (0, import_semver.lt)(version, fixed);
    const last = "lastAffected" in r && r.lastAffected ? (0, import_semver.valid)(r.lastAffected) : null;
    return last ? (0, import_semver.lte)(version, last) : true;
  });
}
function nearestCleanVersion(advisories, version, catalog) {
  const stable = (0, import_semver.prerelease)(version) === null;
  const candidates = catalog.filter((c) => !c.deprecated && (0, import_semver.valid)(c.version) && (0, import_semver.gt)(c.version, version)).filter((c) => !stable || (0, import_semver.prerelease)(c.version) === null).filter((c) => !advisories.some((a) => isAffectedBy(a, c.version))).map((c) => c.version);
  return candidates.sort(import_semver.compare)[0];
}
function isClean(c, advisories) {
  return !c.deprecated && (0, import_semver.valid)(c.version) !== null && !thresholds.securityHoldingPattern.test(c.version) && !advisories.some((a) => isAffectedBy(a, c.version));
}
function hasCleanVersion(advisories, queried, catalog) {
  return (catalog ?? []).some((c) => c.version !== queried && isClean(c, advisories));
}
function lastCleanVersion(advisories, version, catalog, name) {
  const v = version ? (0, import_semver.valid)(version) : null;
  if (!v || !catalog) return void 0;
  const stable = (0, import_semver.prerelease)(v) === null;
  const below = catalog.filter((c) => isClean(c, advisories) && (0, import_semver.lt)(c.version, v)).filter((c) => !stable || (0, import_semver.prerelease)(c.version) === null).map((c) => c.version).sort(import_semver.rcompare)[0];
  return below ? {
    kind: "version",
    value: below,
    sourceUrl: `https://registry.npmjs.org/${name}`,
    reason: "last clean version"
  } : void 0;
}
function extractFixedVersion(advisories, version, latest, catalog) {
  const v = version ? (0, import_semver.valid)(version) : null;
  if (v && catalog && catalog.length > 0) {
    const clean = nearestCleanVersion(advisories, v, catalog);
    if (!clean) return void 0;
    const hits = advisories.filter((a) => isAffectedBy(a, v));
    const fixOf = (a) => a.fixedRanges.map((r) => (0, import_semver.valid)(r.fixed)).filter((f) => !!f && (0, import_semver.lte)(f, clean));
    const credited = hits.filter((a) => fixOf(a).length > 0).sort((a, b) => (0, import_semver.compare)(fixOf(b).sort(import_semver.compare).pop(), fixOf(a).sort(import_semver.compare).pop()))[0];
    const source = credited ?? hits[0];
    return {
      kind: "version",
      value: clean,
      sourceUrl: source?.sourceUrl ?? `https://registry.npmjs.org/${latest.name}`,
      reason: credited ? "fixed version from advisory" : source ? "nearest clean version" : "nearest non-deprecated version"
    };
  }
  const all = [];
  for (const advisory of advisories) {
    for (const range of advisory.fixedRanges) {
      const fixed = (0, import_semver.valid)(range.fixed);
      if (fixed) {
        all.push({ advisory, introduced: (0, import_semver.coerce)(range.introduced)?.version ?? "0.0.0", fixed });
      }
    }
  }
  const above = v ? all.filter((f) => (0, import_semver.gt)(f.fixed, v)) : all;
  const containing = v ? above.filter((f) => (0, import_semver.lte)(f.introduced, v)) : [];
  let best;
  if (containing.length > 0) {
    const perAdvisory = /* @__PURE__ */ new Map();
    for (const f of containing) {
      const current = perAdvisory.get(f.advisory);
      if (!current || (0, import_semver.compare)(f.fixed, current.fixed) < 0) perAdvisory.set(f.advisory, f);
    }
    best = [...perAdvisory.values()].reduce((a, b) => (0, import_semver.compare)(b.fixed, a.fixed) > 0 ? b : a);
  } else if (above.length > 0) {
    best = above.reduce((a, b) => (0, import_semver.compare)(b.fixed, a.fixed) < 0 ? b : a);
  }
  while (best) {
    const at = best.fixed;
    const hit = all.find((f) => (0, import_semver.lte)(f.introduced, at) && (0, import_semver.gt)(f.fixed, at));
    if (!hit) break;
    best = hit;
  }
  if (best) {
    return {
      kind: "version",
      value: best.fixed,
      sourceUrl: best.advisory.sourceUrl,
      reason: "fixed version from advisory"
    };
  }
  if (latest.version && (0, import_semver.valid)(latest.version) && (!v || (0, import_semver.gt)(latest.version, v))) {
    return {
      kind: "version",
      value: latest.version,
      sourceUrl: `https://registry.npmjs.org/${latest.name}`,
      reason: "latest version"
    };
  }
  return void 0;
}

// packages/core/src/rules/classify.ts
var IMITATED_REASON = "imitated package";
function lookalikeSuccessor(imitated) {
  if (!imitated) return {};
  return {
    successor: {
      kind: "package",
      value: imitated,
      sourceUrl: "https://registry.npmjs.org/" + imitated,
      reason: IMITATED_REASON
    }
  };
}
function allAdvisories(facts) {
  const byId = new Map(facts.advisories.map((a) => [a.id, a]));
  for (const a of facts.packageAdvisories ?? []) if (!byId.has(a.id)) byId.set(a.id, a);
  return [...byId.values()];
}
function versionSuccessor(facts, cursed = false) {
  const advisories = allAdvisories(facts);
  const successor = extractFixedVersion(
    advisories,
    facts.queriedVersion,
    { name: facts.name, version: facts.latestVersion },
    facts.versionCatalog
  ) ?? // A hijacked package has no clean version above the bad one: step back to the last clean one.
  (cursed ? lastCleanVersion(advisories, facts.queriedVersion, facts.versionCatalog, facts.name) : void 0);
  if (successor || !facts.versionCatalog?.length) return { successor };
  return {
    note: {
      kind: "no-fixed-version",
      detail: NO_FIXED_VERSION,
      sourceUrl: "https://registry.npmjs.org/" + facts.name
    }
  };
}
function classify(spec, facts, popularPackages) {
  const evidence = [];
  let verdict = "UNKNOWN";
  const malAdvisory = facts.advisories.find(
    (a) => a.isMalicious || a.id.startsWith("MAL-") || a.aliases?.some((alias) => alias.startsWith("MAL-")) || a.cweIds?.includes("CWE-506")
  );
  if (malAdvisory) {
    verdict = "CURSED";
    evidence.push({
      kind: "malicious-advisory",
      detail: `${malAdvisory.id}: ${malAdvisory.sourceUrl}`,
      sourceUrl: malAdvisory.sourceUrl
    });
    const imitated = popularPackages && detectChangeling(facts.name, facts.weeklyDownloads, popularPackages) || (popularPackages && !hasCleanVersion(allAdvisories(facts), facts.queriedVersion, facts.versionCatalog) ? findLookalike(facts.name, popularPackages) : null);
    const lookalike2 = lookalikeSuccessor(imitated);
    const { successor, note } = lookalike2.successor ? {} : versionSuccessor(facts, true);
    if (note) evidence.push(note);
    return {
      verdict,
      action: "BLOCK",
      evidence,
      ...lookalike2,
      ...successor && { successor }
    };
  }
  if (facts.isSecurityHolding && facts.latestVersion) {
    verdict = "CURSED";
    evidence.push({
      kind: "security-holding",
      detail: `Latest version ${facts.latestVersion} matches security-holding pattern`,
      sourceUrl: "https://registry.npmjs.org/" + facts.name
    });
    return {
      verdict,
      action: "BLOCK",
      evidence,
      ...lookalikeSuccessor(popularPackages ? findLookalike(facts.name, popularPackages) : null)
    };
  }
  if (!facts.registryOk) {
    verdict = "PHANTOM";
    evidence.push({
      kind: "not-found",
      detail: `Package not found in npm registry`,
      sourceUrl: "https://registry.npmjs.org/" + facts.name
    });
    return { verdict, action: "BLOCK", evidence };
  }
  if (popularPackages && facts.weeklyDownloads !== void 0) {
    const imitated = detectChangeling(facts.name, facts.weeklyDownloads, popularPackages);
    if (imitated) {
      verdict = "CHANGELING";
      evidence.push({
        kind: "changeling-pattern",
        detail: `Similar to popular package "${imitated}"`,
        sourceUrl: "https://registry.npmjs.org/" + imitated
      });
      return {
        verdict,
        action: "BLOCK",
        evidence,
        successor: {
          kind: "package",
          value: imitated,
          sourceUrl: "https://registry.npmjs.org/" + imitated,
          reason: IMITATED_REASON
        }
      };
    }
  }
  if (facts.latestDeprecated?.includes(thresholds.typosquatKeyword) || facts.specVersionDeprecated?.includes(thresholds.typosquatKeyword)) {
    verdict = "CHANGELING";
    const msg = facts.latestDeprecated || facts.specVersionDeprecated || "";
    evidence.push({
      kind: "typosquat-deprecation",
      detail: `Deprecation message: "${msg}"`,
      sourceUrl: "https://registry.npmjs.org/" + facts.name
    });
    const successor = extractSuccessorFromMessage(msg);
    return {
      verdict,
      action: "BLOCK",
      evidence,
      ...successor && { successor }
    };
  }
  const downloadsError = facts.sourceErrors?.find((e) => e.source === "npm-downloads");
  const lookalike = downloadsError && popularPackages ? findLookalike(facts.name, popularPackages) : null;
  if (downloadsError && lookalike) {
    return {
      verdict: "CHANGELING",
      action: "WARN",
      evidence: [
        {
          kind: "changeling-pattern",
          detail: `1\u20132 edits from ${lookalike}; download count unavailable (${downloadsError.error})`,
          sourceUrl: "https://registry.npmjs.org/" + lookalike
        }
      ],
      successor: {
        kind: "package",
        value: lookalike,
        sourceUrl: "https://registry.npmjs.org/" + lookalike,
        reason: IMITATED_REASON
      }
    };
  }
  if (facts.latestDeprecated) {
    verdict = "DECEASED";
    evidence.push({
      kind: "deprecated-latest",
      detail: facts.latestDeprecated,
      sourceUrl: "https://registry.npmjs.org/" + facts.name
    });
    return {
      verdict,
      action: "WARN",
      evidence,
      successor: extractSuccessorFromMessage(facts.latestDeprecated)
    };
  }
  if (facts.specVersionDeprecated || facts.advisories && facts.advisories.length > 0) {
    verdict = "ZOMBIE";
    if (facts.specVersionDeprecated) {
      evidence.push({
        kind: "deprecated-version",
        detail: facts.specVersionDeprecated,
        sourceUrl: "https://registry.npmjs.org/" + facts.name
      });
    }
    if (facts.advisories && facts.advisories.length > 0) {
      for (const advisory of facts.advisories) {
        evidence.push({
          kind: "advisory",
          detail: `${advisory.id}: ${advisory.sourceUrl}`,
          sourceUrl: advisory.sourceUrl
        });
      }
    }
    const { successor, note } = versionSuccessor(facts);
    if (note) evidence.push(note);
    return { verdict, action: "WARN", evidence, successor };
  }
  if (facts.repoArchived) {
    verdict = "ABANDONED";
    evidence.push({
      kind: "repo-archived",
      detail: "Source repository is archived",
      sourceUrl: facts.repoUrl ?? "https://github.com"
    });
    return { verdict, action: "WARN", evidence };
  }
  if (facts.sourceErrors && facts.sourceErrors.length > 0) {
    verdict = "UNKNOWN";
    for (const err of facts.sourceErrors) {
      evidence.push({
        kind: "source-error",
        detail: `${err.source}: ${err.error}`,
        sourceUrl: ""
      });
    }
    return { verdict, action: "ALLOW", evidence };
  }
  if (facts.lastPublishAt) {
    const publishDate = new Date(facts.lastPublishAt);
    const now = /* @__PURE__ */ new Date();
    const monthsAgo = (now.getFullYear() - publishDate.getFullYear()) * 12 + (now.getMonth() - publishDate.getMonth());
    if (monthsAgo >= thresholds.dormancyMonths) {
      verdict = "DORMANT";
      evidence.push({
        kind: "no-recent-activity",
        detail: `No release for ${monthsAgo} months (finished package)`,
        sourceUrl: "https://registry.npmjs.org/" + facts.name
      });
      return { verdict, action: "ALLOW", evidence };
    }
  }
  verdict = "ALIVE";
  evidence.push({
    kind: "maintained",
    detail: "No negative indicators found",
    sourceUrl: "https://registry.npmjs.org/" + facts.name
  });
  return { verdict, action: "ALLOW", evidence };
}

// packages/core/src/facts.ts
var import_semver2 = __toESM(require_semver2(), 1);

// packages/core/src/osv.ts
async function fetchAdvisories(name, version, dataSource) {
  const sourceErrors = [];
  const batch = await dataSource.osvQueryBatch([{ name, version }]);
  if (isSourceError(batch)) {
    return { advisories: [], sourceErrors: [{ source: "osv", error: batch.error }] };
  }
  const ids = /* @__PURE__ */ new Set();
  for (const result of batch.results ?? []) {
    for (const vuln of result.vulns ?? []) {
      if (vuln.id) ids.add(vuln.id);
    }
  }
  const details = await Promise.all(
    [...ids].map(async (id) => ({ id, detail: await dataSource.osvVulnDetail(id) }))
  );
  const advisories = [];
  for (const { id, detail } of details) {
    if (!isSourceError(detail)) {
      advisories.push(convertOsvVuln(detail, name));
    } else if (id.startsWith("MAL-")) {
      advisories.push(convertOsvVuln({ id }, name));
    } else {
      sourceErrors.push({ source: "osv", error: `${id}: ${detail.error}` });
    }
  }
  return { advisories, sourceErrors };
}
async function fetchPackageAdvisories(name, dataSource) {
  const result = await dataSource.osvPackageVulns(name);
  if (isSourceError(result)) {
    return { advisories: [], sourceErrors: [{ source: "osv", error: result.error }] };
  }
  return {
    advisories: result.vulns.map((vuln) => convertOsvVuln(vuln, name)),
    sourceErrors: []
  };
}
function convertOsvVuln(vuln, packageName) {
  const aliases = vuln.aliases ?? [];
  const cweIds = vuln.database_specific?.cwe_ids ?? [];
  const isMalicious = vuln.id.startsWith("MAL-") || aliases.some((a) => a.startsWith("MAL-")) || cweIds.includes("CWE-506");
  const fixedRanges = [];
  const affectedRanges = [];
  const affectedVersions = [];
  for (const affected of vuln.affected ?? []) {
    if (affected.package?.name !== packageName) continue;
    affectedVersions.push(...affected.versions ?? []);
    for (const range of affected.ranges ?? []) {
      let introduced;
      for (const event of range.events ?? []) {
        if (event.introduced !== void 0) {
          if (introduced !== void 0 && range.type !== "GIT") affectedRanges.push({ introduced });
          introduced = event.introduced;
        }
        if (event.fixed !== void 0 && introduced !== void 0) {
          fixedRanges.push({ introduced, fixed: event.fixed });
          if (range.type !== "GIT") affectedRanges.push({ introduced, fixed: event.fixed });
          introduced = void 0;
        } else if (event.last_affected !== void 0 && introduced !== void 0) {
          if (range.type !== "GIT")
            affectedRanges.push({ introduced, lastAffected: event.last_affected });
          introduced = void 0;
        }
      }
      if (introduced !== void 0 && range.type !== "GIT") affectedRanges.push({ introduced });
    }
  }
  return {
    id: vuln.id,
    aliases,
    cweIds,
    isMalicious,
    fixedRanges,
    affectedRanges,
    affectedVersions,
    sourceUrl: `https://osv.dev/vulnerability/${vuln.id}`
  };
}
function isSourceError(result) {
  return result.kind === "source-error";
}

// packages/core/src/facts.ts
async function gatherFacts(spec, dataSource, popularPackages = []) {
  const facts = {
    name: spec.name,
    registryOk: true,
    isSecurityHolding: false,
    advisories: [],
    sourceErrors: []
  };
  const exactVersion = (0, import_semver2.valid)(spec.range ?? "") ?? void 0;
  const registryResult = await dataSource.npmRegistryMetadata(spec.name);
  if (registryResult === "NOT_FOUND") {
    facts.registryOk = false;
    if (exactVersion) {
      facts.queriedVersion = exactVersion;
      facts.advisories = (await fetchAdvisories(spec.name, exactVersion, dataSource)).advisories;
    }
    return facts;
  }
  let registry = null;
  if (isSourceError2(registryResult)) {
    facts.sourceErrors.push({ source: "npm-registry", error: registryResult.error });
  } else {
    registry = registryResult;
  }
  if (registry) {
    const latestVersion = registry["dist-tags"]?.latest;
    facts.latestVersion = latestVersion;
    if (latestVersion) {
      facts.latestDeprecated = registry.versions?.[latestVersion]?.deprecated || void 0;
      facts.lastPublishAt = registry.time?.[latestVersion] ?? registry.time?.created;
    } else {
      facts.lastPublishAt = registry.time?.created;
    }
    facts.timeCreated = registry.time?.created;
    facts.versionCatalog = Object.entries(registry.versions ?? {}).map(([version, v]) => ({
      version,
      // any: a packument version entry is untyped JSON; only `deprecated` is read
      deprecated: Boolean(v?.deprecated)
    }));
    const tagged = spec.range ? registry["dist-tags"]?.[spec.range] : void 0;
    facts.specVersion = tagged ?? (!spec.range || spec.range === "*" ? latestVersion : resolveSpecVersion(spec.range, Object.keys(registry.versions || {})));
    if (facts.specVersion) {
      facts.specVersionDeprecated = registry.versions?.[facts.specVersion]?.deprecated || void 0;
    }
  }
  facts.isSecurityHolding = isSecurityHoldingVersion(facts.latestVersion);
  if (isChangelingCandidate(spec.name, popularPackages)) {
    const downloads = await dataSource.npmWeeklyDownloads(spec.name);
    if (isSourceError2(downloads)) {
      facts.sourceErrors.push({ source: "npm-downloads", error: downloads.error });
    } else {
      facts.weeklyDownloads = downloads.downloads;
    }
  }
  const versionToQuery = exactVersion ?? facts.specVersion ?? facts.latestVersion;
  if (versionToQuery) {
    facts.queriedVersion = versionToQuery;
    const lookup = await fetchAdvisories(spec.name, versionToQuery, dataSource);
    facts.advisories = lookup.advisories;
    facts.sourceErrors.push(...lookup.sourceErrors);
    if (registry && (facts.advisories.length > 0 || facts.specVersionDeprecated)) {
      facts.packageAdvisories = (await fetchPackageAdvisories(spec.name, dataSource)).advisories;
    }
  }
  const repoUrl = registry ? extractRepoUrl(registry) : void 0;
  if (repoUrl) {
    facts.repoUrl = repoUrl;
    const scorecard = await dataSource.depsDevProjectScorecard(repoUrl);
    if (isSourceError2(scorecard)) {
      facts.sourceErrors.push({ source: "deps-dev-scorecard", error: scorecard.error });
    } else if (scorecard !== "NOT_FOUND") {
      facts.repoArchived = Array.isArray(scorecard.checks) && scorecard.checks.some(
        (c) => c.name === "Maintained" && c.reason?.toLowerCase().includes("archived")
      );
    }
  }
  return facts;
}
function resolveSpecVersion(range, availableVersions) {
  if (!range || range === "*") {
    return availableVersions[availableVersions.length - 1];
  }
  const version = (0, import_semver2.maxSatisfying)(availableVersions, range);
  return version || void 0;
}
function extractRepoUrl(registry) {
  const repo = registry?.repository;
  const raw = typeof repo === "string" ? repo : repo?.url;
  if (typeof raw !== "string") {
    return void 0;
  }
  const match = raw.match(
    /(?:github\.com[:/]+|^github:)([^/\s:]+)\/([^/\s#?]+?)(?:\.git)?(?:[/#?].*)?$/
  );
  return match ? `https://github.com/${match[1]}/${match[2]}` : void 0;
}
function isSecurityHoldingVersion(version) {
  if (!version) {
    return false;
  }
  return version.startsWith("0.0.1-security") || version.includes("-security");
}
function isSourceError2(result) {
  return result.kind === "source-error";
}

// packages/core/src/data/successors.json
var successors_default = {
  request: {
    kind: "package",
    value: "the built-in fetch (Node >= 18), or undici",
    sourceUrl: "https://nodejs.org/docs/latest/api/globals.html#fetch",
    reason: "request is deprecated; Node >= 18 ships a global fetch (backed by undici), and undici is its standalone package"
  },
  "request-promise": {
    kind: "package",
    value: "got",
    sourceUrl: "https://registry.npmjs.org/got",
    reason: "request-promise is deprecated, use got or axios"
  },
  "left-pad": {
    kind: "package",
    value: "String.prototype.padStart() (built-in)",
    sourceUrl: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/padStart",
    reason: "left-pad is deprecated; String.prototype.padStart() ships in every supported Node.js and browser"
  },
  tslint: {
    kind: "package",
    value: "eslint",
    sourceUrl: "https://registry.npmjs.org/eslint",
    reason: "tslint is deprecated, use eslint with typescript-eslint plugin"
  },
  istanbul: {
    kind: "package",
    value: "nyc",
    sourceUrl: "https://registry.npmjs.org/nyc",
    reason: "istanbul is deprecated, use nyc"
  },
  "node-uuid": {
    kind: "package",
    value: "uuid",
    sourceUrl: "https://registry.npmjs.org/uuid",
    reason: "node-uuid is deprecated, use uuid"
  },
  q: {
    kind: "package",
    value: "bluebird",
    sourceUrl: "https://registry.npmjs.org/bluebird",
    reason: "q is deprecated, use native promises or bluebird"
  },
  "path-is-absolute": {
    kind: "package",
    value: "path",
    sourceUrl: "https://registry.npmjs.org/path",
    reason: "path-is-absolute is deprecated, use path.isAbsolute (Node.js built-in)"
  },
  "@babel/polyfill": {
    kind: "package",
    value: "core-js",
    sourceUrl: "https://registry.npmjs.org/core-js",
    reason: "@babel/polyfill is deprecated, use core-js directly"
  },
  moment: {
    kind: "package",
    value: "date-fns",
    sourceUrl: "https://registry.npmjs.org/date-fns",
    reason: "moment is deprecated, use date-fns or dayjs"
  },
  "node-sass": {
    kind: "package",
    value: "sass",
    sourceUrl: "https://registry.npmjs.org/sass",
    reason: "node-sass is deprecated, use sass (Dart Sass)"
  },
  "gulp-util": {
    kind: "package",
    value: "plugin-error",
    sourceUrl: "https://registry.npmjs.org/plugin-error",
    reason: "gulp-util is deprecated, use plugin-error and other modern utilities"
  },
  "har-validator": {
    kind: "package",
    value: "har-validator",
    sourceUrl: "https://registry.npmjs.org/har-validator",
    reason: "har-validator is deprecated, use har-validator or custom validation"
  }
};

// packages/core/src/data/popular.json
var popular_default = [
  {
    name: "debug",
    weeklyDownloads: 917811988
  },
  {
    name: "chalk",
    weeklyDownloads: 625789446
  },
  {
    name: "ajv",
    weeklyDownloads: 512535748
  },
  {
    name: "zod",
    weeklyDownloads: 434677044
  },
  {
    name: "typescript",
    weeklyDownloads: 423733324
  },
  {
    name: "postcss",
    weeklyDownloads: 416018037
  },
  {
    name: "uuid",
    weeklyDownloads: 371232931
  },
  {
    name: "undici",
    weeklyDownloads: 333581874
  },
  {
    name: "node-fetch",
    weeklyDownloads: 286995410
  },
  {
    name: "vite",
    weeklyDownloads: 275756940
  },
  {
    name: "react",
    weeklyDownloads: 257515717
  },
  {
    name: "react-dom",
    weeklyDownloads: 243426623
  },
  {
    name: "eslint",
    weeklyDownloads: 199823257
  },
  {
    name: "express",
    weeklyDownloads: 198912592
  },
  {
    name: "lodash",
    weeklyDownloads: 197356363
  },
  {
    name: "prettier",
    weeklyDownloads: 182158652
  },
  {
    name: "tailwindcss",
    weeklyDownloads: 175744813
  },
  {
    name: "axios",
    weeklyDownloads: 139000967
  },
  {
    name: "date-fns",
    weeklyDownloads: 114737763
  },
  {
    name: "dayjs",
    weeklyDownloads: 109565194
  },
  {
    name: "immer",
    weeklyDownloads: 91472691
  },
  {
    name: "zustand",
    weeklyDownloads: 90077836
  },
  {
    name: "@tanstack/react-query",
    weeklyDownloads: 85964535
  },
  {
    name: "next",
    weeklyDownloads: 83174296
  },
  {
    name: "react-router",
    weeklyDownloads: 77453688
  },
  {
    name: "webpack",
    weeklyDownloads: 71190540
  },
  {
    name: "framer-motion",
    weeklyDownloads: 68814924
  },
  {
    name: "react-hook-form",
    weeklyDownloads: 61603586
  },
  {
    name: "jest",
    weeklyDownloads: 58131887
  },
  {
    name: "moment",
    weeklyDownloads: 48824526
  },
  {
    name: "cross-env",
    weeklyDownloads: 35543296
  },
  {
    name: "joi",
    weeklyDownloads: 31622718
  },
  {
    name: "vue",
    weeklyDownloads: 26111119
  },
  {
    name: "cssnano",
    weeklyDownloads: 22570424
  },
  {
    name: "yup",
    weeklyDownloads: 15174806
  },
  {
    name: "request",
    weeklyDownloads: 13018920
  },
  {
    name: "svelte",
    weeklyDownloads: 9937458
  },
  {
    name: "ky",
    weeklyDownloads: 9506951
  },
  {
    name: "angular",
    weeklyDownloads: 602402
  },
  {
    name: "babel",
    weeklyDownloads: 142973
  },
  {
    name: "got",
    weeklyDownloads: 0
  },
  {
    name: "cli-color",
    weeklyDownloads: 0
  },
  {
    name: "ansi-styles",
    weeklyDownloads: 0
  },
  {
    name: "picocolors",
    weeklyDownloads: 0
  },
  {
    name: "pino",
    weeklyDownloads: 0
  },
  {
    name: "bunyan",
    weeklyDownloads: 0
  },
  {
    name: "winston",
    weeklyDownloads: 0
  },
  {
    name: "loglevel",
    weeklyDownloads: 0
  },
  {
    name: "dotenv",
    weeklyDownloads: 0
  },
  {
    name: "configstore",
    weeklyDownloads: 0
  },
  {
    name: "envinfo",
    weeklyDownloads: 0
  },
  {
    name: "execa",
    weeklyDownloads: 0
  },
  {
    name: "listr",
    weeklyDownloads: 0
  },
  {
    name: "ora",
    weeklyDownloads: 0
  },
  {
    name: "meow",
    weeklyDownloads: 0
  },
  {
    name: "yargs",
    weeklyDownloads: 0
  },
  {
    name: "commander",
    weeklyDownloads: 0
  },
  {
    name: "cac",
    weeklyDownloads: 0
  },
  {
    name: "clipanion",
    weeklyDownloads: 0
  },
  {
    name: "clap",
    weeklyDownloads: 0
  },
  {
    name: "semver",
    weeklyDownloads: 0
  },
  {
    name: "nanoid",
    weeklyDownloads: 0
  },
  {
    name: "cuid",
    weeklyDownloads: 0
  },
  {
    name: "shortid",
    weeklyDownloads: 0
  },
  {
    name: "underscore",
    weeklyDownloads: 0
  },
  {
    name: "ramda",
    weeklyDownloads: 0
  },
  {
    name: "lodash-es",
    weeklyDownloads: 0
  },
  {
    name: "luxon",
    weeklyDownloads: 0
  },
  {
    name: "timeago",
    weeklyDownloads: 0
  },
  {
    name: "koa",
    weeklyDownloads: 0
  },
  {
    name: "fastify",
    weeklyDownloads: 0
  },
  {
    name: "hapi",
    weeklyDownloads: 0
  },
  {
    name: "sveltekit",
    weeklyDownloads: 0
  },
  {
    name: "preact",
    weeklyDownloads: 0
  },
  {
    name: "solid-js",
    weeklyDownloads: 0
  },
  {
    name: "nuxt",
    weeklyDownloads: 0
  },
  {
    name: "remix",
    weeklyDownloads: 0
  },
  {
    name: "astro",
    weeklyDownloads: 0
  },
  {
    name: "parcel",
    weeklyDownloads: 0
  },
  {
    name: "esbuild",
    weeklyDownloads: 0
  },
  {
    name: "rollup",
    weeklyDownloads: 0
  },
  {
    name: "swc",
    weeklyDownloads: 0
  },
  {
    name: "terser",
    weeklyDownloads: 0
  },
  {
    name: "vitest",
    weeklyDownloads: 0
  },
  {
    name: "cypress",
    weeklyDownloads: 0
  },
  {
    name: "playwright",
    weeklyDownloads: 0
  },
  {
    name: "playwright-core",
    weeklyDownloads: 0
  },
  {
    name: "stylelint",
    weeklyDownloads: 0
  },
  {
    name: "lint-staged",
    weeklyDownloads: 0
  },
  {
    name: "husky",
    weeklyDownloads: 0
  },
  {
    name: "gitmoji",
    weeklyDownloads: 0
  },
  {
    name: "commitlint",
    weeklyDownloads: 0
  },
  {
    name: "conventional-changelog",
    weeklyDownloads: 0
  },
  {
    name: "standard-version",
    weeklyDownloads: 0
  },
  {
    name: "nodemon",
    weeklyDownloads: 0
  },
  {
    name: "pm2",
    weeklyDownloads: 0
  },
  {
    name: "forever",
    weeklyDownloads: 0
  },
  {
    name: "supervisor",
    weeklyDownloads: 0
  },
  {
    name: "mocha",
    weeklyDownloads: 0
  },
  {
    name: "jasmine",
    weeklyDownloads: 0
  },
  {
    name: "tape",
    weeklyDownloads: 0
  },
  {
    name: "ava",
    weeklyDownloads: 0
  },
  {
    name: "sinon",
    weeklyDownloads: 0
  },
  {
    name: "proxyquire",
    weeklyDownloads: 0
  },
  {
    name: "rewire",
    weeklyDownloads: 0
  },
  {
    name: "mockery",
    weeklyDownloads: 0
  },
  {
    name: "chai",
    weeklyDownloads: 0
  },
  {
    name: "expect",
    weeklyDownloads: 0
  },
  {
    name: "should",
    weeklyDownloads: 0
  },
  {
    name: "assert",
    weeklyDownloads: 0
  },
  {
    name: "power-assert",
    weeklyDownloads: 0
  },
  {
    name: "superagent",
    weeklyDownloads: 0
  },
  {
    name: "marked",
    weeklyDownloads: 0
  },
  {
    name: "gray-matter",
    weeklyDownloads: 0
  },
  {
    name: "remark",
    weeklyDownloads: 0
  },
  {
    name: "unified",
    weeklyDownloads: 0
  },
  {
    name: "rehype",
    weeklyDownloads: 0
  },
  {
    name: "cheerio",
    weeklyDownloads: 0
  },
  {
    name: "jsdom",
    weeklyDownloads: 0
  },
  {
    name: "puppeteer",
    weeklyDownloads: 0
  },
  {
    name: "crawlee",
    weeklyDownloads: 0
  },
  {
    name: "pdfkit",
    weeklyDownloads: 0
  },
  {
    name: "docx",
    weeklyDownloads: 0
  },
  {
    name: "xlsx",
    weeklyDownloads: 0
  },
  {
    name: "csv",
    weeklyDownloads: 0
  },
  {
    name: "json5",
    weeklyDownloads: 0
  },
  {
    name: "crypto-js",
    weeklyDownloads: 0
  },
  {
    name: "lodash-fp",
    weeklyDownloads: 0
  },
  {
    name: "polka",
    weeklyDownloads: 0
  }
];

// packages/core/src/data/loader.ts
var successorsCache = null;
async function loadSuccessors() {
  if (!successorsCache) {
    successorsCache = new Map(
      Object.entries(successors_default)
    );
  }
  return successorsCache;
}
async function loadPopularPackages() {
  return popular_default;
}

// packages/core/src/engine.ts
async function checkSpecs(specs, dataSource, options = {}) {
  const { onProgress, signal } = options;
  const limit = Math.max(1, Math.floor(options.concurrency ?? 1));
  const successors = await loadSuccessors();
  const popularPackages = await loadPopularPackages();
  const results = new Array(specs.length);
  let next = 0;
  let done = 0;
  async function worker() {
    while (next < specs.length) {
      signal?.throwIfAborted();
      const i = next++;
      const spec = specs[i];
      const facts = await gatherFacts(spec, dataSource, popularPackages);
      signal?.throwIfAborted();
      const classification = classify(spec, facts, popularPackages);
      let successor = classification.successor;
      const imitated = successor?.reason === IMITATED_REASON ? successors.get(successor.value) : void 0;
      if (successor && imitated) {
        successor = {
          kind: "package",
          value: `${successor.value} \u2014 itself deprecated; use ${imitated.value}`,
          sourceUrl: imitated.sourceUrl,
          reason: imitated.reason || "curated successor"
        };
      }
      if (!successor && successors.has(spec.name)) {
        const s = successors.get(spec.name);
        successor = {
          kind: s.kind,
          value: s.value,
          sourceUrl: s.sourceUrl,
          reason: s.reason || "curated successor"
        };
      }
      const evidence = spec.alias ? [
        ...classification.evidence,
        {
          kind: "alias",
          detail: `installed as alias "${spec.alias}" via npm:${spec.rawSpec}; the real package is checked`,
          sourceUrl: ""
        }
      ] : classification.evidence;
      results[i] = {
        spec,
        verdict: classification.verdict,
        action: classification.action,
        evidence,
        successor
      };
      done++;
      onProgress?.(done, specs.length);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, specs.length) }, () => worker()));
  return results;
}
async function check(specs, dataSource, options = {}) {
  const uniqueSpecs = [...new Set(specs)];
  const valid3 = [];
  const invalid = /* @__PURE__ */ new Map();
  uniqueSpecs.forEach((specStr, index) => {
    const parsed = parseSpec(specStr);
    if (!parsed) {
      invalid.set(index, {
        spec: { rawSpec: specStr, name: specStr, source: "command" },
        verdict: "UNKNOWN",
        action: "ALLOW",
        evidence: [
          {
            kind: "invalid-spec",
            detail: `Could not parse package spec: ${specStr}`,
            sourceUrl: ""
          }
        ]
      });
      return;
    }
    valid3.push({ rawSpec: specStr, name: parsed.name, range: parsed.range, source: "command" });
  });
  const checked = await checkSpecs(valid3, dataSource, options);
  const merged = [];
  let k = 0;
  for (let i = 0; i < uniqueSpecs.length; i++) {
    merged.push(invalid.get(i) ?? checked[k++]);
  }
  return merged;
}

// packages/core/src/parse/lock-entries.ts
function nonRegistryReason2(text) {
  if (text.includes("workspace:")) return "workspace";
  if (/(?:^|[@/])(?:link|portal|patch|exec):/.test(text)) return "local-path";
  if (/(?:^|[@/])file:/.test(text)) return "file:";
  if (/git\+|git:\/\/|(?:^|[@/])(?:github|gitlab|bitbucket|gist):|(?:github|gitlab)\.com|bitbucket\.org|codeload\.|\.git(?:#|$)/.test(
    text
  )) {
    return "git-url";
  }
  if (/(?:^|[@/])https?:/.test(text)) return "tarball";
  return void 0;
}
var LockCollector = class {
  seen = /* @__PURE__ */ new Set();
  seenSkipped = /* @__PURE__ */ new Set();
  result = { specs: [], skipped: [] };
  add(name, version) {
    const spec = dependencySpec(name, version, "lockfile");
    if (!spec) return;
    const key = `${spec.name}@${spec.range}`;
    if (this.seen.has(key)) return;
    this.seen.add(key);
    this.result.specs.push(spec);
  }
  skip(raw, reason) {
    if (this.seenSkipped.has(raw)) return;
    this.seenSkipped.add(raw);
    this.result.skipped.push({ raw, reason });
  }
};

// packages/core/src/parse/pnpm-lock.ts
var SEMVER = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.+-]*)?$/;
var MIN_MAJOR = 5;
var MAX_MAJOR = 9;
function parsePnpmLock(text) {
  if (!text || typeof text !== "string") {
    return { specs: [], skipped: [] };
  }
  try {
    const lines = text.split(/\r?\n/);
    const versionLine = lines.find((l) => /^lockfileVersion\s*:/.test(l));
    if (!versionLine) {
      return { specs: [], skipped: [], error: "No lockfileVersion found in pnpm-lock.yaml" };
    }
    const declared = versionLine.replace(/^lockfileVersion\s*:/, "").replace(/#.*/, "");
    const major = Number.parseInt(declared.trim().replace(/^['"]/, ""), 10);
    if (!Number.isInteger(major)) {
      return {
        specs: [],
        skipped: [],
        error: `Invalid lockfileVersion in pnpm-lock.yaml: ${declared.trim()}`
      };
    }
    if (major < MIN_MAJOR || major > MAX_MAJOR) {
      return { specs: [], skipped: [], error: `Unsupported lockfileVersion: ${declared.trim()}` };
    }
    const out = new LockCollector();
    let inPackages = false;
    for (const line of lines) {
      if (/^\S/.test(line)) {
        if (line.startsWith("#")) continue;
        inPackages = /^packages\s*:\s*(?:#.*)?$/.test(line);
        continue;
      }
      if (!inPackages) continue;
      const key = entryKey(line);
      if (key !== void 0) addEntry(out, key);
    }
    return out.result;
  } catch {
    return { specs: [], skipped: [], error: "Unexpected error parsing pnpm-lock.yaml" };
  }
}
function entryKey(line) {
  const m = /^ {2}(\S.*?)\s*:\s*(?:\{\s*\})?\s*$/.exec(line);
  if (!m) return void 0;
  const key = m[1].replace(/^(['"])(.*)\1$/, "$2").replace(/^\//, "");
  return key || void 0;
}
function addEntry(out, key) {
  const unlocated = nonRegistryReason2(key);
  if (unlocated) {
    out.skip(key, unlocated);
    return;
  }
  const nameVersion = splitKey(key);
  if (!nameVersion) return;
  const version = stripPeers(nameVersion.version);
  if (SEMVER.test(version)) {
    out.add(nameVersion.name, version);
  } else if (/\//.test(key) || /:/.test(key)) {
    out.skip(key, /^https?:/.test(version) ? "tarball" : "git-url");
  }
}
function splitKey(key) {
  const scopeEnd = key.startsWith("@") ? key.indexOf("/") : 0;
  if (scopeEnd === -1) return void 0;
  const afterScope = key.slice(scopeEnd === 0 ? 0 : scopeEnd + 1);
  const at = afterScope.indexOf("@");
  const slash = afterScope.indexOf("/");
  const prefix = scopeEnd === 0 ? "" : key.slice(0, scopeEnd + 1);
  if (at > 0 && (slash === -1 || at < slash)) {
    return { name: prefix + afterScope.slice(0, at), version: afterScope.slice(at + 1) };
  }
  if (slash > 0) {
    return { name: prefix + afterScope.slice(0, slash), version: afterScope.slice(slash + 1) };
  }
  return void 0;
}
function stripPeers(version) {
  const paren = version.indexOf("(");
  const base = paren === -1 ? version : version.slice(0, paren);
  const underscore = base.indexOf("_");
  return underscore === -1 ? base : base.slice(0, underscore);
}

// packages/core/src/parse/yarn-lock.ts
function parseYarnLock(text) {
  if (!text || typeof text !== "string") {
    return { specs: [], skipped: [] };
  }
  try {
    const out = new LockCollector();
    let block;
    let entries = 0;
    let recognized = false;
    const flush = () => {
      if (block) {
        entries += flushBlock(out, block);
      }
      block = void 0;
    };
    for (const line of text.split(/\r?\n/)) {
      if (/^# yarn lockfile v1\s*$/.test(line) || /^__metadata:\s*$/.test(line)) {
        recognized = true;
      }
      if (/^\S/.test(line)) {
        flush();
        if (!line.startsWith("#") && line.trimEnd().endsWith(":")) {
          block = { descriptors: headerDescriptors(line.trimEnd().slice(0, -1)) };
        }
        continue;
      }
      if (!block) continue;
      const version = /^ {2}version:?\s+"?([^"\s]+)"?\s*$/.exec(line);
      if (version) block.version = version[1];
      const resolved = /^ {2}resolved:?\s+"?([^"\s]+)"?\s*$/.exec(line);
      if (resolved) block.resolved = resolved[1];
    }
    flush();
    if (!recognized && entries === 0) {
      return {
        specs: [],
        skipped: [],
        error: 'Not a yarn.lock: no "# yarn lockfile v1" header, __metadata block or entries found'
      };
    }
    return out.result;
  } catch {
    return { specs: [], skipped: [], error: "Unexpected error parsing yarn.lock" };
  }
}
function headerDescriptors(header) {
  return (header.match(/"[^"]*"|[^,\s]+/g) ?? []).map((d) => d.replace(/^"(.*)"$/, "$1"));
}
function splitDescriptor(descriptor) {
  const at = descriptor.indexOf("@", 1);
  if (at === -1) return void 0;
  return { name: descriptor.slice(0, at), range: descriptor.slice(at + 1) };
}
function flushBlock(out, block) {
  const parts = block.descriptors.map(splitDescriptor);
  const first = parts.find((p) => p !== void 0);
  if (!first) return 0;
  for (const descriptor of block.descriptors) {
    const reason = nonRegistryReason2(descriptor);
    if (reason) {
      out.skip(descriptor, reason);
      return 1;
    }
  }
  const resolvedReason = block.resolved ? nonRegistryReason2(block.resolved) : void 0;
  if (resolvedReason === "git-url") {
    out.skip(block.descriptors[0], "git-url");
    return 1;
  }
  if (/^[\w.-]+\/[\w.-]+(?:#.*)?$/.test(first.range)) {
    out.skip(block.descriptors[0], "git-url");
    return 1;
  }
  if (!block.version) return 1;
  const alias = first.range.startsWith("npm:") ? resolveAlias(block.descriptors[0]) : null;
  out.add(alias && alias.range !== void 0 ? alias.name : first.name, block.version);
  return 1;
}

// packages/core/src/sources/sha1.ts
function sha1Hex(input) {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = (bytes.length + 8 >> 6) + 1 << 6;
  const data = new Uint8Array(paddedLen);
  data.set(bytes);
  data[bytes.length] = 128;
  const view = new DataView(data.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 4294967296));
  view.setUint32(paddedLen - 4, bitLen >>> 0);
  let h0 = 1732584193;
  let h1 = 4023233417;
  let h2 = 2562383102;
  let h3 = 271733878;
  let h4 = 3285377520;
  const w = new Uint32Array(80);
  const rotl = (x, n) => x << n | x >>> 32 - n;
  for (let off = 0; off < paddedLen; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4);
    for (let i = 16; i < 80; i++) w[i] = rotl(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    for (let i = 0; i < 80; i++) {
      let f;
      let k;
      if (i < 20) {
        f = b & c | ~b & d;
        k = 1518500249;
      } else if (i < 40) {
        f = b ^ c ^ d;
        k = 1859775393;
      } else if (i < 60) {
        f = b & c | b & d | c & d;
        k = 2400959708;
      } else {
        f = b ^ c ^ d;
        k = 3395469782;
      }
      const temp = rotl(a, 5) + f + e + k + w[i] >>> 0;
      e = d;
      d = c;
      c = rotl(b, 30) >>> 0;
      b = a;
      a = temp;
    }
    h0 = h0 + a >>> 0;
    h1 = h1 + b >>> 0;
    h2 = h2 + c >>> 0;
    h3 = h3 + d >>> 0;
    h4 = h4 + e >>> 0;
  }
  return [h0, h1, h2, h3, h4].map((h) => h.toString(16).padStart(8, "0")).join("");
}

// packages/core/src/sources/fixture.ts
var FixtureDataSource = class {
  fixtures = /* @__PURE__ */ new Map();
  constructor(fixtureMap) {
    if (fixtureMap) {
      for (const [key, value] of Object.entries(fixtureMap)) {
        this.fixtures.set(key, value);
      }
    }
  }
  /**
   * Register a fixture for a URL or custom key.
   */
  registerFixture(urlOrKey, body) {
    const key = urlOrKey.startsWith("http") ? hashUrl(urlOrKey) : urlOrKey;
    this.fixtures.set(key, body);
  }
  async depsDevPackageVersions(name) {
    const url = `https://api.deps.dev/v3/systems/npm/packages/${encodePackageName(name)}`;
    return this.loadFixture(url);
  }
  async depsDevVersionDetail(name, version) {
    const url = `https://api.deps.dev/v3/systems/npm/packages/${encodePackageName(name)}/versions/${version}`;
    return this.loadFixture(url);
  }
  async depsDevProjectScorecard(repoUrl) {
    const projectKey = repoUrl.replace(/^https?:\/\//, "").split("/").join("%2F");
    const url = `https://api.deps.dev/v3/projects/${projectKey}`;
    return this.loadFixture(url);
  }
  async npmRegistryMetadata(name) {
    const url = `https://registry.npmjs.org/${encodePackageName(name)}`;
    const key = hashUrl(url);
    const fixture = this.fixtures.get(key);
    if (fixture === void 0) {
      return { kind: "source-error", source: "npm-registry", error: `No fixture for ${url}` };
    }
    if (fixture === "NOT_FOUND") {
      return "NOT_FOUND";
    }
    return fixture;
  }
  async npmWeeklyDownloads(name) {
    const url = `https://api.npmjs.org/downloads/point/last-week/${encodePackageName(name)}`;
    return this.loadFixture(url);
  }
  async osvQueryBatch(queries) {
    const first = queries[0];
    const fixture = first ? this.fixtures.get(`osv-batch-${queries.length}-${first.name}@${first.version}`) ?? this.fixtures.get(`osv-batch-${queries.length}-${first.name}`) : this.fixtures.get("osv-batch-0");
    if (fixture === void 0) {
      return {
        kind: "source-error",
        source: "osv-batch",
        error: `No fixture for batch query`
      };
    }
    return fixture;
  }
  async osvPackageVulns(name) {
    const fixture = this.fixtures.get(`osv-query-${name}`);
    if (fixture === void 0) {
      return { kind: "source-error", source: "osv-query", error: `No fixture for ${name}` };
    }
    return fixture;
  }
  async osvVulnDetail(id) {
    const url = `https://api.osv.dev/v1/vulns/${id}`;
    return this.loadFixture(url);
  }
  /**
   * Helper to load and validate fixture.
   */
  async loadFixture(url) {
    const key = hashUrl(url);
    const fixture = this.fixtures.get(key);
    if (fixture === void 0) {
      return {
        kind: "source-error",
        source: "fixture",
        error: `No fixture for ${url}`
      };
    }
    return fixture;
  }
};
function hashUrl(url) {
  return sha1Hex(url);
}
function encodePackageName(name) {
  if (name.startsWith("@")) {
    const [scope, pkgName] = name.split("/");
    return `${scope}%2F${pkgName}`;
  }
  return name;
}

// packages/core/src/sources/live-http.ts
var TIMEOUT_MS = 8e3;
var MAX_RETRIES = 2;
var RETRY_BACKOFF_MS = [250, 1e3];
var CONCURRENCY_LIMIT = 8;
var MAX_RETRY_AFTER_MS = 5e3;
function retryAfterMs(response) {
  const raw = response.headers?.get?.("retry-after")?.trim();
  if (!raw) return void 0;
  const seconds = /^\d+$/.test(raw) ? Number(raw) : (Date.parse(raw) - Date.now()) / 1e3;
  if (!Number.isFinite(seconds) || seconds < 0) return void 0;
  return Math.min(seconds * 1e3, MAX_RETRY_AFTER_MS);
}
var ConcurrencyQueue = class {
  constructor(limit) {
    this.limit = limit;
  }
  activeCount = 0;
  queue = [];
  async run(fn) {
    return new Promise((resolve4, reject) => {
      this.queue.push({
        fn,
        resolve: resolve4,
        reject
      });
      this.process();
    });
  }
  async process() {
    if (this.activeCount >= this.limit || this.queue.length === 0) {
      return;
    }
    this.activeCount++;
    const task = this.queue.shift();
    if (!task) {
      this.activeCount--;
      return;
    }
    try {
      const result = await task.fn();
      task.resolve(result);
    } catch (error) {
      task.reject(error);
    } finally {
      this.activeCount--;
      this.process();
    }
  }
};
var LiveHttpDataSource = class {
  cache = /* @__PURE__ */ new Map();
  concurrencyQueue = new ConcurrencyQueue(CONCURRENCY_LIMIT);
  signal;
  constructor(options = {}) {
    this.signal = options.signal;
  }
  /** Wait before a retry; resolves at once when the data source has been aborted. */
  backoff(ms) {
    return new Promise((resolve4) => {
      const signal = this.signal;
      if (signal?.aborted) return resolve4();
      const onAbort = () => {
        clearTimeout(handle);
        resolve4();
      };
      const handle = setTimeout(() => {
        signal?.removeEventListener("abort", onAbort);
        resolve4();
      }, ms);
      signal?.addEventListener("abort", onAbort, { once: true });
    });
  }
  async depsDevPackageVersions(name) {
    const url = `https://api.deps.dev/v3/systems/npm/packages/${encodePackageName2(name)}`;
    return this.fetchJson(url);
  }
  async depsDevVersionDetail(name, version) {
    const url = `https://api.deps.dev/v3/systems/npm/packages/${encodePackageName2(name)}/versions/${version}`;
    return this.fetchJson(url);
  }
  async depsDevProjectScorecard(repoUrl) {
    const projectKey = repoUrl.replace(/^https?:\/\//, "").split("/").join("%2F");
    const url = `https://api.deps.dev/v3/projects/${projectKey}`;
    return this.fetchJsonWithStatus(url);
  }
  async npmRegistryMetadata(name) {
    const url = `https://registry.npmjs.org/${encodePackageName2(name)}`;
    const result = await this.fetchJsonWithStatus(url);
    if (result === "NOT_FOUND") {
      return "NOT_FOUND";
    }
    return result;
  }
  async npmWeeklyDownloads(name) {
    const url = `https://api.npmjs.org/downloads/point/last-week/${encodePackageName2(name)}`;
    return this.fetchJson(url, true);
  }
  async osvQueryBatch(queries) {
    const url = "https://api.osv.dev/v1/querybatch";
    const osvQueries = queries.map((q) => ({
      package: { name: q.name, ecosystem: "npm" },
      version: q.version
    }));
    const body = { queries: osvQueries };
    return this.postJson(url, body);
  }
  async osvPackageVulns(name) {
    const url = "https://api.osv.dev/v1/query";
    const vulns = [];
    let pageToken;
    for (let page = 0; page < 20; page++) {
      const body = {
        package: { name, ecosystem: "npm" },
        ...pageToken && { page_token: pageToken }
      };
      const result = await this.postJson(
        url,
        body
      );
      if ("kind" in result) return result;
      vulns.push(...result.vulns ?? []);
      pageToken = result.next_page_token;
      if (!pageToken) break;
    }
    return { vulns };
  }
  async osvVulnDetail(id) {
    const url = `https://api.osv.dev/v1/vulns/${id}`;
    return this.fetchJson(url);
  }
  /**
   * Fetch JSON with retry logic and timeout.
   */
  async fetchJson(url, honourRetryAfter = false) {
    return this.concurrencyQueue.run(async () => {
      return this.fetchWithRetry(url, honourRetryAfter);
    });
  }
  /**
   * Fetch JSON with status code handling (404 -> 'NOT_FOUND').
   */
  async fetchJsonWithStatus(url) {
    return this.concurrencyQueue.run(async () => {
      return this.fetchWithRetryAndStatus(url);
    });
  }
  /**
   * POST JSON with retry logic.
   */
  async postJson(url, body) {
    return this.concurrencyQueue.run(async () => {
      return this.postWithRetry(url, body);
    });
  }
  /**
   * Fetch with retry on 429/5xx.
   */
  async fetchWithRetry(url, honourRetryAfter = false) {
    const cached = this.cache.get(url);
    if (cached !== void 0) {
      return cached;
    }
    let retryAfterUsed = false;
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await this.fetchWithTimeout(url);
        if (response.status === 429 || response.status >= 500 && response.status < 600) {
          if (attempt < MAX_RETRIES) {
            const hinted = honourRetryAfter && !retryAfterUsed && response.status === 429 ? retryAfterMs(response) : void 0;
            if (hinted !== void 0) retryAfterUsed = true;
            await this.backoff(hinted ?? RETRY_BACKOFF_MS[attempt]);
            continue;
          }
        }
        if (response.status >= 400 && response.status < 500) {
          return {
            kind: "source-error",
            source: "http",
            error: `HTTP ${response.status}`
          };
        }
        const data = await response.json();
        this.cache.set(url, data);
        return data;
      } catch (error) {
        const msg = error instanceof Error ? error.message : "unknown error";
        if (attempt === MAX_RETRIES || this.signal?.aborted) {
          return {
            kind: "source-error",
            source: "http",
            error: msg
          };
        }
        const delayMs = RETRY_BACKOFF_MS[attempt];
        await this.backoff(delayMs);
      }
    }
    return {
      kind: "source-error",
      source: "http",
      error: "max retries exceeded"
    };
  }
  /**
   * Fetch with status code awareness (404 -> 'NOT_FOUND').
   */
  async fetchWithRetryAndStatus(url) {
    const cached = this.cache.get(url);
    if (cached !== void 0) {
      if (cached === "NOT_FOUND") {
        return "NOT_FOUND";
      }
      return cached;
    }
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await this.fetchWithTimeout(url);
        if (response.status === 404) {
          this.cache.set(url, "NOT_FOUND");
          return "NOT_FOUND";
        }
        if (response.status === 429 || response.status >= 500 && response.status < 600) {
          if (attempt < MAX_RETRIES) {
            const delayMs = RETRY_BACKOFF_MS[attempt];
            await this.backoff(delayMs);
            continue;
          }
        }
        if (response.status >= 400 && response.status < 500) {
          return {
            kind: "source-error",
            source: "http",
            error: `HTTP ${response.status}`
          };
        }
        const data = await response.json();
        this.cache.set(url, data);
        return data;
      } catch (error) {
        const msg = error instanceof Error ? error.message : "unknown error";
        if (attempt === MAX_RETRIES || this.signal?.aborted) {
          return {
            kind: "source-error",
            source: "http",
            error: msg
          };
        }
        const delayMs = RETRY_BACKOFF_MS[attempt];
        await this.backoff(delayMs);
      }
    }
    return {
      kind: "source-error",
      source: "http",
      error: "max retries exceeded"
    };
  }
  /**
   * POST with retry on 429/5xx.
   */
  async postWithRetry(url, body) {
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await this.fetchWithTimeout(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        });
        if (response.status === 429 || response.status >= 500 && response.status < 600) {
          if (attempt < MAX_RETRIES) {
            const delayMs = RETRY_BACKOFF_MS[attempt];
            await this.backoff(delayMs);
            continue;
          }
        }
        if (response.status >= 400 && response.status < 500) {
          return {
            kind: "source-error",
            source: "http",
            error: `HTTP ${response.status}`
          };
        }
        const data = await response.json();
        return data;
      } catch (error) {
        const msg = error instanceof Error ? error.message : "unknown error";
        if (attempt === MAX_RETRIES || this.signal?.aborted) {
          return {
            kind: "source-error",
            source: "http",
            error: msg
          };
        }
        const delayMs = RETRY_BACKOFF_MS[attempt];
        await this.backoff(delayMs);
      }
    }
    return {
      kind: "source-error",
      source: "http",
      error: "max retries exceeded"
    };
  }
  /**
   * Fetch with 8s timeout via AbortController.
   */
  async fetchWithTimeout(url, init) {
    const controller = new AbortController();
    const timeoutHandle = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const onOuterAbort = () => controller.abort();
    if (this.signal?.aborted) {
      clearTimeout(timeoutHandle);
      throw new Error("aborted");
    }
    this.signal?.addEventListener("abort", onOuterAbort, { once: true });
    try {
      return await fetch(url, { ...init, signal: controller.signal });
    } finally {
      clearTimeout(timeoutHandle);
      this.signal?.removeEventListener("abort", onOuterAbort);
    }
  }
};
function encodePackageName2(name) {
  if (name.startsWith("@")) {
    const [scope, pkgName] = name.split("/");
    return `${scope}%2F${pkgName}`;
  }
  return name;
}

// packages/cli/src/data-source.ts
import { readFileSync } from "node:fs";
var FIXTURE_MAP_ENV = "GRAVEWARD_FIXTURE_MAP";
function createDataSource(env = process.env) {
  const mapPath = env[FIXTURE_MAP_ENV];
  if (!mapPath) {
    return new LiveHttpDataSource();
  }
  const map = JSON.parse(readFileSync(mapPath, "utf8"));
  const dataSource = new FixtureDataSource();
  for (const [key, body] of Object.entries(map)) {
    if (!key.startsWith("_")) {
      dataSource.registerFixture(key, body);
    }
  }
  return dataSource;
}

// packages/cli/src/workspace.ts
import { readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
var MAX_DIRECTORIES = 5e3;
async function readText(path) {
  try {
    return await readFile(path, "utf8");
  } catch {
    return void 0;
  }
}
function ancestors(dir) {
  const out = [];
  for (let d = dir; ; d = dirname(d)) {
    out.push(d);
    if (dirname(d) === d) return out;
  }
}
function pnpmPatterns(yaml) {
  const out = [];
  let inPackages = false;
  for (const raw of yaml.split(/\r?\n/)) {
    const line = raw.replace(/\s+#.*$/, "").trimEnd();
    if (!line.trim()) continue;
    if (/^\S/.test(line)) {
      inPackages = /^packages\s*:\s*$/.test(line);
      continue;
    }
    const item = inPackages ? /^\s*-\s*(.+)$/.exec(line) : null;
    if (item) out.push(item[1].trim().replace(/^(["'])(.*)\1$/, "$2"));
  }
  return out;
}
function manifestPatterns(text) {
  try {
    const pkg = JSON.parse(text);
    const ws = pkg.workspaces;
    const list = Array.isArray(ws) ? ws : ws?.packages;
    return Array.isArray(list) ? list.filter((p) => typeof p === "string") : [];
  } catch {
    return [];
  }
}
async function subdirectories(dir) {
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    return entries.filter((e) => e.isDirectory() && e.name !== "node_modules" && !e.name.startsWith(".")).map((e) => e.name);
  } catch {
    return [];
  }
}
async function expandGlob(root, pattern, budget) {
  const segments = pattern.replace(/^\.\//, "").replace(/\/+$/, "").split("/").filter(Boolean);
  const found = [];
  const walk = async (base, i) => {
    if (budget.left-- <= 0) return;
    if (i === segments.length) {
      found.push(base);
      return;
    }
    const segment = segments[i];
    if (segment === "**") {
      await walk(base, i + 1);
      for (const name of await subdirectories(base)) await walk(join(base, name), i);
    } else if (segment.includes("*")) {
      const escaped = segment.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*");
      const re = new RegExp(`^${escaped}$`);
      for (const name of await subdirectories(base)) {
        if (re.test(name)) await walk(join(base, name), i + 1);
      }
    } else {
      await walk(join(base, segment), i + 1);
    }
  };
  await walk(root, 0);
  return found;
}
async function workspaceNames(dir) {
  for (const d of ancestors(dir)) {
    const manifest = await readText(join(d, "package.json"));
    const yaml = await readText(join(d, "pnpm-workspace.yaml"));
    const patterns = [
      ...manifest ? manifestPatterns(manifest) : [],
      ...yaml ? pnpmPatterns(yaml) : []
    ];
    if (patterns.length === 0) continue;
    const budget = { left: MAX_DIRECTORIES };
    const members = /* @__PURE__ */ new Set();
    for (const pattern of patterns.filter((p) => !p.startsWith("!"))) {
      for (const m of await expandGlob(d, pattern, budget)) members.add(m);
    }
    for (const pattern of patterns.filter((p) => p.startsWith("!"))) {
      for (const m of await expandGlob(d, pattern.slice(1), budget)) members.delete(m);
    }
    const names = [];
    for (const member of members) {
      const text = await readText(join(member, "package.json"));
      try {
        const name = JSON.parse(text ?? "").name;
        if (typeof name === "string") names.push(name);
      } catch {
      }
    }
    return names;
  }
  return [];
}
async function privateScopes(dir) {
  const seen = /* @__PURE__ */ new Map();
  for (const d of ancestors(dir)) {
    const text = await readText(join(d, ".npmrc"));
    if (!text) continue;
    for (const line of text.split(/\r?\n/)) {
      const m = /^\s*(@[^:\s=]+):registry\s*=\s*(.*?)\s*$/.exec(line);
      if (!m || seen.has(m[1])) continue;
      const url = m[2].replace(/^(["'])(.*)\1$/, "$2");
      seen.set(m[1], !/^https?:\/\/registry\.npmjs\.org(?:[/:]|$)/i.test(url));
    }
  }
  return [...seen].filter(([, isPrivate]) => isPrivate).map(([scope]) => scope);
}
async function readProjectContext(dir) {
  return { workspaceNames: await workspaceNames(dir), privateScopes: await privateScopes(dir) };
}
function withoutLocalPackages(specs, context) {
  const names = new Set(context.workspaceNames);
  const scopes = new Set(context.privateScopes);
  return specs.filter((s) => !names.has(s.name) && !scopes.has(s.name.split("/")[0]));
}

// packages/cli/src/hook.ts
import { access, readFile as readFile2 } from "node:fs/promises";
import { join as join2, resolve as resolve2 } from "node:path";

// packages/cli/src/bare-install.ts
import { homedir } from "node:os";
import { isAbsolute, resolve } from "node:path";
var BARE_SUBCOMMANDS = {
  npm: [...NPM_INSTALL_ALIASES, "ci"],
  pnpm: ["install", "i"],
  yarn: ["install"],
  bun: ["install", "i"]
};
var DIR_FLAGS = ["--prefix", "--cwd", "--dir", "-C"];
function splitSegments(command) {
  const segments = [];
  let current = "";
  let quote = "";
  for (let i = 0; i < command.length; i++) {
    const ch = command[i];
    if (quote) {
      if (ch === quote && command[i - 1] !== "\\") quote = "";
      current += ch;
      continue;
    }
    if ((ch === '"' || ch === "'" || ch === "`") && command[i - 1] !== "\\") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === ";" || ch === "\n" || ch === "|" || ch === "&") {
      if (ch === "&" && (command[i - 1] === ">" || command[i - 1] === "<")) {
        current += ch;
        continue;
      }
      if ((ch === "|" || ch === "&") && command[i + 1] === ch) i++;
      segments.push(current);
      current = "";
      continue;
    }
    current += ch;
  }
  segments.push(current);
  return segments.map((s) => s.trim()).filter(Boolean);
}
function words(segment) {
  const out = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let m;
  while ((m = re.exec(segment)) !== null) {
    out.push(m[1] ?? m[2] ?? m[3]);
  }
  return out;
}
function expandHome(dir) {
  return dir === "~" || dir.startsWith("~/") ? homedir() + dir.slice(1) : dir;
}
function cdTarget(tokens, current) {
  if (tokens[0] !== "cd") return void 0;
  const args = tokens.slice(1).filter((t) => t !== "--");
  if (args.length !== 1 || args[0].startsWith("-") || /[$`]/.test(args[0])) return void 0;
  const dir = expandHome(args[0]);
  return isAbsolute(dir) ? resolve(dir) : resolve(current, dir);
}
function bareInstallDir(tokens, current) {
  const manager = tokens[0];
  if (!(manager in BARE_SUBCOMMANDS)) return void 0;
  if (tokens.some((t) => ["--help", "-h", "--version", "-v"].includes(t))) return void 0;
  let dir = current;
  const positionals = [];
  for (let i = 1; i < tokens.length; i++) {
    const t = tokens[i];
    if (/^\d*[<>]/.test(t)) {
      if (/^\d*>>?$|^\d*<$/.test(t)) i++;
      continue;
    }
    const [flag, inline] = t.split(/=(.*)/s, 2);
    if (DIR_FLAGS.includes(flag)) {
      const value = inline ?? tokens[++i];
      if (value === void 0) return void 0;
      dir = isAbsolute(value) ? resolve(value) : resolve(dir, value);
    } else if (takesValue(manager, flag)) {
      if (inline === void 0) i++;
    } else if (!t.startsWith("-")) {
      positionals.push(t);
    }
  }
  if (positionals.length === 0) {
    return manager === "yarn" ? dir : void 0;
  }
  return positionals.length === 1 && BARE_SUBCOMMANDS[manager].includes(positionals[0]) ? dir : void 0;
}
function findBareInstallDirs(command, startDir) {
  const dirs = [];
  let current = resolve(startDir);
  for (const segment of splitSegments(command)) {
    const tokens = words(segment);
    if (tokens.length === 0) continue;
    const moved = cdTarget(tokens, current);
    if (moved) {
      current = moved;
      continue;
    }
    const dir = bareInstallDir(tokens, current);
    if (dir && !dirs.includes(dir)) dirs.push(dir);
  }
  return dirs;
}

// packages/cli/src/hook.ts
var FAIL_CLOSED_ENV = "GRAVEWARD_FAIL_CLOSED";
var ALLOW = { exitCode: 0, stdout: "", stderr: "" };
var CONCURRENCY = 8;
async function readManifestFromDisk(dir) {
  try {
    return await readFile2(join2(dir, "package.json"), "utf8");
  } catch {
    return void 0;
  }
}
async function hasLocalBinOnDisk(dir, name) {
  try {
    await access(join2(dir, "node_modules", ".bin", name));
    return true;
  } catch {
    return false;
  }
}
async function dropLocalRunners(specs, dir, hasLocalBin) {
  const kept = [];
  for (const spec of specs) {
    const local = spec.runner && !spec.range && !spec.alias && await hasLocalBin(dir, binName(spec.name));
    if (!local) kept.push(spec);
  }
  return kept;
}
function binName(name) {
  return name.slice(name.lastIndexOf("/") + 1);
}
function extractCommand(payload) {
  if (!payload || typeof payload !== "object") {
    return void 0;
  }
  const toolInput = payload.tool_input;
  if (typeof toolInput === "string") {
    return toolInput;
  }
  if (toolInput && typeof toolInput === "object") {
    const command = toolInput.command;
    if (typeof command === "string") {
      return command;
    }
  }
  return void 0;
}
function startDirectory(payload, fallback) {
  const p = payload ?? {};
  const base = typeof p.cwd === "string" && p.cwd ? resolve2(p.cwd) : resolve2(fallback);
  const toolInput = p.tool_input;
  if (toolInput && typeof toolInput === "object") {
    const cwd = toolInput.cwd;
    if (typeof cwd === "string" && cwd) return resolve2(base, cwd);
  }
  return base;
}
async function decideHook(input, makeDataSource, options = {}) {
  if (!input.trim()) {
    return failOpen("hook received no input");
  }
  let payload;
  try {
    payload = JSON.parse(input);
  } catch {
    return failOpen("hook input is not JSON");
  }
  const command = extractCommand(payload);
  if (!command) {
    return ALLOW;
  }
  try {
    const startDir = startDirectory(payload, options.cwd ?? process.cwd());
    const parsed = parseInstallCommand(command);
    const named = await dropLocalRunners(
      parsed.specs,
      startDir,
      options.hasLocalBin ?? hasLocalBinOnDisk
    );
    const specs = named.length ? withoutLocalPackages(named, await readProjectContext(startDir)) : named;
    const origins = /* @__PURE__ */ new Map();
    const notes = [];
    const seen = new Set(specs.map((s) => s.rawSpec));
    const readManifest = options.readManifest ?? readManifestFromDisk;
    const bareDirs = command.length > MAX_COMMAND_LENGTH ? [] : findBareInstallDirs(stripComments(stripHeredocs(command)), startDir);
    for (const dir of bareDirs) {
      const text = await readManifest(dir);
      if (text === void 0) continue;
      const manifest = parsePackageJson(text, await readProjectContext(dir));
      if (manifest.error) {
        notes.push(`Graveward error: ${join2(dir, "package.json")}: ${manifest.error}
`);
        continue;
      }
      for (const spec of manifest.specs) {
        if (seen.has(spec.rawSpec)) continue;
        seen.add(spec.rawSpec);
        specs.push(spec);
        origins.set(spec, join2(dir, "package.json"));
      }
    }
    const failClosed = (options.env ?? process.env)[FAIL_CLOSED_ENV] === "1";
    const blind = blindNote(parsed.dynamic);
    if (specs.length === 0) {
      const empty = withBlindNote(ALLOW, blind, failClosed);
      return notes.length ? { ...empty, stderr: notes.join("") + empty.stderr } : empty;
    }
    const results = await checkSpecs(specs, makeDataSource(), { concurrency: CONCURRENCY });
    const decision = withBlindNote(toDecision(results, origins, failClosed), blind, failClosed);
    return notes.length ? { ...decision, stderr: notes.join("") + decision.stderr } : decision;
  } catch (error) {
    return failOpen(error instanceof Error ? error.message : String(error));
  }
}
function blindNote(reasons) {
  return reasons?.length ? `Graveward cannot see which packages this command installs (${reasons.join(", ")}); check them with graveward check before installing.
` : "";
}
function withBlindNote(decision, note, failClosed) {
  if (!note) return decision;
  if (decision.exitCode === 2) return { ...decision, stderr: decision.stderr + note };
  if (failClosed) return { exitCode: 2, stdout: "", stderr: decision.stdout + note };
  return { ...decision, stdout: decision.stdout + note };
}
function failOpen(reason) {
  return { exitCode: 0, stdout: "", stderr: `Graveward error: ${reason}
` };
}
function toDecision(results, origins = /* @__PURE__ */ new Map(), failClosed = false) {
  const unknown = results.filter((r) => r.verdict === "UNKNOWN");
  const blocked = results.filter(
    (r) => r.action === "BLOCK" || failClosed && r.verdict === "UNKNOWN"
  );
  const warned = results.filter((r) => r.action === "WARN");
  const unverified = unknown.map(
    (r) => `Graveward could not verify ${r.spec.name} (${evidenceText(r)}); proceed with care and tell the user.
`
  ).join("");
  const list = (rs) => rs.map((r) => `  - ${describe(r, origins.get(r.spec))}`).join("\n") + "\n";
  const warning = "Graveward warning: these packages are deprecated, abandoned or have known issues. Prefer the suggested successor and tell the user.\n" + list(warned);
  if (blocked.length > 0) {
    const failClosedNote = failClosed && unknown.length > 0 ? `${FAIL_CLOSED_ENV}=1 is set, so packages Graveward could not verify are blocked.
` : "";
    return {
      exitCode: 2,
      stdout: "",
      stderr: `Graveward blocked ${blocked.length} package(s). Do not install them. Use the suggested successor instead, or ask the user.
` + list(blocked) + (warned.length > 0 ? warning : "") + (failClosed ? failClosedNote : unverified)
    };
  }
  if (warned.length > 0 || unknown.length > 0) {
    return {
      exitCode: 0,
      stdout: (warned.length > 0 ? warning : "") + unverified,
      stderr: ""
    };
  }
  return ALLOW;
}
function evidenceText(result) {
  return result.evidence.map((e) => e.detail).join("; ");
}
function describe(result, origin) {
  const evidence = result.evidence.map((e) => `${e.kind}: ${e.detail}`).join("; ");
  const successor = result.successor ? ` Try: ${result.successor.value}` : "";
  const from = origin ? ` [declared in ${origin}]` : "";
  return `${result.spec.rawSpec}: ${result.verdict} (${evidence})${successor}${from}`;
}

// packages/cli/src/main.ts
var EXIT_OK = 0;
var EXIT_BLOCK = 2;
var EXIT_ERROR = 1;
var VERSION = "1.0.0";
async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    printUsage();
    return finish(EXIT_ERROR);
  }
  const command = args[0];
  switch (command) {
    case "check":
      await handleCheck(args.slice(1));
      break;
    case "scan":
      await handleScan(args.slice(1));
      break;
    case "hook":
      await handleHook();
      break;
    case "--help":
    case "-h":
      printUsage();
      finish(EXIT_OK);
      break;
    default:
      console.error(`Unknown command: ${command}`);
      printUsage();
      finish(EXIT_ERROR);
  }
}
function finish(code) {
  process.exitCode = code;
  process.stdout.write("", () => process.stderr.write("", () => process.exit(code)));
}
function printUsage() {
  console.log(`
Graveward CLI v${VERSION} - Package dependency quality gate

Usage:
  graveward check <specs...> [options]
    Check package specs from command line

  graveward scan <file> [options]
    Scan package.json, package-lock.json, pnpm-lock.yaml or yarn.lock
    Without a file: the first of package-lock.json, pnpm-lock.yaml, yarn.lock,
    package.json in the current directory

  graveward hook
    Read Kiro PreToolUse JSON from stdin and check install commands

Options:
  --json       Output as JSON array
  --markdown   Output in markdown format

Examples:
  graveward check react lodash request
  graveward check request@^2.0.0
  graveward scan package.json
  graveward scan package-lock.json
  graveward scan pnpm-lock.yaml
  graveward scan yarn.lock
  graveward scan
  cat hook-input.json | graveward hook
`);
}
function outputResults(results) {
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(results, null, 2));
  } else if (process.argv.includes("--markdown")) {
    printMarkdown(results);
  } else {
    printText(results);
  }
}
async function handleCheck(specs) {
  if (specs.length === 0) {
    console.error("Error: check command requires at least one spec");
    return finish(EXIT_ERROR);
  }
  const actualSpecs = specs.filter((s) => !s.startsWith("-"));
  if (actualSpecs.length === 0) {
    console.error("Error: check command requires at least one package spec");
    return finish(EXIT_ERROR);
  }
  const results = await check(actualSpecs, createDataSource());
  outputResults(results);
  return finish(results.some((r) => r.action === "BLOCK") ? EXIT_BLOCK : EXIT_OK);
}
async function handleScan(args) {
  const filePath = args.find((a) => !a.startsWith("-")) ?? await findManifest();
  if (!filePath) {
    console.error(
      `Error: scan command requires a file path, and none of ${MANIFEST_FILES.join(", ")} is in the current directory`
    );
    return finish(EXIT_ERROR);
  }
  let content;
  try {
    content = await readFile3(filePath, "utf8");
  } catch (err) {
    console.error(`Error: cannot read ${filePath}: ${err instanceof Error ? err.message : err}`);
    return finish(EXIT_ERROR);
  }
  if (!content.trim()) {
    console.error(`Error: ${filePath} is empty`);
    return finish(EXIT_ERROR);
  }
  const isLock = filePath.endsWith("package-lock.json") || filePath.endsWith("package-lock");
  const parsed = isLock ? parsePackageLock(content) : filePath.endsWith("pnpm-lock.yaml") ? parsePnpmLock(content) : filePath.endsWith("yarn.lock") ? parseYarnLock(content) : parsePackageJson(content, await readProjectContext(dirname2(resolve3(filePath))));
  if (parsed.error) {
    console.error(`Error: ${filePath}: ${parsed.error}`);
    return finish(EXIT_ERROR);
  }
  const results = parsed.specs.length ? await checkSpecs(parsed.specs, createDataSource()) : [];
  outputResults(results);
  outputSkipped(parsed.skipped, results.length);
  return finish(results.some((r) => r.action === "BLOCK") ? EXIT_BLOCK : EXIT_OK);
}
var MANIFEST_FILES = ["package-lock.json", "pnpm-lock.yaml", "yarn.lock", "package.json"];
async function findManifest() {
  for (const file of MANIFEST_FILES) {
    try {
      await access2(file);
      return file;
    } catch {
    }
  }
  return void 0;
}
var SKIP_TEXT = {
  "local-path": "local-path",
  "git-url": "git-url",
  tarball: "tarball",
  "file:": "file:",
  workspace: "workspace package",
  "private-registry": "private registry"
};
function outputSkipped(skipped, checked) {
  const json = process.argv.includes("--json");
  const markdown = process.argv.includes("--markdown");
  if (checked === 0 && !json) {
    console.log(skipped.length ? "0 dependencies checked" : "0 dependencies");
    if (markdown && skipped.length) {
      console.log("\n| Package | Verdict | Action | Evidence |");
      console.log("|---------|---------|--------|----------|");
    }
  }
  for (const s of skipped) {
    if (json) {
      console.error(
        `[SKIP] ${s.raw} - skipped, not checked against the registry (${SKIP_TEXT[s.reason]})`
      );
    } else if (markdown) {
      console.log(
        `| ${s.raw} | - | SKIPPED | not checked against the registry (${SKIP_TEXT[s.reason]}) |`
      );
    } else {
      console.log(
        `[SKIP] ${s.raw} - skipped, not checked against the registry (${SKIP_TEXT[s.reason]})`
      );
    }
  }
}
async function handleHook() {
  const input = await readAllStdin();
  const decision = await decideHook(input, createDataSource);
  process.stdout.write(
    decision.stdout,
    () => process.stderr.write(decision.stderr, () => finish(decision.exitCode))
  );
}
function printText(results) {
  for (const r of results) {
    const action = r.action === "BLOCK" ? "[BLOCK]" : r.action === "WARN" ? "[WARN]" : "[ALLOW]";
    const successor = r.successor ? ` (try: ${r.successor.value})` : "";
    console.log(`${action} ${r.spec.rawSpec} - ${r.verdict}${successor}`);
  }
}
function printMarkdown(results) {
  console.log("| Package | Verdict | Action | Evidence |");
  console.log("|---------|---------|--------|----------|");
  for (const r of results) {
    const evidence = r.evidence.map((e) => e.kind).join(", ");
    console.log(`| ${r.spec.rawSpec} | ${r.verdict} | ${r.action} | ${evidence} |`);
  }
}
function readAllStdin() {
  return new Promise((resolve4, reject) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => data += chunk);
    process.stdin.on("end", () => resolve4(data));
    process.stdin.on("error", reject);
  });
}
main().catch((err) => {
  console.error(`Fatal error: ${err instanceof Error ? err.message : String(err)}`);
  finish(EXIT_ERROR);
});
