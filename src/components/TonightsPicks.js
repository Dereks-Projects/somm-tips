/* src/components/TonightsPicks.js */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "./LanguageContext";
import { translations } from "@/data/translations";
import styles from "./TonightsPicks.module.css";

/*
  Tonight's picks: one classic pairing and one cocktail, shown on the
  desktop homepage.

  How the picks are chosen:
  - Both come straight from the existing data files. Nothing is
    curated by hand, so the strip never goes stale.
  - The choice is driven by the visitor's calendar date, so every
    visitor sees the same two picks on the same day, and they change
    at midnight local time.
  - The English and Spanish data files list their items in the same
    order, so a given day shows the same pairing and the same drink in
    both languages.

  Why the data is loaded after the page appears:
  - The strip is desktop only. The data files are large (the cocktail
    list alone is over 100 KB), so they are fetched only when the
    screen is desktop width. Phones never download them for a strip
    they cannot see.
  - The date is the visitor's, not the server's. Choosing the picks in
    the browser keeps the first paint identical to the server's
    version, which avoids a hydration mismatch.

  The section keeps its full height while the data loads, so nothing
  on the page moves when the cards arrive.
*/

/* Must match the desktop breakpoint in the stylesheets. */
const DESKTOP_QUERY = "(min-width: 769px)";

/* Must match cardDomId() in src/app/cocktails/page.js. The cocktails
   page opens and scrolls to the card named in the address. */
const COCKTAIL_CARD_PREFIX = "cocktail-";

/* How far to step through each list per day. The data files are
   grouped (pairings by continent, cocktails by base spirit), so a step
   of one would show the same group for weeks on end. */
const PAIRING_STRIDE = 7;
const COCKTAIL_STRIDE = 37;

const MS_PER_DAY = 86_400_000;
const MS_PER_MINUTE = 60_000;

/* Whole days since January 1, 1970 on the visitor's own calendar. */
function localDayNumber(now) {
  const localMs = now.getTime() - now.getTimezoneOffset() * MS_PER_MINUTE;
  return Math.floor(localMs / MS_PER_DAY);
}

function greatestCommonDivisor(a, b) {
  let x = a;
  let y = b;
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x;
}

/*
  Position in a list for a given day.

  Stepping through a list by a stride that shares no factor with the
  list's length visits every item once before any item repeats. The
  preferred stride is nudged upward until that holds, so the rotation
  stays complete when items are added to or removed from the data.
*/
function dailyIndex(dayNumber, length, preferredStride) {
  if (length <= 0) return -1;

  let stride = preferredStride % length || 1;
  while (greatestCommonDivisor(stride, length) !== 1) {
    stride += 1;
  }

  return (dayNumber * stride) % length;
}

/* Fetches the two data files for one language and returns only the
   fields the cards display. */
async function loadPicks(language) {
  const [pairingsModule, cocktailsModule] = await Promise.all([
    language === "es"
      ? import("@/data/classicPairings.es.json")
      : import("@/data/classicPairings.json"),
    language === "es"
      ? import("@/data/cocktails.es.json")
      : import("@/data/cocktails.json"),
  ]);

  const pairings = pairingsModule.default;
  const cocktails = cocktailsModule.default;
  const day = localDayNumber(new Date());

  const pairing = pairings[dailyIndex(day, pairings.length, PAIRING_STRIDE)];
  const cocktail =
    cocktails[dailyIndex(day, cocktails.length, COCKTAIL_STRIDE)];

  if (!pairing || !cocktail) return null;

  return {
    pairing: { food: pairing.food, line: pairing.pairing },
    cocktail: { id: cocktail.id, name: cocktail.cocktail, line: cocktail.hook },
  };
}

function Chevron() {
  return (
    <svg
      className={styles.chevron}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

export default function TonightsPicks() {
  const { language } = useLanguage();
  const t = translations[language].home;

  const [picks, setPicks] = useState(null);

  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP_QUERY);
    let cancelled = false;

    function loadIfDesktop() {
      if (!desktop.matches) return;

      loadPicks(language)
        .then((next) => {
          if (!cancelled && next) setPicks(next);
        })
        .catch(() => {
          /* A failed download leaves the strip empty. The rest of the
             homepage does not depend on it. */
        });
    }

    loadIfDesktop();

    /* Covers a window that starts narrow and is widened later. */
    desktop.addEventListener("change", loadIfDesktop);

    return () => {
      cancelled = true;
      desktop.removeEventListener("change", loadIfDesktop);
    };
  }, [language]);

  return (
    <section className={styles.picks} aria-labelledby="tonights-picks-label">
      {picks && (
        <div className={styles.content}>
          <h2 id="tonights-picks-label" className={styles.label}>
            {t.picksLabel}
          </h2>

          <div className={styles.grid}>
            <Link href="/classic-pairings" className={styles.card}>
              <span className={styles.eyebrow}>{t.picksPairing}</span>
              <span className={styles.name}>{picks.pairing.food}</span>
              <span className={styles.line}>{picks.pairing.line}</span>
              <Chevron />
            </Link>

            <Link
              href={`/cocktails#${COCKTAIL_CARD_PREFIX}${picks.cocktail.id}`}
              className={styles.card}
            >
              <span className={styles.eyebrow}>{t.picksCocktail}</span>
              <span className={styles.name}>{picks.cocktail.name}</span>
              <span className={styles.line}>{picks.cocktail.line}</span>
              <Chevron />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
