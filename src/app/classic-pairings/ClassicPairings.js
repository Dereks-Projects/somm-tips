/* src/app/classic-pairings/ClassicPairings.js */

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageContext";
import { translations } from "@/data/translations";
import pairingsDataEn from "@/data/classicPairings.json";
import pairingsDataEs from "@/data/classicPairings.es.json";
import styles from "./ClassicPairings.module.css";

/*
  Classic Pairings: the interactive page.

  The idea: a list of pairings only helps with the dishes on the list.
  A rule helps with any plate. So the page is organized around five
  pairing rules, and the classic dishes are the proof for each rule.
  The guest picks what is on the plate (or searches for a dish), reads
  the rule, and opens a classic to see the pour and why it works.

  The pieces:
  - Search: finds a dish by its name or where it is from.
  - The five rules: one button per rule, labeled with what is on the
    plate ("Spicy or intense"), not with wine vocabulary.
  - The rule: the rule in one sentence, why it works, what to ask for,
    and the classics that prove it.
  - The pairing card: one dish, what to pour, why it works, the rule it
    follows, and a hand-off to the matching style on the Ordering Wine
    page.
  - All classics: every dish from A to Z (phone only).

  One set of markup, two layouts:
  - On a phone the page shows one thing at a time (the rule buttons,
    one rule, one dish, or the full list). The `view` state picks
    which, and the stylesheet hides the rest.
  - On desktop the rules, the selected rule, and the pairing card are
    all visible at once. The stylesheet ignores `view` there.

  Bilingual approach, same as the rest of the app:
  - The two data files carry the same dishes in the same order, with
    the same `id`, `rule`, and `orderStyle` on each record.
  - All logic compares against those English keys. Only display text
    comes from the active language.
  - The rule text lives in translations.js under pairings.rules, keyed
    by rule id.

  The data files are never reordered, because the "Tonight's picks"
  strip on the homepage picks a pairing by its position. Dishes are
  sorted from A to Z here, when they are shown.
*/

/* The order the rules are shown in. The ids match the `rule` field in
   the pairings data files and the keys of pairings.rules in
   translations.js. */
const RULE_ORDER = ["heat", "cut", "weight", "echo", "local"];

/* Selected on arrival so the desktop layout is never empty. */
const DEFAULT_RULE_ID = RULE_ORDER[0];

/* Must stay one pixel below the desktop breakpoint in the stylesheet. */
const MOBILE_QUERY = "(max-width: 768px)";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/* The hand-off to the Ordering Wine page. The address fragment must
   match STYLE_HASH_PREFIX in src/app/ordering-wine/OrderingWine.js,
   which opens the named style on arrival. */
const ORDERING_PAGE_PATH = "/ordering-wine";
const STYLE_HASH_PREFIX = "style-";

/* How many dishes "Same rule, other plates" offers. */
const SIBLING_COUNT = 3;

/* On desktop, picking a dish scrolls the pairing card into view when
   less than this much of it shows at the bottom of the screen. */
const CARD_MIN_VISIBLE_PX = 200;

const SEARCH_INPUT_ID = "pairings-search";

/* Fills the "{name}" placeholders in a translated string. A
   placeholder with no matching value is left as written. */
function fillTemplate(template, values) {
  return template.replace(/\{(\w+)\}/g, (placeholder, name) =>
    name in values ? String(values[name]) : placeholder
  );
}

/* Lowercase with accents removed, so "gruyere" finds "Gruyère" and
   "peru" finds "Perú". */
function toSearchKey(text) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function SearchIcon({ className }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="M16.5 16.5L21 21" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M6 6l12 12" />
      <path d="M18 6L6 18" />
    </svg>
  );
}

function ArrowIcon({ className }) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M19 12H5" />
      <path d="M11 6l-6 6 6 6" />
    </svg>
  );
}

/* Points right in the lists and down in the "About this dish"
   drop-down. The stylesheet sets the direction. */
function ChevronIcon({ className }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <polyline points="9 6 15 12 9 18" />
    </svg>
  );
}

/* One dish in a list: its name, where it is from, and the rule it
   follows. Used by the search results and by the full list. */
function DishRow({ dish, ruleName, onOpen }) {
  return (
    <li>
      <button
        type="button"
        className={styles.dishRow}
        onClick={() => onOpen(dish.id)}
      >
        <span className={styles.dishRowText}>
          <span className={styles.dishRowName}>{dish.food}</span>
          <span className={styles.dishRowPlace}>{dish.place}</span>
        </span>
        <span className={styles.ruleChip}>{ruleName}</span>
      </button>
    </li>
  );
}

export default function ClassicPairings({ styleNames }) {
  const { language } = useLanguage();
  const t = translations[language].pairings;
  const pairingsData = language === "es" ? pairingsDataEs : pairingsDataEn;

  /* Which single thing a phone shows: "home", "rule", "dish", or
     "all". Desktop shows its three columns and ignores this. */
  const [view, setView] = useState("home");

  const [ruleId, setRuleId] = useState(DEFAULT_RULE_ID);

  /* The dish on the pairing card, or null before one is picked. */
  const [dishId, setDishId] = useState(null);

  const [query, setQuery] = useState("");

  const titleRef = useRef(null);
  const ruleNameRef = useRef(null);
  const dishNameRef = useRef(null);
  const allTitleRef = useRef(null);
  const cardRef = useRef(null);
  const searchInputRef = useRef(null);

  /* Names the heading that should receive focus once the next render
     has put the new view on screen: "title", "ruleName", "dishName",
     or "allTitle". A ref, not state, because it must not trigger a
     render of its own. */
  const pendingFocus = useRef(null);

  /* Every dish in the active language, sorted from A to Z, with the
     text the search compares against worked out once. */
  const dishes = useMemo(
    () =>
      pairingsData
        .map((dish) => ({
          ...dish,
          searchKey: toSearchKey(`${dish.food} ${dish.place}`),
        }))
        .sort((a, b) => a.food.localeCompare(b.food, language)),
    [pairingsData, language]
  );

  const dishesById = useMemo(
    () => new Map(dishes.map((dish) => [dish.id, dish])),
    [dishes]
  );

  /* Rule id to that rule's dishes, still from A to Z. */
  const dishesByRule = useMemo(() => {
    const groups = new Map(RULE_ORDER.map((id) => [id, []]));

    for (const dish of dishes) {
      const group = groups.get(dish.rule);
      if (group) group.push(dish);
    }

    return groups;
  }, [dishes]);

  const activeRule = t.rules[ruleId];
  const ruleDishes = dishesByRule.get(ruleId) ?? [];

  const activeDish = dishId ? dishesById.get(dishId) ?? null : null;
  const dishRule = activeDish ? t.rules[activeDish.rule] : null;

  /* The name of the dish's matching style on the Ordering Wine page,
     or null when the dish has none. No name, no hand-off button. */
  const orderStyleName =
    activeDish && activeDish.orderStyle
      ? styleNames?.[language]?.[activeDish.orderStyle] ?? null
      : null;

  /* "Same rule, other plates": a few other dishes that follow the
     same rule. The starting point moves with the dish, so the same
     three names are not offered on every card. */
  const siblings = useMemo(() => {
    if (!activeDish) return [];

    const sameRule = dishesByRule.get(activeDish.rule) ?? [];
    const others = sameRule.filter((dish) => dish.id !== activeDish.id);
    if (others.length === 0) return [];

    const startAt = sameRule.indexOf(activeDish) % others.length;

    return [...others.slice(startAt), ...others.slice(0, startAt)].slice(
      0,
      SIBLING_COUNT
    );
  }, [activeDish, dishesByRule]);

  const searchKey = toSearchKey(query.trim());
  const isSearching = searchKey.length > 0;

  const matches = useMemo(
    () =>
      isSearching
        ? dishes.filter((dish) => dish.searchKey.includes(searchKey))
        : [],
    [dishes, isSearching, searchKey]
  );

  /* Runs after a view, rule, or dish change has been drawn.

     On a phone, each change replaces what is on screen. Go back to
     the top and move focus to the new heading so screen reader and
     keyboard users land on the new content.

     Desktop keeps everything on screen, so focus stays where the
     guest left it. The one thing desktop does: when a dish is picked
     and the top of the pairing card is out of sight, the card is
     scrolled into view so the pick visibly does something. That
     happens when the card sits below the classics (narrower screens)
     or when the guest has scrolled down a long list on a short
     screen. */
  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    pendingFocus.current = null;

    if (!window.matchMedia(MOBILE_QUERY).matches) {
      const card = cardRef.current;
      if (target !== "dishName" || !card) return;

      /* The stylesheet gives the card a scroll margin equal to the
         space the fixed header needs. A card whose top is higher than
         that is tucked under the header. */
      const cardTop = card.getBoundingClientRect().top;
      const restingTop =
        parseFloat(window.getComputedStyle(card).scrollMarginTop) || 0;

      const isAboveView = cardTop < restingTop - 1;
      const isBelowView = window.innerHeight - cardTop < CARD_MIN_VISIBLE_PX;
      if (!isAboveView && !isBelowView) return;

      card.scrollIntoView({
        block: "start",
        behavior: window.matchMedia(REDUCED_MOTION_QUERY).matches
          ? "auto"
          : "smooth",
      });
      return;
    }

    window.scrollTo({ top: 0, behavior: "auto" });

    const headings = {
      title: titleRef.current,
      ruleName: ruleNameRef.current,
      dishName: dishNameRef.current,
      allTitle: allTitleRef.current,
    };
    const heading = headings[target];
    if (heading) heading.focus({ preventScroll: true });
  }, [view, ruleId, dishId]);

  /* Opens a rule. A dish that follows a different rule is closed, so
     the pairing card on desktop always agrees with the rule beside
     it. Any search is cleared, because the rule replaces the results. */
  function openRule(nextRuleId) {
    if (!t.rules[nextRuleId]) return;

    if (activeDish && activeDish.rule !== nextRuleId) setDishId(null);

    setRuleId(nextRuleId);
    setQuery("");
    pendingFocus.current = "ruleName";
    setView("rule");
  }

  /* Opens a dish and selects its rule, from any list on the page. */
  function openDish(nextDishId) {
    const dish = dishesById.get(nextDishId);
    if (!dish) return;

    setDishId(dish.id);
    setRuleId(dish.rule);
    setQuery("");
    pendingFocus.current = "dishName";
    setView("dish");
  }

  function goHome() {
    pendingFocus.current = "title";
    setView("home");
  }

  function showAll() {
    pendingFocus.current = "allTitle";
    setView("all");
  }

  function clearSearch() {
    setQuery("");
    if (searchInputRef.current) searchInputRef.current.focus();
  }

  const viewClasses = {
    home: styles.viewHome,
    rule: styles.viewRule,
    dish: styles.viewDish,
    all: styles.viewAll,
  };

  const matchCountText =
    matches.length === 0
      ? t.searchNone
      : fillTemplate(matches.length === 1 ? t.matchCountOne : t.matchCount, {
          n: matches.length,
          total: dishes.length,
        });

  return (
    <main className={`${styles.main} ${viewClasses[view]}`}>
      <section className={styles.intro}>
        <div className={styles.introText}>
          <h1 ref={titleRef} tabIndex={-1} className={styles.title}>
            {t.title}
          </h1>
          {/* Phone shows the subtitle. Desktop shows the headline and
              the lede. */}
          <p className={styles.subtitle}>{t.subtitle}</p>
          <p className={styles.headline}>{t.headline}</p>
          <p className={styles.lede}>{t.lede}</p>
        </div>

        <div className={styles.search}>
          <label htmlFor={SEARCH_INPUT_ID} className={styles.visuallyHidden}>
            {t.searchLabel}
          </label>
          <SearchIcon className={styles.searchIcon} />
          <input
            ref={searchInputRef}
            id={SEARCH_INPUT_ID}
            type="search"
            className={styles.searchInput}
            placeholder={t.searchPlaceholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
          />
          {query.length > 0 && (
            <button
              type="button"
              className={styles.searchClear}
              onClick={clearSearch}
              aria-label={t.searchClear}
            >
              <CloseIcon />
            </button>
          )}
        </div>
      </section>

      <div className={styles.layout}>
        {/* The five rules. Tiles on a phone, a rail on desktop. A
            phone hides them while a search is showing results. */}
        <section
          className={`${styles.rules} ${
            isSearching ? styles.rulesSearching : ""
          }`}
        >
          <h2 className={styles.rulesLabel}>
            <span className={styles.phoneOnly}>{t.plateLabelPhone}</span>
            <span className={styles.desktopOnly}>{t.plateLabelDesktop}</span>
          </h2>

          <ul className={styles.ruleList}>
            {RULE_ORDER.map((id) => {
              const rule = t.rules[id];
              const isActive = id === ruleId;
              const count = dishesByRule.get(id)?.length ?? 0;

              return (
                <li key={id}>
                  <button
                    type="button"
                    className={`${styles.ruleButton} ${
                      isActive ? styles.ruleButtonActive : ""
                    }`}
                    aria-pressed={isActive}
                    onClick={() => openRule(id)}
                  >
                    <span className={styles.ruleButtonText}>
                      <span className={styles.rulePlate}>{rule.plate}</span>
                      <span className={styles.ruleMeta}>
                        <span className={styles.ruleIs}>{t.ruleIs} </span>
                        <span className={styles.ruleMetaName}>
                          {rule.name}
                        </span>
                        {" · "}
                        {fillTemplate(t.classicsCount, { n: count })}
                      </span>
                    </span>
                    <ArrowIcon className={styles.ruleArrow} />
                  </button>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            className={styles.browseButton}
            onClick={showAll}
          >
            {fillTemplate(t.browseAll, { n: dishes.length })}
          </button>
        </section>

        {/* Search results. They replace the rule tiles on a phone and
            the rule detail on desktop. */}
        {isSearching && (
          <section className={styles.results}>
            {/* Announced by screen readers as the guest types. A phone
                shows this line only when nothing matches. */}
            <p
              role="status"
              className={`${styles.matchCount} ${
                matches.length === 0 ? styles.matchCountNone : ""
              }`}
            >
              {matchCountText}
            </p>

            {matches.length > 0 && (
              <>
                <ul className={styles.dishList}>
                  {matches.map((dish) => (
                    <DishRow
                      key={dish.id}
                      dish={dish}
                      ruleName={t.rules[dish.rule].name}
                      onOpen={openDish}
                    />
                  ))}
                </ul>
                <p className={styles.searchNote}>{t.searchFound}</p>
              </>
            )}
          </section>
        )}

        {/* One rule. Desktop hides it while a search is showing
            results in its place. */}
        <section
          className={`${styles.rule} ${isSearching ? styles.ruleSearching : ""}`}
        >
          <button type="button" className={styles.backButton} onClick={goHome}>
            <BackIcon />
            <span>{t.backToRules}</span>
          </button>

          <div>
            <p className={styles.eyebrow}>{activeRule.plate}</p>
            <h2 ref={ruleNameRef} tabIndex={-1} className={styles.ruleName}>
              {activeRule.name}
            </h2>
          </div>

          <div className={styles.goldBox}>
            <p className={styles.eyebrow}>{t.theRule}</p>
            <p className={styles.statement}>{activeRule.statement}</p>
          </div>

          <div className={styles.ruleNotes}>
            <div>
              <h3 className={styles.label}>{t.whyItWorks}</h3>
              <p className={styles.bodyText}>{activeRule.why}</p>
            </div>
            <div>
              <h3 className={styles.label}>{t.soAskFor}</h3>
              <p className={styles.bodyText}>{activeRule.ask}</p>
            </div>
          </div>

          <div>
            <h3 className={styles.label}>
              {fillTemplate(t.proofLabel, { n: ruleDishes.length })}
            </h3>
            <ul className={styles.classics}>
              {ruleDishes.map((dish) => {
                const isActive = dish.id === dishId;

                return (
                  <li key={dish.id}>
                    <button
                      type="button"
                      className={`${styles.classic} ${
                        isActive ? styles.classicActive : ""
                      }`}
                      aria-pressed={isActive}
                      onClick={() => openDish(dish.id)}
                    >
                      <span className={styles.classicText}>
                        <span className={styles.classicName}>{dish.food}</span>
                        <span className={styles.classicPour}>
                          {dish.pairing}
                        </span>
                      </span>
                      <ChevronIcon className={styles.classicChevron} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* The pairing card. Before a dish is picked, desktop shows how
            the page works in its place. A phone never shows the empty
            card, because a phone only comes here with a dish. */}
        {activeDish && dishRule ? (
          <section ref={cardRef} className={styles.card}>
            <button
              type="button"
              className={styles.backButton}
              onClick={() => openRule(activeDish.rule)}
            >
              <BackIcon />
              <span>{dishRule.name}</span>
            </button>

            <div>
              <p className={styles.eyebrow}>{activeDish.place}</p>
              <h2 ref={dishNameRef} tabIndex={-1} className={styles.dishName}>
                {activeDish.food}
              </h2>
            </div>

            <div className={styles.goldBox}>
              <p className={styles.eyebrow}>{t.pourThis}</p>
              <p className={styles.statement}>{activeDish.pairing}</p>
            </div>

            <div>
              <h3 className={styles.label}>{t.whyItWorks}</h3>
              <button
                type="button"
                className={styles.ruleLink}
                onClick={() => openRule(activeDish.rule)}
              >
                {t.ruleIs} {dishRule.name}
              </button>
              <p className={styles.why}>{activeDish.why}</p>
              <p className={styles.whyRule}>{dishRule.statement}</p>
            </div>

            {/* Keyed by dish so it closes again when the dish changes. */}
            <details key={activeDish.id} className={styles.about}>
              <summary className={styles.aboutSummary}>
                <span>{t.aboutDish}</span>
                <ChevronIcon className={styles.aboutChevron} />
              </summary>
              <p className={styles.aboutText}>{activeDish.about}</p>
            </details>

            {orderStyleName && (
              <Link
                className={styles.orderLink}
                href={`${ORDERING_PAGE_PATH}#${STYLE_HASH_PREFIX}${activeDish.orderStyle}`}
              >
                <span className={styles.orderLinkTitle}>{t.howToOrder}</span>
                <span className={styles.orderLinkNote}>
                  {fillTemplate(t.opensStyle, { style: orderStyleName })}
                </span>
              </Link>
            )}

            {siblings.length > 0 && (
              <div>
                <h3 className={styles.label}>{t.sameRule}</h3>
                <ul className={styles.siblings}>
                  {siblings.map((dish) => (
                    <li key={dish.id}>
                      <button
                        type="button"
                        className={styles.sibling}
                        onClick={() => openDish(dish.id)}
                      >
                        <span className={styles.siblingText}>
                          <span className={styles.siblingName}>
                            {dish.food}
                          </span>
                          <span className={styles.siblingPour}>
                            {dish.pairing}
                          </span>
                        </span>
                        <ArrowIcon className={styles.siblingArrow} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        ) : (
          <section className={`${styles.card} ${styles.cardEmpty}`}>
            <h2 className={styles.label}>{t.howLabel}</h2>
            <ol className={styles.howList}>
              {[t.howStep1, t.howStep2, t.howStep3].map((step, index) => (
                <li key={step} className={styles.howStep}>
                  <span className={styles.howNumber} aria-hidden="true">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Every dish from A to Z. Phone only. */}
        <section className={styles.all}>
          <button type="button" className={styles.backButton} onClick={goHome}>
            <BackIcon />
            <span>{t.backToRules}</span>
          </button>

          <h2 ref={allTitleRef} tabIndex={-1} className={styles.allTitle}>
            {fillTemplate(t.allTitle, { n: dishes.length })}
          </h2>

          <ul className={styles.dishList}>
            {dishes.map((dish) => (
              <DishRow
                key={dish.id}
                dish={dish}
                ruleName={t.rules[dish.rule].name}
                onOpen={openDish}
              />
            ))}
          </ul>
        </section>
      </div>

      <footer className={styles.ecosystemLink}>
        <p>
          {t.ecosystemText}{" "}
          <a
            href="https://beverage.fyi"
            target="_blank"
            rel="noopener noreferrer"
          >
            Beverage.fyi
          </a>{" "}
          {t.ecosystemTextEnd}
        </p>
      </footer>
    </main>
  );
}
