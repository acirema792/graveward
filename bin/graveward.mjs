#!/usr/bin/env node
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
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

// <define:__GRAVEWARD_DATA__>
var define_GRAVEWARD_DATA_default;
var init_define_GRAVEWARD_DATA = __esm({
  "<define:__GRAVEWARD_DATA__>"() {
    define_GRAVEWARD_DATA_default = { "successors.json": '{\n  "request": {\n    "kind": "package",\n    "value": "node-fetch",\n    "sourceUrl": "https://registry.npmjs.org/node-fetch",\n    "reason": "request is deprecated, use node-fetch or undici"\n  },\n  "request-promise": {\n    "kind": "package",\n    "value": "got",\n    "sourceUrl": "https://registry.npmjs.org/got",\n    "reason": "request-promise is deprecated, use got or axios"\n  },\n  "left-pad": {\n    "kind": "package",\n    "value": "pad-start",\n    "sourceUrl": "https://registry.npmjs.org/pad-start",\n    "reason": "left-pad is deprecated, use string padding methods or pad-start"\n  },\n  "tslint": {\n    "kind": "package",\n    "value": "eslint",\n    "sourceUrl": "https://registry.npmjs.org/eslint",\n    "reason": "tslint is deprecated, use eslint with typescript-eslint plugin"\n  },\n  "istanbul": {\n    "kind": "package",\n    "value": "nyc",\n    "sourceUrl": "https://registry.npmjs.org/nyc",\n    "reason": "istanbul is deprecated, use nyc"\n  },\n  "node-uuid": {\n    "kind": "package",\n    "value": "uuid",\n    "sourceUrl": "https://registry.npmjs.org/uuid",\n    "reason": "node-uuid is deprecated, use uuid"\n  },\n  "q": {\n    "kind": "package",\n    "value": "bluebird",\n    "sourceUrl": "https://registry.npmjs.org/bluebird",\n    "reason": "q is deprecated, use native promises or bluebird"\n  },\n  "path-is-absolute": {\n    "kind": "package",\n    "value": "path",\n    "sourceUrl": "https://registry.npmjs.org/path",\n    "reason": "path-is-absolute is deprecated, use path.isAbsolute (Node.js built-in)"\n  },\n  "@babel/polyfill": {\n    "kind": "package",\n    "value": "core-js",\n    "sourceUrl": "https://registry.npmjs.org/core-js",\n    "reason": "@babel/polyfill is deprecated, use core-js directly"\n  },\n  "moment": {\n    "kind": "package",\n    "value": "date-fns",\n    "sourceUrl": "https://registry.npmjs.org/date-fns",\n    "reason": "moment is deprecated, use date-fns or dayjs"\n  },\n  "node-sass": {\n    "kind": "package",\n    "value": "sass",\n    "sourceUrl": "https://registry.npmjs.org/sass",\n    "reason": "node-sass is deprecated, use sass (Dart Sass)"\n  },\n  "gulp-util": {\n    "kind": "package",\n    "value": "plugin-error",\n    "sourceUrl": "https://registry.npmjs.org/plugin-error",\n    "reason": "gulp-util is deprecated, use plugin-error and other modern utilities"\n  },\n  "har-validator": {\n    "kind": "package",\n    "value": "har-validator",\n    "sourceUrl": "https://registry.npmjs.org/har-validator",\n    "reason": "har-validator is deprecated, use har-validator or custom validation"\n  }\n}\n', "popular.json": '[\n  {\n    "name": "debug",\n    "weeklyDownloads": 917811988\n  },\n  {\n    "name": "chalk",\n    "weeklyDownloads": 625789446\n  },\n  {\n    "name": "ajv",\n    "weeklyDownloads": 512535748\n  },\n  {\n    "name": "zod",\n    "weeklyDownloads": 434677044\n  },\n  {\n    "name": "typescript",\n    "weeklyDownloads": 423733324\n  },\n  {\n    "name": "postcss",\n    "weeklyDownloads": 416018037\n  },\n  {\n    "name": "uuid",\n    "weeklyDownloads": 371232931\n  },\n  {\n    "name": "undici",\n    "weeklyDownloads": 333581874\n  },\n  {\n    "name": "node-fetch",\n    "weeklyDownloads": 286995410\n  },\n  {\n    "name": "vite",\n    "weeklyDownloads": 275756940\n  },\n  {\n    "name": "react",\n    "weeklyDownloads": 257515717\n  },\n  {\n    "name": "react-dom",\n    "weeklyDownloads": 243426623\n  },\n  {\n    "name": "eslint",\n    "weeklyDownloads": 199823257\n  },\n  {\n    "name": "express",\n    "weeklyDownloads": 198912592\n  },\n  {\n    "name": "lodash",\n    "weeklyDownloads": 197356363\n  },\n  {\n    "name": "prettier",\n    "weeklyDownloads": 182158652\n  },\n  {\n    "name": "tailwindcss",\n    "weeklyDownloads": 175744813\n  },\n  {\n    "name": "axios",\n    "weeklyDownloads": 139000967\n  },\n  {\n    "name": "date-fns",\n    "weeklyDownloads": 114737763\n  },\n  {\n    "name": "dayjs",\n    "weeklyDownloads": 109565194\n  },\n  {\n    "name": "immer",\n    "weeklyDownloads": 91472691\n  },\n  {\n    "name": "zustand",\n    "weeklyDownloads": 90077836\n  },\n  {\n    "name": "@tanstack/react-query",\n    "weeklyDownloads": 85964535\n  },\n  {\n    "name": "next",\n    "weeklyDownloads": 83174296\n  },\n  {\n    "name": "react-router",\n    "weeklyDownloads": 77453688\n  },\n  {\n    "name": "webpack",\n    "weeklyDownloads": 71190540\n  },\n  {\n    "name": "framer-motion",\n    "weeklyDownloads": 68814924\n  },\n  {\n    "name": "react-hook-form",\n    "weeklyDownloads": 61603586\n  },\n  {\n    "name": "jest",\n    "weeklyDownloads": 58131887\n  },\n  {\n    "name": "moment",\n    "weeklyDownloads": 48824526\n  },\n  {\n    "name": "cross-env",\n    "weeklyDownloads": 35543296\n  },\n  {\n    "name": "joi",\n    "weeklyDownloads": 31622718\n  },\n  {\n    "name": "vue",\n    "weeklyDownloads": 26111119\n  },\n  {\n    "name": "cssnano",\n    "weeklyDownloads": 22570424\n  },\n  {\n    "name": "yup",\n    "weeklyDownloads": 15174806\n  },\n  {\n    "name": "request",\n    "weeklyDownloads": 13018920\n  },\n  {\n    "name": "svelte",\n    "weeklyDownloads": 9937458\n  },\n  {\n    "name": "ky",\n    "weeklyDownloads": 9506951\n  },\n  {\n    "name": "angular",\n    "weeklyDownloads": 602402\n  },\n  {\n    "name": "babel",\n    "weeklyDownloads": 142973\n  },\n  {\n    "name": "got",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "cli-color",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "ansi-styles",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "picocolors",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "pino",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "bunyan",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "winston",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "loglevel",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "dotenv",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "configstore",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "envinfo",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "execa",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "listr",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "ora",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "meow",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "yargs",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "commander",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "cac",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "clipanion",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "clap",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "semver",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "nanoid",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "cuid",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "shortid",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "underscore",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "ramda",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "lodash-es",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "luxon",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "timeago",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "koa",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "fastify",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "hapi",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "sveltekit",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "preact",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "solid-js",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "nuxt",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "remix",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "astro",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "parcel",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "esbuild",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "rollup",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "swc",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "terser",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "vitest",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "cypress",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "playwright",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "playwright-core",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "stylelint",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "lint-staged",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "husky",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "gitmoji",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "commitlint",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "conventional-changelog",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "standard-version",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "nodemon",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "pm2",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "forever",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "supervisor",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "mocha",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "jasmine",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "tape",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "ava",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "sinon",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "proxyquire",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "rewire",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "mockery",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "chai",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "expect",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "should",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "assert",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "power-assert",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "superagent",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "marked",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "gray-matter",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "remark",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "unified",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "rehype",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "cheerio",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "jsdom",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "puppeteer",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "crawlee",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "pdfkit",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "docx",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "xlsx",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "csv",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "json5",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "crypto-js",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "lodash-fp",\n    "weeklyDownloads": 0\n  },\n  {\n    "name": "polka",\n    "weeklyDownloads": 0\n  }\n]\n' };
  }
});

// node_modules/semver/internal/constants.js
var require_constants = __commonJS({
  "node_modules/semver/internal/constants.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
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
    init_define_GRAVEWARD_DATA();
    var debug = typeof process === "object" && process.env && process.env.NODE_DEBUG && /\bsemver\b/i.test(process.env.NODE_DEBUG) ? (...args) => console.error("SEMVER", ...args) : () => {
    };
    module.exports = debug;
  }
});

// node_modules/semver/internal/re.js
var require_re = __commonJS({
  "node_modules/semver/internal/re.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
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
    init_define_GRAVEWARD_DATA();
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
    init_define_GRAVEWARD_DATA();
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
    init_define_GRAVEWARD_DATA();
    var debug = require_debug();
    var { MAX_LENGTH, MAX_SAFE_INTEGER } = require_constants();
    var { safeRe: re, t } = require_re();
    var parseOptions = require_parse_options();
    var { compareIdentifiers } = require_identifiers();
    var isPrereleaseIdentifier = (prerelease, identifier) => {
      const identifiers = identifier.split(".");
      if (identifiers.length > prerelease.length) {
        return false;
      }
      for (let i = 0; i < identifiers.length; i++) {
        if (compareIdentifiers(prerelease[i], identifiers[i]) !== 0) {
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
              let prerelease = [identifier, base];
              if (identifierBase === false) {
                prerelease = [identifier];
              }
              if (isPrereleaseIdentifier(this.prerelease, identifier)) {
                const prereleaseBase = this.prerelease[identifier.split(".").length];
                if (isNaN(prereleaseBase)) {
                  this.prerelease = prerelease;
                }
              } else {
                this.prerelease = prerelease;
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
    init_define_GRAVEWARD_DATA();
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
    init_define_GRAVEWARD_DATA();
    var parse = require_parse();
    var valid = (version, options) => {
      const v = parse(version, options);
      return v ? v.version : null;
    };
    module.exports = valid;
  }
});

// node_modules/semver/functions/clean.js
var require_clean = __commonJS({
  "node_modules/semver/functions/clean.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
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
    init_define_GRAVEWARD_DATA();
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
    init_define_GRAVEWARD_DATA();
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
    init_define_GRAVEWARD_DATA();
    var SemVer = require_semver();
    var major = (a, loose) => new SemVer(a, loose).major;
    module.exports = major;
  }
});

// node_modules/semver/functions/minor.js
var require_minor = __commonJS({
  "node_modules/semver/functions/minor.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
    var SemVer = require_semver();
    var minor = (a, loose) => new SemVer(a, loose).minor;
    module.exports = minor;
  }
});

// node_modules/semver/functions/patch.js
var require_patch = __commonJS({
  "node_modules/semver/functions/patch.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
    var SemVer = require_semver();
    var patch = (a, loose) => new SemVer(a, loose).patch;
    module.exports = patch;
  }
});

// node_modules/semver/functions/prerelease.js
var require_prerelease = __commonJS({
  "node_modules/semver/functions/prerelease.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
    var parse = require_parse();
    var prerelease = (version, options) => {
      const parsed = parse(version, options);
      return parsed && parsed.prerelease.length ? parsed.prerelease : null;
    };
    module.exports = prerelease;
  }
});

// node_modules/semver/functions/compare.js
var require_compare = __commonJS({
  "node_modules/semver/functions/compare.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
    var SemVer = require_semver();
    var compare = (a, b, loose) => new SemVer(a, loose).compare(new SemVer(b, loose));
    module.exports = compare;
  }
});

// node_modules/semver/functions/rcompare.js
var require_rcompare = __commonJS({
  "node_modules/semver/functions/rcompare.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
    var compare = require_compare();
    var rcompare = (a, b, loose) => compare(b, a, loose);
    module.exports = rcompare;
  }
});

// node_modules/semver/functions/compare-loose.js
var require_compare_loose = __commonJS({
  "node_modules/semver/functions/compare-loose.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
    var compare = require_compare();
    var compareLoose = (a, b) => compare(a, b, true);
    module.exports = compareLoose;
  }
});

// node_modules/semver/functions/compare-build.js
var require_compare_build = __commonJS({
  "node_modules/semver/functions/compare-build.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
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
    init_define_GRAVEWARD_DATA();
    var compareBuild = require_compare_build();
    var sort = (list, loose) => list.sort((a, b) => compareBuild(a, b, loose));
    module.exports = sort;
  }
});

// node_modules/semver/functions/rsort.js
var require_rsort = __commonJS({
  "node_modules/semver/functions/rsort.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
    var compareBuild = require_compare_build();
    var rsort = (list, loose) => list.sort((a, b) => compareBuild(b, a, loose));
    module.exports = rsort;
  }
});

// node_modules/semver/functions/gt.js
var require_gt = __commonJS({
  "node_modules/semver/functions/gt.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
    var compare = require_compare();
    var gt = (a, b, loose) => compare(a, b, loose) > 0;
    module.exports = gt;
  }
});

// node_modules/semver/functions/lt.js
var require_lt = __commonJS({
  "node_modules/semver/functions/lt.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
    var compare = require_compare();
    var lt = (a, b, loose) => compare(a, b, loose) < 0;
    module.exports = lt;
  }
});

// node_modules/semver/functions/eq.js
var require_eq = __commonJS({
  "node_modules/semver/functions/eq.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
    var compare = require_compare();
    var eq = (a, b, loose) => compare(a, b, loose) === 0;
    module.exports = eq;
  }
});

// node_modules/semver/functions/neq.js
var require_neq = __commonJS({
  "node_modules/semver/functions/neq.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
    var compare = require_compare();
    var neq = (a, b, loose) => compare(a, b, loose) !== 0;
    module.exports = neq;
  }
});

// node_modules/semver/functions/gte.js
var require_gte = __commonJS({
  "node_modules/semver/functions/gte.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
    var compare = require_compare();
    var gte = (a, b, loose) => compare(a, b, loose) >= 0;
    module.exports = gte;
  }
});

// node_modules/semver/functions/lte.js
var require_lte = __commonJS({
  "node_modules/semver/functions/lte.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
    var compare = require_compare();
    var lte = (a, b, loose) => compare(a, b, loose) <= 0;
    module.exports = lte;
  }
});

// node_modules/semver/functions/cmp.js
var require_cmp = __commonJS({
  "node_modules/semver/functions/cmp.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
    var eq = require_eq();
    var neq = require_neq();
    var gt = require_gt();
    var gte = require_gte();
    var lt = require_lt();
    var lte = require_lte();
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
          return gt(a, b, loose);
        case ">=":
          return gte(a, b, loose);
        case "<":
          return lt(a, b, loose);
        case "<=":
          return lte(a, b, loose);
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
    init_define_GRAVEWARD_DATA();
    var SemVer = require_semver();
    var parse = require_parse();
    var { safeRe: re, t } = require_re();
    var coerce = (version, options) => {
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
      const prerelease = options.includePrerelease && match[5] ? `-${match[5]}` : "";
      const build = options.includePrerelease && match[6] ? `+${match[6]}` : "";
      return parse(`${major}.${minor}.${patch}${prerelease}${build}`, options);
    };
    module.exports = coerce;
  }
});

// node_modules/semver/functions/truncate.js
var require_truncate = __commonJS({
  "node_modules/semver/functions/truncate.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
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
    init_define_GRAVEWARD_DATA();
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
    init_define_GRAVEWARD_DATA();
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
    init_define_GRAVEWARD_DATA();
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
    init_define_GRAVEWARD_DATA();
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
    init_define_GRAVEWARD_DATA();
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
    init_define_GRAVEWARD_DATA();
    var Range = require_range();
    var toComparators = (range, options) => new Range(range, options).set.map((comp) => comp.map((c) => c.value).join(" ").trim().split(" "));
    module.exports = toComparators;
  }
});

// node_modules/semver/ranges/max-satisfying.js
var require_max_satisfying = __commonJS({
  "node_modules/semver/ranges/max-satisfying.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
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
    init_define_GRAVEWARD_DATA();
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
    init_define_GRAVEWARD_DATA();
    var SemVer = require_semver();
    var Range = require_range();
    var gt = require_gt();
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
              if (!setMin || gt(compver, setMin)) {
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
        if (setMin && (!minver || gt(minver, setMin))) {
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
    init_define_GRAVEWARD_DATA();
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
    init_define_GRAVEWARD_DATA();
    var SemVer = require_semver();
    var Comparator = require_comparator();
    var { ANY } = Comparator;
    var Range = require_range();
    var satisfies = require_satisfies();
    var gt = require_gt();
    var lt = require_lt();
    var lte = require_lte();
    var gte = require_gte();
    var outside = (version, range, hilo, options) => {
      version = new SemVer(version, options);
      range = new Range(range, options);
      let gtfn, ltefn, ltfn, comp, ecomp;
      switch (hilo) {
        case ">":
          gtfn = gt;
          ltefn = lte;
          ltfn = lt;
          comp = ">";
          ecomp = ">=";
          break;
        case "<":
          gtfn = lt;
          ltefn = gte;
          ltfn = gt;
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
    init_define_GRAVEWARD_DATA();
    var outside = require_outside();
    var gtr = (version, range, options) => outside(version, range, ">", options);
    module.exports = gtr;
  }
});

// node_modules/semver/ranges/ltr.js
var require_ltr = __commonJS({
  "node_modules/semver/ranges/ltr.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
    var outside = require_outside();
    var ltr = (version, range, options) => outside(version, range, "<", options);
    module.exports = ltr;
  }
});

// node_modules/semver/ranges/intersects.js
var require_intersects = __commonJS({
  "node_modules/semver/ranges/intersects.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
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
    init_define_GRAVEWARD_DATA();
    var satisfies = require_satisfies();
    var compare = require_compare();
    module.exports = (versions, range, options) => {
      const set = [];
      let first = null;
      let prev = null;
      const v = versions.sort((a, b) => compare(a, b, options));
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
    init_define_GRAVEWARD_DATA();
    var Range = require_range();
    var Comparator = require_comparator();
    var { ANY } = Comparator;
    var satisfies = require_satisfies();
    var compare = require_compare();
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
      let gt, lt;
      for (const c of sub) {
        if (c.operator === ">" || c.operator === ">=") {
          gt = higherGT(gt, c, options);
        } else if (c.operator === "<" || c.operator === "<=") {
          lt = lowerLT(lt, c, options);
        } else {
          eqSet.add(c.semver);
        }
      }
      if (eqSet.size > 1) {
        return null;
      }
      let gtltComp;
      if (gt && lt) {
        gtltComp = compare(gt.semver, lt.semver, options);
        if (gtltComp > 0) {
          return null;
        } else if (gtltComp === 0 && (gt.operator !== ">=" || lt.operator !== "<=")) {
          return null;
        }
      }
      for (const eq of eqSet) {
        if (gt && !satisfies(eq, String(gt), options)) {
          return null;
        }
        if (lt && !satisfies(eq, String(lt), options)) {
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
      let needDomLTPre = lt && !options.includePrerelease && lt.semver.prerelease.length ? lt.semver : false;
      let needDomGTPre = gt && !options.includePrerelease && gt.semver.prerelease.length ? gt.semver : false;
      if (needDomLTPre && needDomLTPre.prerelease.length === 1 && lt.operator === "<" && needDomLTPre.prerelease[0] === 0) {
        needDomLTPre = false;
      }
      for (const c of dom) {
        hasDomGT = hasDomGT || c.operator === ">" || c.operator === ">=";
        hasDomLT = hasDomLT || c.operator === "<" || c.operator === "<=";
        if (gt) {
          if (needDomGTPre) {
            if (c.semver.prerelease && c.semver.prerelease.length && c.semver.major === needDomGTPre.major && c.semver.minor === needDomGTPre.minor && c.semver.patch === needDomGTPre.patch) {
              needDomGTPre = false;
            }
          }
          if (c.operator === ">" || c.operator === ">=") {
            higher = higherGT(gt, c, options);
            if (higher === c && higher !== gt) {
              return false;
            }
          } else if (gt.operator === ">=" && !c.test(gt.semver)) {
            return false;
          }
        }
        if (lt) {
          if (needDomLTPre) {
            if (c.semver.prerelease && c.semver.prerelease.length && c.semver.major === needDomLTPre.major && c.semver.minor === needDomLTPre.minor && c.semver.patch === needDomLTPre.patch) {
              needDomLTPre = false;
            }
          }
          if (c.operator === "<" || c.operator === "<=") {
            lower = lowerLT(lt, c, options);
            if (lower === c && lower !== lt) {
              return false;
            }
          } else if (lt.operator === "<=" && !c.test(lt.semver)) {
            return false;
          }
        }
        if (!c.operator && (lt || gt) && gtltComp !== 0) {
          return false;
        }
      }
      if (gt && hasDomLT && !lt && gtltComp !== 0) {
        return false;
      }
      if (lt && hasDomGT && !gt && gtltComp !== 0) {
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
      const comp = compare(a.semver, b.semver, options);
      return comp > 0 ? a : comp < 0 ? b : b.operator === ">" && a.operator === ">=" ? b : a;
    };
    var lowerLT = (a, b, options) => {
      if (!a) {
        return b;
      }
      const comp = compare(a.semver, b.semver, options);
      return comp < 0 ? a : comp > 0 ? b : b.operator === "<" && a.operator === "<=" ? b : a;
    };
    module.exports = subset;
  }
});

// node_modules/semver/index.js
var require_semver2 = __commonJS({
  "node_modules/semver/index.js"(exports, module) {
    "use strict";
    init_define_GRAVEWARD_DATA();
    var internalRe = require_re();
    var constants = require_constants();
    var SemVer = require_semver();
    var identifiers = require_identifiers();
    var parse = require_parse();
    var valid = require_valid();
    var clean = require_clean();
    var inc = require_inc();
    var diff = require_diff();
    var major = require_major();
    var minor = require_minor();
    var patch = require_patch();
    var prerelease = require_prerelease();
    var compare = require_compare();
    var rcompare = require_rcompare();
    var compareLoose = require_compare_loose();
    var compareBuild = require_compare_build();
    var sort = require_sort();
    var rsort = require_rsort();
    var gt = require_gt();
    var lt = require_lt();
    var eq = require_eq();
    var neq = require_neq();
    var gte = require_gte();
    var lte = require_lte();
    var cmp = require_cmp();
    var coerce = require_coerce();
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
      valid,
      clean,
      inc,
      diff,
      major,
      minor,
      patch,
      prerelease,
      compare,
      rcompare,
      compareLoose,
      compareBuild,
      sort,
      rsort,
      gt,
      lt,
      eq,
      neq,
      gte,
      lte,
      cmp,
      coerce,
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
init_define_GRAVEWARD_DATA();
import { readFile } from "node:fs/promises";

// packages/core/src/index.ts
init_define_GRAVEWARD_DATA();

// packages/core/src/engine.ts
init_define_GRAVEWARD_DATA();

// packages/core/src/parse/install-command.ts
init_define_GRAVEWARD_DATA();

// packages/core/src/parse/npm-spec.ts
init_define_GRAVEWARD_DATA();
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

// packages/core/src/parse/install-command.ts
function parseInstallCommand(command) {
  if (!command || typeof command !== "string") {
    return { specs: [], skipped: [] };
  }
  try {
    const installCommands = extractInstallCommands(command);
    if (installCommands.length === 0) {
      return { specs: [], skipped: [] };
    }
    const specs = [];
    const skipped = [];
    for (const installCmd of installCommands) {
      const { manager, tokens } = parseCommand(installCmd);
      if (!manager) {
        continue;
      }
      for (const token of tokens) {
        const classified = classifyToken(token);
        if (classified.type === "package") {
          if (classified.value) {
            const parsed = parseSpec(classified.value);
            if (parsed) {
              specs.push({
                rawSpec: classified.value,
                name: parsed.name,
                range: parsed.range,
                source: "command"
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
    return { specs, skipped };
  } catch {
    return { specs: [], skipped: [] };
  }
}
function extractInstallCommands(input) {
  const commands = [];
  const managerPatterns = /(?:npm\s+(?:i|install|add)|pnpm\s+(?:add|install)|yarn\s+add|bun\s+add)/gi;
  let match;
  while ((match = managerPatterns.exec(input)) !== null) {
    let endIdx = match.index + match[0].length;
    let depth = 0;
    let inQuote = false;
    let quoteChar = "";
    while (endIdx < input.length) {
      const char = input[endIdx];
      if ((char === '"' || char === "'" || char === "`") && input[endIdx - 1] !== "\\") {
        if (!inQuote) {
          inQuote = true;
          quoteChar = char;
        } else if (char === quoteChar) {
          inQuote = false;
        }
      }
      if (!inQuote) {
        if (char === ";" || char === "&" && input[endIdx + 1] === "&" || char === "|" && input[endIdx + 1] === "|") {
          break;
        }
      }
      endIdx++;
    }
    commands.push(input.substring(match.index, endIdx).trim());
  }
  return commands;
}
function parseCommand(input) {
  const tokens = tokenize(input);
  if (tokens.length === 0) {
    return { manager: null, tokens: [] };
  }
  let manager = null;
  let packageTokensStart = 0;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (!manager) {
      if (token === "npm") {
        if (i + 1 < tokens.length && (tokens[i + 1] === "i" || tokens[i + 1] === "install" || tokens[i + 1] === "add")) {
          manager = "npm";
          packageTokensStart = i + 2;
          i++;
          continue;
        }
      } else if (token === "pnpm") {
        if (i + 1 < tokens.length && (tokens[i + 1] === "add" || tokens[i + 1] === "install")) {
          manager = "pnpm";
          packageTokensStart = i + 2;
          i++;
          continue;
        }
      } else if (token === "yarn") {
        if (i + 1 < tokens.length && tokens[i + 1] === "add") {
          manager = "yarn";
          packageTokensStart = i + 2;
          i++;
          continue;
        }
      } else if (token === "bun") {
        if (i + 1 < tokens.length && tokens[i + 1] === "add") {
          manager = "bun";
          packageTokensStart = i + 2;
          i++;
          continue;
        }
      }
    }
    if (manager && i >= packageTokensStart) {
      if (token.startsWith("-")) {
        if (token === "-D" || token === "--save-dev" || token === "-E" || token === "-g") {
          continue;
        }
        if (token === "--registry" && i + 1 < tokens.length) {
          i++;
          continue;
        }
      }
    }
  }
  if (!manager) {
    return { manager: null, tokens: [] };
  }
  return {
    manager,
    tokens: tokens.slice(packageTokensStart).filter((t) => !t.startsWith("-") && t !== "--registry")
  };
}
function tokenize(input) {
  const tokens = [];
  let current = "";
  let inQuote = false;
  let quoteChar = "";
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if ((char === '"' || char === "'" || char === "`") && input[i - 1] !== "\\") {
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
    if (!inQuote && (char === " " || char === "	" || char === "\n")) {
      if (current) {
        tokens.push(current);
        current = "";
      }
      continue;
    }
    current += char;
  }
  if (current) {
    tokens.push(current);
  }
  return tokens;
}
function classifyToken(token) {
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
init_define_GRAVEWARD_DATA();
var DEPENDENCY_FIELDS = [
  "dependencies",
  "devDependencies",
  "optionalDependencies",
  "peerDependencies"
];
function parsePackageJson(text) {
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
    if (!pkg || typeof pkg !== "object") {
      return { specs: [], skipped: [] };
    }
    const specs = [];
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
        const parsed = parseSpec(rawSpec);
        if (parsed) {
          specs.push({
            rawSpec,
            name: parsed.name,
            range: parsed.range,
            source: "package.json"
          });
        }
      }
    }
    return { specs, skipped: [] };
  } catch {
    return {
      specs: [],
      skipped: [],
      error: "Unexpected error parsing package.json"
    };
  }
}

// packages/core/src/parse/package-lock.ts
init_define_GRAVEWARD_DATA();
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
    const rawSpec = `${name}@${version}`;
    const parsed = parseSpec(rawSpec);
    if (parsed) {
      specs.push({
        rawSpec,
        name: parsed.name,
        range: parsed.range,
        source: "lockfile"
      });
    }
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
    const rawSpec = `${name}@${version}`;
    const parsed = parseSpec(rawSpec);
    if (parsed) {
      specs.push({
        rawSpec,
        name: parsed.name,
        range: parsed.range,
        source: "lockfile",
        path: path.length > 0 ? path : void 0
      });
    }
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
    const name = pkg.name;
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

// packages/core/src/rules/classify.ts
init_define_GRAVEWARD_DATA();

// packages/core/src/rules/thresholds.ts
init_define_GRAVEWARD_DATA();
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
init_define_GRAVEWARD_DATA();
function detectChangeling(specName, specDownloads, popularPackages) {
  if (!specDownloads) {
    return null;
  }
  if (specName.startsWith("@")) {
    return null;
  }
  for (const popular of popularPackages) {
    if (popular.name === specName) {
      continue;
    }
    const distance = damerauLevenshteinDistance(specName, popular.name);
    const maxDistance = specName.length <= thresholds.changelingShortNameMax ? thresholds.changelingMaxDistanceShort : thresholds.changelingMaxDistanceLong;
    if (distance <= maxDistance) {
      if (specDownloads > thresholds.changelingMaxAbsoluteDownloads) {
        continue;
      }
      const ratio = specDownloads / popular.weeklyDownloads;
      if (ratio < thresholds.changelingDownloadRatio) {
        return popular.name;
      }
    }
    const specFolded = normalizeName(specName);
    const popularFolded = normalizeName(popular.name);
    if (specFolded === popularFolded && specName !== popular.name) {
      const ratio = specDownloads / popular.weeklyDownloads;
      if (ratio < thresholds.changelingDownloadRatio) {
        return popular.name;
      }
    }
  }
  return null;
}
function levenshteinDistance(a, b) {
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
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        // deletion
        dp[i][j - 1] + 1,
        // insertion
        dp[i - 1][j - 1] + cost
        // substitution
      );
    }
  }
  return dp[len1][len2];
}
function damerauLevenshteinDistance(a, b) {
  return levenshteinDistance(a, b);
}
function normalizeName(name) {
  let normalized = name.replace(/[_.]/g, "-");
  normalized = normalized.replace(/-+/g, "-");
  normalized = normalized.replace(/^-+|-+$/g, "");
  return normalized.toLowerCase();
}

// packages/core/src/rules/classify.ts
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
    return { verdict, action: "BLOCK", evidence };
  }
  if (facts.isSecurityHolding && facts.latestVersion) {
    verdict = "CURSED";
    evidence.push({
      kind: "security-holding",
      detail: `Latest version ${facts.latestVersion} matches security-holding pattern`,
      sourceUrl: "https://registry.npmjs.org/" + facts.name
    });
    return { verdict, action: "BLOCK", evidence };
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
          reason: "imitated package"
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
    return {
      verdict,
      action: "WARN",
      evidence,
      successor: extractFixedVersion(facts.advisories, facts.latestVersion)
    };
  }
  if (facts.repoArchived) {
    verdict = "ABANDONED";
    evidence.push({
      kind: "repo-archived",
      detail: "Source repository is archived",
      sourceUrl: "https://github.com"
      // Generic URL, scorecard URL unknown
    });
    return { verdict, action: "WARN", evidence };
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
  verdict = "ALIVE";
  evidence.push({
    kind: "maintained",
    detail: "No negative indicators found",
    sourceUrl: "https://registry.npmjs.org/" + facts.name
  });
  return { verdict, action: "ALLOW", evidence };
}
function extractSuccessorFromMessage(msg) {
  const useMatch = msg.match(/use\s+(@?[\w\-\/]+)\s+instead/i);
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
function extractFixedVersion(advisories, latestVersion) {
  const fixedVersions = [];
  for (const advisory of advisories) {
    if (advisory.fixedRanges && advisory.fixedRanges.length > 0) {
      for (const range of advisory.fixedRanges) {
        if (range.fixed) {
          fixedVersions.push(range.fixed);
        }
      }
    }
  }
  if (fixedVersions.length === 0 && latestVersion) {
    return {
      kind: "version",
      value: latestVersion,
      sourceUrl: "https://registry.npmjs.org/" + latestVersion,
      reason: "latest version"
    };
  }
  if (fixedVersions.length > 0) {
    fixedVersions.sort((a, b) => {
      const aParts = a.split(".").map(Number);
      const bParts = b.split(".").map(Number);
      for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
        const aNum = aParts[i] || 0;
        const bNum = bParts[i] || 0;
        if (aNum !== bNum) {
          return aNum - bNum;
        }
      }
      return 0;
    });
    return {
      kind: "version",
      value: fixedVersions[0],
      sourceUrl: "https://registry.npmjs.org/" + fixedVersions[0],
      reason: "fixed version from advisory"
    };
  }
  return void 0;
}

// packages/core/src/facts.ts
init_define_GRAVEWARD_DATA();
var import_semver = __toESM(require_semver2(), 1);
async function gatherFacts(spec, dataSource) {
  const facts = {
    name: spec.name,
    registryOk: true,
    isSecurityHolding: false,
    advisories: [],
    sourceErrors: []
  };
  const registryResult = await dataSource.npmRegistryMetadata(spec.name);
  let registryOk = true;
  let registry = null;
  if (registryResult === "NOT_FOUND") {
    registryOk = false;
    facts.registryOk = false;
  } else if (isSourceError(registryResult)) {
    facts.sourceErrors.push({
      source: "npm-registry",
      error: registryResult.error
    });
    registryOk = false;
  } else {
    registry = registryResult;
  }
  let latestVersion;
  if (registry) {
    latestVersion = registry["dist-tags"]?.latest;
    facts.latestVersion = latestVersion;
    if (latestVersion && registry.versions) {
      const latestVerInfo = registry.versions[latestVersion];
      if (latestVerInfo?.deprecated) {
        facts.latestDeprecated = latestVerInfo.deprecated;
      }
    }
    if (latestVersion && registry.time?.[latestVersion]) {
      facts.lastPublishAt = registry.time[latestVersion];
    } else if (registry.time?.created) {
      facts.lastPublishAt = registry.time.created;
    }
    const versionsInRegistry = Object.keys(registry.versions || {});
    facts.specVersion = resolveSpecVersion(spec.range, versionsInRegistry);
    if (facts.specVersion && registry.versions) {
      const specVerInfo = registry.versions[facts.specVersion];
      if (specVerInfo?.deprecated) {
        facts.specVersionDeprecated = specVerInfo.deprecated;
      }
    }
  }
  facts.isSecurityHolding = isSecurityHoldingVersion(latestVersion);
  const downloadsResult = await dataSource.npmWeeklyDownloads(spec.name);
  if (isSourceError(downloadsResult)) {
    facts.sourceErrors.push({
      source: "npm-downloads",
      error: downloadsResult.error
    });
  } else {
    facts.weeklyDownloads = downloadsResult.downloads;
  }
  const versionToQuery = facts.specVersion || facts.latestVersion || spec.range || "latest";
  const advisoryResults = await fetchAdvisories(spec.name, spec.range, versionToQuery, dataSource);
  facts.advisories = advisoryResults.advisories;
  if (advisoryResults.sourceErrors.length > 0) {
    facts.sourceErrors.push(...advisoryResults.sourceErrors);
  }
  let repoUrl;
  if (registry) {
    repoUrl = extractRepoUrl(registry);
  }
  if (repoUrl) {
    const scorecardResult = await dataSource.depsDevProjectScorecard(repoUrl);
    if (isSourceError(scorecardResult)) {
      facts.sourceErrors.push({
        source: "deps-dev-scorecard",
        error: scorecardResult.error
      });
    } else {
      facts.repoArchived = Array.isArray(scorecardResult.checks) && scorecardResult.checks.some(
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
  const version = (0, import_semver.maxSatisfying)(availableVersions, range);
  return version || void 0;
}
function extractRepoUrl(registry) {
  if (!registry.repository) {
    return void 0;
  }
  let repoUrl;
  if (typeof registry.repository === "string") {
    repoUrl = registry.repository;
  } else if (registry.repository?.url) {
    repoUrl = registry.repository.url;
  }
  if (!repoUrl) {
    return void 0;
  }
  repoUrl = repoUrl.replace(/^git\+/, "");
  repoUrl = repoUrl.replace(/^git:/, "https:");
  repoUrl = repoUrl.replace(/\.git$/, "");
  if (repoUrl.includes("github.com")) {
    return repoUrl;
  }
  return void 0;
}
function isSecurityHoldingVersion(version) {
  if (!version) {
    return false;
  }
  return version.startsWith("0.0.1-security") || version.includes("-security");
}
async function fetchAdvisories(name, range, versionToQuery, dataSource) {
  const advisories = [];
  const sourceErrors = [];
  const queries = [{ name, version: versionToQuery }];
  const osvResult = await dataSource.osvQueryBatch(queries);
  if (isSourceError(osvResult)) {
    sourceErrors.push({
      source: "osv",
      error: osvResult.error
    });
    return { advisories, sourceErrors };
  }
  const vulnIds = [];
  for (const batch of osvResult.results || osvResult) {
    for (const vuln of batch.vulns || []) {
      if (vuln.id) {
        vulnIds.push(vuln.id);
      }
    }
  }
  for (const id of vulnIds) {
    const vulnResult = await dataSource.osvVulnDetail(id);
    if (isSourceError(vulnResult)) {
      sourceErrors.push({
        source: "osv",
        error: vulnResult.error
      });
      continue;
    }
    const vuln = vulnResult;
    const advisory = convertOsvVulnToAdvisory(vuln, name);
    if (advisory) {
      advisories.push(advisory);
    }
  }
  return { advisories, sourceErrors };
}
function convertOsvVulnToAdvisory(vuln, packageName) {
  const affected = vuln.affected?.find((a) => a.package?.name === packageName);
  if (!affected) {
    return void 0;
  }
  const isMalicious = vuln.id.startsWith("MAL-") || vuln.aliases?.some((a) => a.startsWith("MAL-")) || vuln.databaseSpecific?.cweIds?.includes("CWE-506");
  const fixedRanges = [];
  for (const range of affected.ranges || []) {
    for (const event of range.events || []) {
      if (event.introduced && event.fixed) {
        fixedRanges.push({
          introduced: event.introduced,
          fixed: event.fixed
        });
      }
    }
  }
  return {
    id: vuln.id,
    aliases: vuln.aliases || [],
    cweIds: vuln.databaseSpecific?.cweIds || [],
    isMalicious,
    fixedRanges,
    sourceUrl: vuln.sourceUrl || `https://osv.dev/vulnerability/${vuln.id}`
  };
}
function isSourceError(result) {
  return result.kind === "source-error";
}

// packages/core/src/data/loader.ts
init_define_GRAVEWARD_DATA();
import { readFileSync } from "fs";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";
var __filename = fileURLToPath(import.meta.url);
var __dirname = dirname(__filename);
var DATA_DIR = resolve(__dirname, "../../src/data");
var successorsCache = null;
var popularCache = null;
function readDataFile(file) {
  if (typeof define_GRAVEWARD_DATA_default !== "undefined" && define_GRAVEWARD_DATA_default?.[file] !== void 0) {
    return define_GRAVEWARD_DATA_default[file];
  }
  return readFileSync(join(DATA_DIR, file), "utf8");
}
async function loadSuccessors() {
  if (successorsCache) {
    return successorsCache;
  }
  try {
    const content = readDataFile("successors.json");
    const data = JSON.parse(content);
    successorsCache = new Map(Object.entries(data));
    return successorsCache;
  } catch (error) {
    successorsCache = /* @__PURE__ */ new Map();
    return successorsCache;
  }
}
async function loadPopularPackages() {
  if (popularCache) {
    return popularCache;
  }
  try {
    const content = readDataFile("popular.json");
    popularCache = JSON.parse(content);
    return popularCache;
  } catch (error) {
    popularCache = [];
    return popularCache;
  }
}

// packages/core/src/engine.ts
async function check(specs, dataSource) {
  const results = [];
  const uniqueSpecs = [...new Set(specs)];
  const successors = await loadSuccessors();
  const popularPackages = await loadPopularPackages();
  for (const specStr of uniqueSpecs) {
    const parsed = parseSpec(specStr);
    if (!parsed) {
      results.push({
        spec: {
          rawSpec: specStr,
          name: specStr,
          source: "command"
        },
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
      continue;
    }
    const spec = {
      rawSpec: specStr,
      name: parsed.name,
      range: parsed.range,
      source: "command"
    };
    const facts = await gatherFacts(spec, dataSource);
    const classification = classify(spec, facts, popularPackages);
    let successor = classification.successor;
    if (!successor && successors.has(spec.name)) {
      const s = successors.get(spec.name);
      successor = {
        kind: s.kind,
        value: s.value,
        sourceUrl: s.sourceUrl,
        reason: s.reason || "curated successor"
      };
    }
    const checkResult = {
      spec,
      verdict: classification.verdict,
      action: classification.action,
      evidence: classification.evidence,
      successor
    };
    results.push(checkResult);
  }
  return results;
}
async function scanFile(text, dataSource, fileType = "package.json") {
  const results = [];
  let specs = [];
  if (fileType === "package.json") {
    const parseResult = parsePackageJson(text);
    if (parseResult.error) {
      console.error(`Error parsing package.json: ${parseResult.error}`);
      return [];
    }
    specs = parseResult.specs;
  } else if (fileType === "package-lock.json") {
    const parseResult = parsePackageLock(text);
    if (parseResult.error) {
      console.error(`Error parsing package-lock.json: ${parseResult.error}`);
      return [];
    }
    specs = parseResult.specs;
  }
  if (specs.length === 0) {
    return [];
  }
  const successors = await loadSuccessors();
  const popularPackages = await loadPopularPackages();
  for (const spec of specs) {
    const facts = await gatherFacts(spec, dataSource);
    const classification = classify(spec, facts, popularPackages);
    let successor = classification.successor;
    if (!successor && successors.has(spec.name)) {
      const s = successors.get(spec.name);
      successor = {
        kind: s.kind,
        value: s.value,
        sourceUrl: s.sourceUrl,
        reason: s.reason || "curated successor"
      };
    }
    const checkResult = {
      spec,
      verdict: classification.verdict,
      action: classification.action,
      evidence: classification.evidence,
      successor
    };
    results.push(checkResult);
  }
  return results;
}
async function scanCommand(command, dataSource) {
  const parseResult = parseInstallCommand(command);
  const results = [];
  if (parseResult.specs.length === 0) {
    return [];
  }
  const successors = await loadSuccessors();
  const popularPackages = await loadPopularPackages();
  for (const spec of parseResult.specs) {
    const facts = await gatherFacts(spec, dataSource);
    const classification = classify(spec, facts, popularPackages);
    let successor = classification.successor;
    if (!successor && successors.has(spec.name)) {
      const s = successors.get(spec.name);
      successor = {
        kind: s.kind,
        value: s.value,
        sourceUrl: s.sourceUrl,
        reason: s.reason || "curated successor"
      };
    }
    const checkResult = {
      spec,
      verdict: classification.verdict,
      action: classification.action,
      evidence: classification.evidence,
      successor
    };
    results.push(checkResult);
  }
  return results;
}

// packages/core/src/sources/datasource.ts
init_define_GRAVEWARD_DATA();

// packages/core/src/sources/fixture.ts
init_define_GRAVEWARD_DATA();
import { createHash } from "crypto";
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
    const key = queries.length > 0 ? `osv-batch-${queries.length}-${queries[0].name}` : `osv-batch-0`;
    const fixture = this.fixtures.get(key);
    if (fixture === void 0) {
      return {
        kind: "source-error",
        source: "osv-batch",
        error: `No fixture for batch query`
      };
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
  return createHash("sha1").update(url).digest("hex");
}
function encodePackageName(name) {
  if (name.startsWith("@")) {
    const [scope, pkgName] = name.split("/");
    return `${scope}%2F${pkgName}`;
  }
  return name;
}

// packages/core/src/sources/live-http.ts
init_define_GRAVEWARD_DATA();
var TIMEOUT_MS = 8e3;
var MAX_RETRIES = 2;
var RETRY_BACKOFF_MS = [250, 1e3];
var CONCURRENCY_LIMIT = 8;
var ConcurrencyQueue = class {
  constructor(limit) {
    this.limit = limit;
  }
  activeCount = 0;
  queue = [];
  async run(fn) {
    return new Promise((resolve2, reject) => {
      this.queue.push({
        fn,
        resolve: resolve2,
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
    return this.fetchJson(url);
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
    return this.fetchJson(url);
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
  async osvVulnDetail(id) {
    const url = `https://api.osv.dev/v1/vulns/${id}`;
    return this.fetchJson(url);
  }
  /**
   * Fetch JSON with retry logic and timeout.
   */
  async fetchJson(url) {
    return this.concurrencyQueue.run(async () => {
      return this.fetchWithRetry(url);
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
  async fetchWithRetry(url) {
    const cached = this.cache.get(url);
    if (cached !== void 0) {
      return cached;
    }
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await this.fetchWithTimeout(url);
        if (response.status === 429 || response.status >= 500 && response.status < 600) {
          if (attempt < MAX_RETRIES) {
            const delayMs = RETRY_BACKOFF_MS[attempt];
            await new Promise((resolve2) => setTimeout(resolve2, delayMs));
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
        if (attempt === MAX_RETRIES) {
          return {
            kind: "source-error",
            source: "http",
            error: msg
          };
        }
        const delayMs = RETRY_BACKOFF_MS[attempt];
        await new Promise((resolve2) => setTimeout(resolve2, delayMs));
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
            await new Promise((resolve2) => setTimeout(resolve2, delayMs));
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
        if (attempt === MAX_RETRIES) {
          return {
            kind: "source-error",
            source: "http",
            error: msg
          };
        }
        const delayMs = RETRY_BACKOFF_MS[attempt];
        await new Promise((resolve2) => setTimeout(resolve2, delayMs));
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
            await new Promise((resolve2) => setTimeout(resolve2, delayMs));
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
        if (attempt === MAX_RETRIES) {
          return {
            kind: "source-error",
            source: "http",
            error: msg
          };
        }
        const delayMs = RETRY_BACKOFF_MS[attempt];
        await new Promise((resolve2) => setTimeout(resolve2, delayMs));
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
    try {
      return await fetch(url, { ...init, signal: controller.signal });
    } finally {
      clearTimeout(timeoutHandle);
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
init_define_GRAVEWARD_DATA();
import { readFileSync as readFileSync2 } from "node:fs";
var FIXTURE_MAP_ENV = "GRAVEWARD_FIXTURE_MAP";
function createDataSource(env = process.env) {
  const mapPath = env[FIXTURE_MAP_ENV];
  if (!mapPath) {
    return new LiveHttpDataSource();
  }
  const map = JSON.parse(readFileSync2(mapPath, "utf8"));
  const dataSource = new FixtureDataSource();
  for (const [key, body] of Object.entries(map)) {
    if (!key.startsWith("_")) {
      dataSource.registerFixture(key, body);
    }
  }
  return dataSource;
}

// packages/cli/src/hook.ts
init_define_GRAVEWARD_DATA();
var ALLOW = { exitCode: 0, stderr: "" };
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
async function decideHook(input, makeDataSource) {
  if (!input.trim()) {
    return { exitCode: 0, stderr: "Graveward error: hook received no input\n" };
  }
  let payload;
  try {
    payload = JSON.parse(input);
  } catch {
    return { exitCode: 0, stderr: "Graveward error: hook input is not JSON\n" };
  }
  const command = extractCommand(payload);
  if (!command || parseInstallCommand(command).specs.length === 0) {
    return ALLOW;
  }
  try {
    const results = await scanCommand(command, makeDataSource());
    return toDecision(results);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { exitCode: 0, stderr: `Graveward error: ${message}
` };
  }
}
function toDecision(results) {
  const blocked = results.filter((r) => r.action === "BLOCK");
  const warned = results.filter((r) => r.action === "WARN");
  if (blocked.length > 0) {
    const lines = blocked.map(describe);
    return {
      exitCode: 2,
      stderr: `Graveward blocked ${blocked.length} package(s). Do not install them. Use the suggested successor instead, or ask the user.
` + lines.map((l) => `  - ${l}`).join("\n") + "\n"
    };
  }
  if (warned.length > 0) {
    const lines = warned.map(describe);
    return {
      exitCode: 0,
      stderr: "Graveward warning: these packages are deprecated, abandoned or have known issues. Prefer the suggested successor and tell the user.\n" + lines.map((l) => `  - ${l}`).join("\n") + "\n"
    };
  }
  return ALLOW;
}
function describe(result) {
  const evidence = result.evidence.map((e) => `${e.kind}: ${e.detail}`).join("; ");
  const successor = result.successor ? ` Try: ${result.successor.value}` : "";
  return `${result.spec.rawSpec}: ${result.verdict} (${evidence})${successor}`;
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
    finish(EXIT_ERROR);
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
  process.exit(code);
}
function printUsage() {
  console.log(`
Graveward CLI v${VERSION} - Package dependency quality gate

Usage:
  graveward check <specs...> [options]
    Check package specs from command line

  graveward scan <file> [options]
    Scan package.json or package-lock.json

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
    finish(EXIT_ERROR);
  }
  const actualSpecs = specs.filter((s) => !s.startsWith("-"));
  if (actualSpecs.length === 0) {
    console.error("Error: check command requires at least one package spec");
    finish(EXIT_ERROR);
  }
  const results = await check(actualSpecs, createDataSource());
  outputResults(results);
  finish(results.some((r) => r.action === "BLOCK") ? EXIT_BLOCK : EXIT_OK);
}
async function handleScan(args) {
  if (args.length === 0) {
    console.error("Error: scan command requires a file path");
    finish(EXIT_ERROR);
  }
  const filePath = args[0];
  const content = await readFile(filePath, "utf8");
  const fileType = filePath.endsWith("package-lock.json") || filePath.endsWith("package-lock") ? "package-lock.json" : "package.json";
  const results = await scanFile(content, createDataSource(), fileType);
  outputResults(results);
  finish(results.some((r) => r.action === "BLOCK") ? EXIT_BLOCK : EXIT_OK);
}
async function handleHook() {
  const input = await readAllStdin();
  const decision = await decideHook(input, createDataSource);
  if (decision.stderr) {
    process.stderr.write(decision.stderr);
  }
  finish(decision.exitCode);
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
  return new Promise((resolve2, reject) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => data += chunk);
    process.stdin.on("end", () => resolve2(data));
    process.stdin.on("error", reject);
  });
}
main().catch((err) => {
  console.error(`Fatal error: ${err instanceof Error ? err.message : String(err)}`);
  finish(EXIT_ERROR);
});
