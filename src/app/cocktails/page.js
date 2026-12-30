/* src/app/cocktails/page.js */

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageContext";
import { translations } from "@/data/translations";
import cocktailsDataEn from "@/data/cocktails.json";
import cocktailsDataEs from "@/data/cocktails.es.json";
import styles from "@/components/Subpage.module.css";

/*
  Cocktails: bilingual version.

  Filter pills display translated labels but compare
  against English baseSpirit keys in the JSON data. The category
  line under each drink name uses the same translated labels.

  Each drink carries a stable `id` that is identical in both
  language files. Cards are keyed and opened by that id, so the
  open card survives a filter change or a language switch.

  Two optional fields add voice to an open card:
  - `hook`     one line on taste and mood, shown in gold at the top
  - `tryNext`  related drinks, each { id, why }, shown at the bottom

  Tapping a "try next" row jumps to that drink: the filter moves
  to the drink's category if it is not already visible, the card
  opens, and the page scrolls to it.

  A drink can also be opened from outside the page. An address that
  ends in a card's DOM id, such as /cocktails#cocktail-negroni, opens
  that card on arrival. The homepage's "Tonight's picks" strip links
  this way.
*/

const spiritOptions = [
  { value: "All", labelKey: "all" },
  { value: "Vodka", labelKey: "vodka" },
  { value: "Gin", labelKey: "gin" },
  { value: "Rum", labelKey: "rum" },
  { value: "Agave", labelKey: "agave" },
  { value: "Whiskey", labelKey: "whiskey" },
  { value: "Brandy", labelKey: "brandy" },
  { value: "Liqueur", labelKey: "liqueur" },
  { value: "Wine", labelKey: "wine" },
  { value: "Light", labelKey: "light" },
];

/* Maps a baseSpirit key to its label key, so the category line under
   each drink name is shown in the active language, not as the raw
   English key from the data. */
const spiritLabelKeys = Object.fromEntries(
  spiritOptions.map((opt) => [opt.value, opt.labelKey])
);

/* DOM id for a card, used as the scroll target and as the address
   fragment that opens a card from another page. TonightsPicks.js
   builds links with the same prefix; change them together. */
const CARD_DOM_ID_PREFIX = "cocktail-";

function cardDomId(cocktailId) {
  return `${CARD_DOM_ID_PREFIX}${cocktailId}`;
}

/* Every drink id. The ids are the same in both language files, so the
   English file is enough to tell whether an id is real. */
const knownCocktailIds = new Set(cocktailsDataEn.map((item) => item.id));

export default function CocktailsPage() {
  const { language } = useLanguage();
  const t = translations[language].cocktails;
  const cocktailsData = language === "es" ? cocktailsDataEs : cocktailsDataEn;

  const [activeFilter, setActiveFilter] = useState("All");
  const [expandedId, setExpandedId] = useState(null);

  /* Holds the id of a card that should be scrolled into view once
     the next render has placed it on the page. A ref, not state,
     because it must not trigger a render of its own. */
  const pendingScrollId = useRef(null);

  /* Lookup by id, in the active language, for "try next" names. */
  const cocktailsById = useMemo(
    () => new Map(cocktailsData.map((item) => [item.id, item])),
    [cocktailsData]
  );

  const filtered = useMemo(() => {
    if (activeFilter === "All") return cocktailsData;
    return cocktailsData.filter((item) => item.baseSpirit === activeFilter);
  }, [activeFilter, cocktailsData]);

  /* After a "try next" jump, scroll the target card into view and
     move keyboard focus to it. */
  useEffect(() => {
    const targetId = pendingScrollId.current;
    if (!targetId || targetId !== expandedId) return;
    pendingScrollId.current = null;

    const card = document.getElementById(cardDomId(targetId));
    if (!card) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    card.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });

    const header = card.querySelector("button");
    if (header) header.focus({ preventScroll: true });
  }, [expandedId, activeFilter]);

  /* Arriving with a drink named in the address: open that card. The
     effect above then scrolls to it and moves focus, exactly as it
     does for a "try next" jump. This reads the address once, on
     arrival, because the address is only known in the browser. */
  useEffect(() => {
    const fragment = decodeURIComponent(window.location.hash.slice(1));
    if (!fragment.startsWith(CARD_DOM_ID_PREFIX)) return;

    const targetId = fragment.slice(CARD_DOM_ID_PREFIX.length);
    if (!knownCocktailIds.has(targetId)) return;

    pendingScrollId.current = targetId;
    setExpandedId(targetId);
  }, []);

  function handleFilter(value) {
    setActiveFilter(value);
    setExpandedId(null);
  }

  function toggleExpand(id) {
    setExpandedId((prev) => (prev === id ? null : id));
  }

  function handleTryNext(targetId) {
    const target = cocktailsById.get(targetId);
    if (!target) return;

    /* Keep the current filter when the target is already in view.
       Otherwise move to the target's own category, or to "All" if
       that category has no pill. */
    const targetVisible =
      activeFilter === "All" || target.baseSpirit === activeFilter;

    if (!targetVisible) {
      const hasPill = spiritOptions.some(
        (opt) => opt.value === target.baseSpirit
      );
      setActiveFilter(hasPill ? target.baseSpirit : "All");
    }

    pendingScrollId.current = targetId;
    setExpandedId(targetId);
  }

  return (
    <main className={styles.main}>
      <section className={styles.header}>
        <h1 className={styles.title}>{t.title}</h1>
        <p className={styles.subtitle}>{t.subtitle}</p>
      </section>

      <div className={styles.filterBar}>
        {spiritOptions.map((opt) => (
          <button
            key={opt.value}
            type="button"
            className={`${styles.filterPill} ${
              activeFilter === opt.value ? styles.filterPillActive : ""
            }`}
            aria-pressed={activeFilter === opt.value}
            onClick={() => handleFilter(opt.value)}
          >
            {t[opt.labelKey]}
          </button>
        ))}
      </div>

      <section className={styles.results}>
        {filtered.map((item) => {
          const isOpen = expandedId === item.id;

          /* Resolve "try next" entries against the data so a link to
             a drink that does not exist is skipped, not rendered. */
          const nextDrinks = (item.tryNext || [])
            .map((next) => ({
              why: next.why,
              target: cocktailsById.get(next.id),
            }))
            .filter((next) => next.target);

          return (
            <div
              key={item.id}
              id={cardDomId(item.id)}
              className={`${styles.card} ${isOpen ? styles.cardExpanded : ""}`}
            >
              <button
                type="button"
                className={styles.cardHeader}
                onClick={() => toggleExpand(item.id)}
                aria-expanded={isOpen}
              >
                <div>
                  <span className={styles.cardName}>{item.cocktail}</span>
                  <div className={styles.cardMeta}>
                    {t[spiritLabelKeys[item.baseSpirit]] ?? item.baseSpirit}
                  </div>
                </div>
                <svg
                  className={`${styles.chevron} ${
                    isOpen ? styles.chevronOpen : ""
                  }`}
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {isOpen && (
                <div className={styles.cardDetail}>
                  {item.hook && <p className={styles.hook}>{item.hook}</p>}

                  <p className={styles.detailLabel}>{t.ingredients}</p>
                  <p className={styles.detailPrimary}>{item.recipe1}</p>
                  <div className={styles.detailDivider}></div>
                  <p className={styles.detailLabel}>{t.preparation}</p>
                  <p className={styles.detailPrimary}>{item.recipe2}</p>

                  {nextDrinks.length > 0 && (
                    <div className={styles.tryNext}>
                      <p className={styles.tryNextLabel}>{t.tryNext}</p>
                      <div className={styles.tryNextList}>
                        {nextDrinks.map(({ target, why }) => (
                          <button
                            key={target.id}
                            type="button"
                            className={styles.tryNextItem}
                            onClick={() => handleTryNext(target.id)}
                          >
                            <span className={styles.tryNextBody}>
                              <span className={styles.tryNextName}>
                                {target.cocktail}
                              </span>
                              {why && (
                                <span className={styles.tryNextWhy}>{why}</span>
                              )}
                            </span>
                            <svg
                              className={styles.tryNextArrow}
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M5 12h14" />
                              <path d="M12 5l7 7-7 7" />
                            </svg>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </section>

      <footer className={styles.ecosystemLink}>
        <p>
          {t.ecosystemText}{" "}
          <a
            href="https://www.beverage.fyi"
            target="_blank"
            rel="noopener noreferrer"
          >
            Beverage.fyi
          </a>
          .
        </p>
      </footer>
    </main>
  );
}
