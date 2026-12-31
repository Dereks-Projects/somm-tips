/* scripts/validate-pairings.mjs */

/*
  Validates the Classic Pairings data before a commit.

  Run from the repo root:
    node scripts/validate-pairings.mjs

  Why this exists: the Classic Pairings page reads two parallel files,
  src/data/classicPairings.json (English) and
  src/data/classicPairings.es.json (Spanish). Three parts of the app
  depend on them agreeing with each other:

  1. The Classic Pairings page looks dishes up by `id`, groups them by
     `rule`, and builds the "How to order it" link from `orderStyle`.
     Those keys must be identical in both languages.

  2. The "Tonight's picks" strip on the homepage
     (src/components/TonightsPicks.js) picks a pairing by its position
     in the list and reads `food` and `pairing`. Both files must hold
     the same dishes in the same order, or the two languages show
     different dishes on the same day.

  3. The "How to order it" link opens a style on the Ordering Wine
     page. Every `orderStyle` must be a real style id in
     src/data/orderingWine.json, or the link lands on nothing.

  Nothing in Next.js checks any of this, so a slip in one file shows
  up as a broken card in production. This script checks it in under a
  second.

  Any problem is an error and exits with code 1.

  House style enforced here: no em dashes, no en dashes, straight
  apostrophes and quotes only, no doubled or trailing spaces, and
  every sentence field ends with a period.

  No dependencies. Works on Node 18 and later.
*/

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/* ------------------------------------------------------------------
   Configuration. Update these when the data contract changes.
   ------------------------------------------------------------------ */

const FILES = {
  en: new URL("../src/data/classicPairings.json", import.meta.url),
  es: new URL("../src/data/classicPairings.es.json", import.meta.url),
};

const ORDERING_STYLES_FILE = new URL(
  "../src/data/orderingWine.json",
  import.meta.url
);

/* Must match RULE_ORDER in src/app/classic-pairings/ClassicPairings.js
   and the rule text in src/data/translations.js. */
const ALLOWED_RULES = ["heat", "cut", "weight", "echo", "local"];

const ALLOWED_CONTINENTS = ["Americas", "Europe", "Asia", "Africa"];

/* Every record carries exactly these fields. `orderStyle` is the one
   field that may be null (a dish whose pour is sparkling, sake, rosé,
   or sweet wine has no matching style on the Ordering Wine page). */
const TEXT_FIELDS = ["id", "continent", "food", "place", "rule", "about", "pairing", "why"];
const ALLOWED_FIELDS = [...TEXT_FIELDS, "orderStyle"];

/* Full sentences the guest reads. Each must end with a period. */
const SENTENCE_FIELDS = ["about", "pairing", "why"];

/* Keys that drive logic. They must be identical in both languages. */
const SHARED_KEYS = ["id", "continent", "food", "rule", "orderStyle"];

const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const EM_DASH = "\u2014";
const EN_DASH = "\u2013";
const CURLY_QUOTES = /[\u2018\u2019\u201C\u201D]/;

/* ------------------------------------------------------------------
   Helpers
   ------------------------------------------------------------------ */

const errors = [];

function error(message) {
  errors.push(message);
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.length > 0;
}

/* Reads and parses one JSON file. Returns null (and records an error)
   when the file is missing, is not valid JSON, or is not a list. */
function loadList(url, label) {
  const path = fileURLToPath(url);

  let parsed;
  try {
    parsed = JSON.parse(readFileSync(url, "utf8"));
  } catch (cause) {
    error(`${label}: could not read ${path} (${cause.message})`);
    return null;
  }

  if (!Array.isArray(parsed)) {
    error(`${label}: ${path} must hold a list of records`);
    return null;
  }

  return parsed;
}

/* Text hygiene for any string the guest can read. */
function checkText(value, where) {
  if (value !== value.trim()) {
    error(`${where}: leading or trailing whitespace`);
  }
  if (/\s{2,}/.test(value)) {
    error(`${where}: two or more spaces in a row`);
  }
  if (/[\t\r\n]/.test(value)) {
    error(`${where}: contains a tab or line break`);
  }
  if (value.includes(EM_DASH)) {
    error(`${where}: contains an em dash`);
  }
  if (value.includes(EN_DASH)) {
    error(`${where}: contains an en dash`);
  }
  if (CURLY_QUOTES.test(value)) {
    error(`${where}: contains a curly apostrophe or quote. Use straight ones`);
  }
}

/* ------------------------------------------------------------------
   Checks on one language file
   ------------------------------------------------------------------ */

function checkFile(language, records, styleIds) {
  const seenIds = new Set();
  const seenFoods = new Set();

  records.forEach((record, index) => {
    const position = `${language} #${index + 1}`;

    if (record === null || typeof record !== "object" || Array.isArray(record)) {
      error(`${position}: is not a record`);
      return;
    }

    const label = isNonEmptyString(record.food)
      ? `${language} "${record.food}"`
      : position;

    for (const field of Object.keys(record)) {
      if (!ALLOWED_FIELDS.includes(field)) {
        error(`${label}: unexpected field "${field}"`);
      }
    }

    for (const field of TEXT_FIELDS) {
      if (!isNonEmptyString(record[field])) {
        error(`${label}: "${field}" is missing or empty`);
        continue;
      }
      checkText(record[field], `${label} ${field}`);
    }

    for (const field of SENTENCE_FIELDS) {
      if (isNonEmptyString(record[field]) && !record[field].endsWith(".")) {
        error(`${label}: "${field}" does not end with a period`);
      }
    }

    if (isNonEmptyString(record.id)) {
      if (!ID_PATTERN.test(record.id)) {
        error(`${label}: id "${record.id}" must be lowercase words joined by hyphens`);
      }
      if (seenIds.has(record.id)) {
        error(`${label}: id "${record.id}" is used more than once`);
      }
      seenIds.add(record.id);
    }

    if (isNonEmptyString(record.food)) {
      if (seenFoods.has(record.food)) {
        error(`${label}: the dish name is used more than once`);
      }
      seenFoods.add(record.food);
    }

    if (isNonEmptyString(record.rule) && !ALLOWED_RULES.includes(record.rule)) {
      error(`${label}: rule "${record.rule}" is not one of ${ALLOWED_RULES.join(", ")}`);
    }

    if (
      isNonEmptyString(record.continent) &&
      !ALLOWED_CONTINENTS.includes(record.continent)
    ) {
      error(`${label}: continent "${record.continent}" is not one of ${ALLOWED_CONTINENTS.join(", ")}`);
    }

    if (!("orderStyle" in record)) {
      error(`${label}: "orderStyle" is missing. Use null when the dish has no matching style`);
    } else if (record.orderStyle !== null) {
      if (!isNonEmptyString(record.orderStyle)) {
        error(`${label}: "orderStyle" must be a style id or null`);
      } else if (styleIds && !styleIds.has(record.orderStyle)) {
        error(`${label}: orderStyle "${record.orderStyle}" is not a style id in orderingWine.json`);
      }
    }
  });
}

/* ------------------------------------------------------------------
   Checks across the two languages
   ------------------------------------------------------------------ */

function checkPair(en, es) {
  if (en.length !== es.length) {
    error(`The files hold different numbers of dishes: ${en.length} English, ${es.length} Spanish`);
  }

  const shared = Math.min(en.length, es.length);

  for (let index = 0; index < shared; index += 1) {
    const a = en[index];
    const b = es[index];
    if (!a || !b || typeof a !== "object" || typeof b !== "object") continue;

    const label = `#${index + 1} "${a.food ?? a.id ?? "?"}"`;

    for (const key of SHARED_KEYS) {
      if (a[key] !== b[key]) {
        error(`${label}: ${key} is "${a[key]}" in English and "${b[key]}" in Spanish. Both files must list the same dishes in the same order`);
      }
    }
  }
}

/* ------------------------------------------------------------------
   Run
   ------------------------------------------------------------------ */

const en = loadList(FILES.en, "English pairings");
const es = loadList(FILES.es, "Spanish pairings");
const orderingStyles = loadList(ORDERING_STYLES_FILE, "Ordering styles");

const styleIds = orderingStyles
  ? new Set(orderingStyles.map((style) => style?.id).filter(isNonEmptyString))
  : null;

if (en) checkFile("en", en, styleIds);
if (es) checkFile("es", es, styleIds);
if (en && es) checkPair(en, es);

console.log("Classic Pairings data check");
console.log("---------------------------");

if (en && es) {
  console.log(`Dishes: ${en.length} English, ${es.length} Spanish`);

  const perRule = ALLOWED_RULES.map(
    (rule) => `${rule} ${en.filter((record) => record?.rule === rule).length}`
  );
  console.log(`By rule: ${perRule.join(", ")}`);

  const withStyle = en.filter((record) => record?.orderStyle).length;
  console.log(`With a "How to order it" link: ${withStyle} of ${en.length}`);
}

if (errors.length > 0) {
  console.log(`\nErrors (${errors.length}):`);
  for (const message of errors) console.log(`  - ${message}`);
}

const failed = errors.length > 0;
console.log(
  failed
    ? "\nFAILED. Fix the items above before committing."
    : "\nPASSED."
);
process.exit(failed ? 1 : 0);
