/* scripts/validate-cocktails.mjs */

/*
  Validates the cocktail data before a commit.

  Run from the repo root:
    node scripts/validate-cocktails.mjs
    node scripts/validate-cocktails.mjs --strict   (warnings also fail)

  Why this exists: the cocktails page reads two parallel files,
  src/data/cocktails.json (English) and src/data/cocktails.es.json
  (Spanish). The page assumes they hold the same drinks, in the same
  order, with the same ids and filter keys. Nothing in Next.js checks
  that, so a slip in one file shows up as a broken card in production.
  This script checks it in under a second.

  Errors   break the page, the data contract, or the house style.
           Exit code 1.
  Warnings are worth a look but do not block a commit.
           Exit code 0 unless --strict is passed.

  Every drink must carry a hook and at least one "try next" pick.

  House style enforced here: no em dashes, no en dashes (write
  "4 to 6 oz"), straight apostrophes and quotes only, and no drink
  name used twice.

  Spanish house style enforced here: measures written as
  "60 ml (2 oz)", and no retired terms (see RETIRED_SPANISH_TERMS).
  Lime is "limón" and lemon is "limón amarillo", both with the accent
  on the o. The script cannot tell which fruit a recipe means, so that
  one still needs a human eye.

  No dependencies. Works on Node 18 and later.
*/

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/* ------------------------------------------------------------------
   Configuration. Update these when the data contract changes.
   ------------------------------------------------------------------ */

const FILES = {
  en: new URL("../src/data/cocktails.json", import.meta.url),
  es: new URL("../src/data/cocktails.es.json", import.meta.url),
};

/* Must match the filter values in src/app/cocktails/page.js. */
const ALLOWED_BASE_SPIRITS = [
  "Vodka",
  "Gin",
  "Rum",
  "Agave",
  "Whiskey",
  "Brandy",
  "Liqueur",
  "Wine",
  "Light",
];

const REQUIRED_FIELDS = ["id", "cocktail", "recipe1", "recipe2", "baseSpirit"];
/* The voice of the card: a hook line and the "try next" picks.
   Required on every drink. Checked separately from REQUIRED_FIELDS
   because "tryNext" is a list, not a string. */
const VOICE_FIELDS = ["hook", "tryNext"];
const ALLOWED_FIELDS = [...REQUIRED_FIELDS, ...VOICE_FIELDS];

const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const HOOK_MAX_LENGTH = 130;
const TRY_NEXT_MAX_ITEMS = 3;
const EM_DASH = "\u2014";
const EN_DASH = "\u2013";
const CURLY_QUOTES = /[\u2018\u2019\u201C\u201D]/;

/* Spanish text fields the guest reads. Drink names are left alone. */
const SPANISH_TEXT_FIELDS = ["recipe1", "recipe2", "hook"];

/* A Spanish measure: "60 ml (2 oz)" or "120 a 180 ml (4 a 6 oz)". */
const SPANISH_MEASURE = /[\d.]+(?: a [\d.]+)? ml \([\d.]+(?: a [\d.]+)? oz\)/g;

/* Terms replaced in the Spanish language pass. Each entry is the
   pattern to catch and what to write instead. */
const RETIRED_SPANISH_TERMS = [
  [/\blimas?\b/i, 'write "limón" for lime and "limón amarillo" for lemon'],
  [/\btorsi[o\u00f3]n\b/i, 'write "twist"'],
  [/\btarro de cobre\b/i, 'write "taza de cobre"'],
  [/\bcrema espesa\b/i, 'write "crema para batir"'],
  [/\bScotch\b/, 'write "whisky escocés"'],
  [/\bflota\b/i, 'write "vierte con cuidado ... encima"'],
];

/* ------------------------------------------------------------------
   Helpers
   ------------------------------------------------------------------ */

const errors = [];
const warnings = [];

function error(message) {
  errors.push(message);
}

function warn(message) {
  warnings.push(message);
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.length > 0;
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
    error(`${where}: contains an en dash. Write ranges with words, for example "4 to 6 oz"`);
  }
  if (CURLY_QUOTES.test(value)) {
    error(`${where}: contains a curly apostrophe or quote. Use straight ones`);
  }
}

/* Spanish-only style rules. */
function checkSpanishText(value, where, field) {
  for (const [pattern, advice] of RETIRED_SPANISH_TERMS) {
    if (pattern.test(value)) {
      error(`${where}: uses a retired Spanish term. Instead, ${advice}`);
    }
  }
  if (field === "recipe1" && /\boz\b/.test(value.replace(SPANISH_MEASURE, ""))) {
    error(`${where}: Spanish measures must be written as "60 ml (2 oz)"`);
  }
}

function loadFile(lang) {
  const path = fileURLToPath(FILES[lang]);
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(path, "utf8"));
  } catch (cause) {
    error(`[${lang}] cannot read or parse ${path}: ${cause.message}`);
    return null;
  }
  if (!Array.isArray(parsed)) {
    error(`[${lang}] ${path} must contain a JSON array`);
    return null;
  }
  return parsed;
}

/* ------------------------------------------------------------------
   Checks on a single language file
   ------------------------------------------------------------------ */

function checkFile(lang, drinks) {
  const idCounts = new Map();
  const nameCounts = new Map();

  drinks.forEach((drink, index) => {
    const label = `[${lang}] #${index + 1} ${
      isNonEmptyString(drink?.cocktail) ? drink.cocktail : "(no name)"
    }`;

    if (drink === null || typeof drink !== "object" || Array.isArray(drink)) {
      error(`[${lang}] #${index + 1}: entry is not an object`);
      return;
    }

    for (const field of REQUIRED_FIELDS) {
      if (!isNonEmptyString(drink[field])) {
        error(`${label}: missing or empty "${field}"`);
      } else {
        checkText(drink[field], `${label} "${field}"`);
      }
    }

    for (const field of Object.keys(drink)) {
      if (!ALLOWED_FIELDS.includes(field)) {
        error(`${label}: unknown field "${field}"`);
      }
    }

    if (isNonEmptyString(drink.id)) {
      if (!ID_PATTERN.test(drink.id)) {
        error(`${label}: id "${drink.id}" must be lowercase letters, numbers, and single hyphens`);
      }
      idCounts.set(drink.id, (idCounts.get(drink.id) || 0) + 1);
    }

    if (isNonEmptyString(drink.cocktail)) {
      nameCounts.set(drink.cocktail, (nameCounts.get(drink.cocktail) || 0) + 1);
    }

    if (
      isNonEmptyString(drink.baseSpirit) &&
      !ALLOWED_BASE_SPIRITS.includes(drink.baseSpirit)
    ) {
      error(`${label}: baseSpirit "${drink.baseSpirit}" has no filter. Allowed: ${ALLOWED_BASE_SPIRITS.join(", ")}`);
    }

    for (const field of VOICE_FIELDS) {
      if (!(field in drink)) {
        error(`${label}: missing "${field}". Every drink needs a hook and try next picks`);
      }
    }

    if ("hook" in drink) {
      if (!isNonEmptyString(drink.hook)) {
        error(`${label}: "hook" must be a non-empty string`);
      } else {
        checkText(drink.hook, `${label} "hook"`);
        if (drink.hook.length > HOOK_MAX_LENGTH) {
          warn(`${label}: hook is ${drink.hook.length} characters (target is under ${HOOK_MAX_LENGTH})`);
        }
      }
    }

    if ("tryNext" in drink) {
      checkTryNextShape(drink, label);
    }

    if (lang === "es") {
      for (const field of SPANISH_TEXT_FIELDS) {
        if (isNonEmptyString(drink[field])) {
          checkSpanishText(drink[field], `${label} "${field}"`, field);
        }
      }
      if (Array.isArray(drink.tryNext)) {
        drink.tryNext.forEach((next, position) => {
          if (isNonEmptyString(next?.why)) {
            checkSpanishText(next.why, `${label} tryNext #${position + 1} "why"`, "why");
          }
        });
      }
    }
  });

  for (const [id, count] of idCounts) {
    if (count > 1) error(`[${lang}] id "${id}" is used ${count} times`);
  }
  for (const [name, count] of nameCounts) {
    if (count > 1) error(`[${lang}] the name "${name}" appears ${count} times`);
  }

  /* A drink nobody points to can only be found by scrolling. Worth a
     look whenever drinks are added, but not a reason to block a commit. */
  const suggested = new Set();
  for (const drink of drinks) {
    if (!Array.isArray(drink?.tryNext)) continue;
    for (const next of drink.tryNext) {
      if (isNonEmptyString(next?.id)) suggested.add(next.id);
    }
  }
  if (lang === "en") {
    for (const drink of drinks) {
      if (isNonEmptyString(drink?.id) && !suggested.has(drink.id)) {
        warn(`${drink.cocktail || drink.id}: no other drink suggests it under "try next"`);
      }
    }
  }

  /* "Try next" links must point at a real drink. */
  drinks.forEach((drink, index) => {
    if (!Array.isArray(drink?.tryNext)) return;
    const label = `[${lang}] #${index + 1} ${drink.cocktail}`;
    for (const next of drink.tryNext) {
      if (!isNonEmptyString(next?.id)) continue;
      if (!idCounts.has(next.id)) {
        error(`${label}: tryNext points to "${next.id}", which does not exist`);
      }
      if (next.id === drink.id) {
        error(`${label}: tryNext points to itself`);
      }
    }
  });
}

function checkTryNextShape(drink, label) {
  const list = drink.tryNext;
  if (!Array.isArray(list) || list.length === 0) {
    error(`${label}: "tryNext" must be a non-empty array`);
    return;
  }
  if (list.length > TRY_NEXT_MAX_ITEMS) {
    error(`${label}: "tryNext" has ${list.length} items (limit is ${TRY_NEXT_MAX_ITEMS})`);
  }
  const seen = new Set();
  list.forEach((next, position) => {
    const where = `${label} tryNext #${position + 1}`;
    if (next === null || typeof next !== "object" || Array.isArray(next)) {
      error(`${where}: must be an object with "id" and "why"`);
      return;
    }
    for (const field of Object.keys(next)) {
      if (field !== "id" && field !== "why") {
        error(`${where}: unknown field "${field}"`);
      }
    }
    if (!isNonEmptyString(next.id)) {
      error(`${where}: missing "id"`);
    } else if (seen.has(next.id)) {
      error(`${where}: "${next.id}" is listed twice`);
    } else {
      seen.add(next.id);
    }
    if (!isNonEmptyString(next.why)) {
      error(`${where}: missing "why"`);
    } else {
      checkText(next.why, `${where} "why"`);
    }
  });
}

/* Different names, identical ingredients. English file only, since
   the Spanish file mirrors it. */
function checkSameRecipe(drinks) {
  const byRecipe = new Map();
  for (const drink of drinks) {
    if (!isNonEmptyString(drink?.recipe1) || !isNonEmptyString(drink?.cocktail)) continue;
    const key = drink.recipe1.toLowerCase();
    if (!byRecipe.has(key)) byRecipe.set(key, new Set());
    byRecipe.get(key).add(drink.cocktail);
  }
  for (const names of byRecipe.values()) {
    if (names.size > 1) {
      warn(`[en] same ingredients under different names: ${[...names].join(", ")}`);
    }
  }
}

/* ------------------------------------------------------------------
   Checks across the two language files
   ------------------------------------------------------------------ */

function checkPair(en, es) {
  if (en.length !== es.length) {
    error(`English has ${en.length} drinks and Spanish has ${es.length}. They must match.`);
  }

  const count = Math.min(en.length, es.length);
  for (let index = 0; index < count; index += 1) {
    const a = en[index];
    const b = es[index];
    if (!a || !b || typeof a !== "object" || typeof b !== "object") continue;
    const label = `#${index + 1} ${a.cocktail || a.id || "(no name)"}`;

    if (a.id !== b.id) {
      error(`${label}: id is "${a.id}" in English and "${b.id}" in Spanish. Order or ids have drifted.`);
      continue;
    }

    if (a.baseSpirit !== b.baseSpirit) {
      error(`${label}: baseSpirit is "${a.baseSpirit}" in English and "${b.baseSpirit}" in Spanish`);
    }

    if ("hook" in a !== "hook" in b) {
      error(`${label}: "hook" exists in only one language`);
    }

    const nextEn = Array.isArray(a.tryNext) ? a.tryNext.map((n) => n?.id) : null;
    const nextEs = Array.isArray(b.tryNext) ? b.tryNext.map((n) => n?.id) : null;
    if ((nextEn === null) !== (nextEs === null)) {
      error(`${label}: "tryNext" exists in only one language`);
    } else if (nextEn && nextEn.join("|") !== nextEs.join("|")) {
      error(`${label}: "tryNext" points to different drinks in each language`);
    }
  }
}

/* ------------------------------------------------------------------
   Run
   ------------------------------------------------------------------ */

const strict = process.argv.includes("--strict");
const en = loadFile("en");
const es = loadFile("es");

if (en) {
  checkFile("en", en);
  checkSameRecipe(en);
}
if (es) checkFile("es", es);
if (en && es) checkPair(en, es);

console.log("Cocktail data check");
console.log("-------------------");

if (en && es) {
  const withHook = en.filter((drink) => drink && "hook" in drink).length;
  const withTryNext = en.filter((drink) => drink && "tryNext" in drink).length;
  console.log(`Drinks: ${en.length} English, ${es.length} Spanish`);
  console.log(`With a hook: ${withHook} of ${en.length}`);
  console.log(`With try next: ${withTryNext} of ${en.length}`);
}

if (warnings.length > 0) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const message of warnings) console.log(`  - ${message}`);
}

if (errors.length > 0) {
  console.log(`\nErrors (${errors.length}):`);
  for (const message of errors) console.log(`  - ${message}`);
}

const failed = errors.length > 0 || (strict && warnings.length > 0);
console.log(
  failed
    ? "\nFAILED. Fix the items above before committing."
    : `\nPASSED with ${warnings.length} warning(s).`
);
process.exit(failed ? 1 : 0);
