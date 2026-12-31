/* src/app/ordering-wine/OrderingWine.js */

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageContext";
import { useAddressFragment } from "@/components/useAddress";
import { translations } from "@/data/translations";
import stylesDataEn from "@/data/orderingWine.json";
import stylesDataEs from "@/data/orderingWine.es.json";
import styles from "./OrderingWine.module.css";

/*
  Ordering Wine: the interactive page.

  The idea: the guest does not need to know the wine list. They need
  to know their own style and how to say it. So the page asks three
  questions and hands back one sentence to say to the sommelier.

  The pieces:
  - Three questions: color, weight, and what leads (fruit or earth).
    For whites, the second question also offers "a touch sweet",
    which goes straight to Off-Dry Whites and skips question three.
  - The order card: the style, the line to say, safe orders, and a
    neighboring style to stretch into.
  - "Show my server": a full-screen, large-type version of the card
    to turn toward the sommelier or server.
  - The nine styles: every style on one map, for guests who already
    know where they sit.

  One set of markup, two layouts:
  - On a phone the page shows one thing at a time (a question, then
    the card, or the map). The `view` state picks which, and the
    stylesheet hides the rest.
  - On desktop everything is visible at once: questions on the left,
    the card on the right, the map below. The stylesheet ignores
    `view` there.

  Bilingual approach, same as the rest of the app:
  - The data files carry the same nine records with the same `id`
    and the same English filter keys (color, body, origin).
  - All logic compares against those English keys. Only display text
    comes from the active language.

  A style can be opened from outside the page. An address that ends
  in a style's fragment, such as /ordering-wine#style-nw-full-red,
  opens that style's card on arrival. The Classic Pairings page links
  here this way from its "How to order it" button.
*/

/* The one style that is not a combination of body and origin. */
const OFF_DRY_ID = "off-dry-white";

/* Address fragment that opens a style from another page. */
const STYLE_HASH_PREFIX = "style-";

/* Must stay one pixel below the desktop breakpoint in the stylesheet. */
const MOBILE_QUERY = "(max-width: 768px)";

/* How long the "Copied" confirmation stays on the copy button. */
const COPIED_RESET_MS = 2000;

const WINE_PAGE_PATH = "/wine-recommendations";

const emptyAnswers = { color: null, body: null, origin: null, sweet: false };

/* The option in question two that is not a body. */
const SWEET_OPTION_KEY = "sweet";

/* The map lists each color as a grid: light on the first row, full on
   the second, New World in the first column, Old World in the second. */
const MAP_GROUPS = [
  { color: "White", titleKey: "mapWhites", hasOffDry: true },
  { color: "Red", titleKey: "mapReds", hasOffDry: false },
];

const MAP_CELLS = [
  { body: "Lighter Body", origin: "New World", labelKey: "mapLight" },
  { body: "Lighter Body", origin: "Old World", labelKey: "mapLight" },
  { body: "Fuller Body", origin: "New World", labelKey: "mapFull" },
  { body: "Fuller Body", origin: "Old World", labelKey: "mapFull" },
];

/* Turns a set of answers into a style id, or null while the answers
   do not yet point at one style. */
function resolveStyleId(answers) {
  if (answers.sweet && answers.color === "White") return OFF_DRY_ID;
  if (!answers.color || !answers.body || !answers.origin) return null;

  const match = stylesDataEn.find(
    (item) =>
      item.color === answers.color &&
      item.body === answers.body &&
      item.origin === answers.origin
  );

  return match ? match.id : null;
}

/* The answers that lead to a given style. Used when a style is picked
   directly (from the map, a "stretch" link, or the address) so the
   questions on desktop always agree with the card. */
function answersForStyle(item) {
  return {
    color: item.color,
    body: item.body,
    origin: item.origin,
    sweet: item.id === OFF_DRY_ID,
  };
}

/* The style an address fragment names, or null when it names none.
   The ids and filter keys are the same in both language files, so the
   English record is enough to work out the answers that lead to it. */
function styleFromFragment(fragment) {
  if (!fragment.startsWith(STYLE_HASH_PREFIX)) return null;

  const styleId = fragment.slice(STYLE_HASH_PREFIX.length);
  return stylesDataEn.find((item) => item.id === styleId) ?? null;
}

/* Puts a number into a translated string that contains "{n}". */
function withNumber(template, number) {
  return template.replace("{n}", String(number));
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

function ChevronIcon({ className }) {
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
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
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
      <path d="M6 6l12 12" />
      <path d="M18 6L6 18" />
    </svg>
  );
}

/*
  "Show my server": the order card as a full-screen sign.

  While it is open:
  - the page behind it cannot scroll,
  - Escape closes it,
  - keyboard focus stays on its one control, the close button,
  - the screen is asked to stay awake, on browsers that allow it, so
    the phone does not dim while it is being passed across the table.

  Everything is undone when it closes.
*/
function ServerView({ wineStyle, t, onClose }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    if (closeButtonRef.current) closeButtonRef.current.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      /* The close button is the only control, so Tab stays on it. */
      if (event.key === "Tab") {
        event.preventDefault();
        if (closeButtonRef.current) closeButtonRef.current.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    /* Keeping the screen awake is a bonus, not a requirement. If the
       browser refuses or does not support it, nothing else changes. */
    let wakeLock = null;
    let closed = false;

    if ("wakeLock" in navigator) {
      navigator.wakeLock
        .request("screen")
        .then((lock) => {
          if (closed) {
            lock.release().catch(() => {});
          } else {
            wakeLock = lock;
          }
        })
        .catch(() => {});
    }

    return () => {
      closed = true;
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      if (wakeLock) wakeLock.release().catch(() => {});
    };
  }, [onClose]);

  return (
    <div
      className={styles.server}
      role="dialog"
      aria-modal="true"
      aria-label={t.showServer}
    >
      <div className={styles.serverTop}>
        <span className={styles.serverBrand}>Somm.Tips</span>
        <button
          ref={closeButtonRef}
          type="button"
          className={styles.serverClose}
          onClick={onClose}
          aria-label={t.close}
        >
          <CloseIcon />
        </button>
      </div>

      <div className={styles.serverBody}>
        <div>
          <p className={styles.serverEyebrow}>{t.serverLooking}</p>
          <p className={styles.serverLooking}>{wineStyle.looking}</p>
        </div>

        <div className={styles.serverRule} aria-hidden="true"></div>

        <div>
          <p className={styles.serverLabel}>{t.serverLike}</p>
          <ul className={styles.serverList}>
            {wineStyle.recommendations.map((wine) => (
              <li key={wine} className={styles.serverItem}>
                {wine}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className={styles.serverHint}>{t.serverHint}</p>
    </div>
  );
}

export default function OrderingWine({ wineCounts }) {
  const { language } = useLanguage();
  const t = translations[language].ordering;
  const stylesData = language === "es" ? stylesDataEs : stylesDataEn;

  /* Arriving with a style named in the address opens that style's
     card. The address is a starting point: the page follows it only
     until the guest picks something here. So each piece of state
     below starts as null, meaning "nothing picked on this page yet",
     and the value the page uses falls back to the address, then to
     the page's normal start. */
  const addressFragment = useAddressFragment();
  const arrivalStyle = styleFromFragment(addressFragment);

  const [pickedAnswers, setAnswers] = useState(null);
  const answers =
    pickedAnswers ??
    (arrivalStyle ? answersForStyle(arrivalStyle) : emptyAnswers);

  /* Which single thing a phone shows: "quiz", "result", or "map".
     Desktop shows everything and ignores this. */
  const [pickedView, setView] = useState(null);
  const view = pickedView ?? (arrivalStyle ? "result" : "quiz");

  const [isServerOpen, setIsServerOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const titleRef = useRef(null);
  const styleNameRef = useRef(null);
  const mapTitleRef = useRef(null);
  const serverButtonRef = useRef(null);

  /* Names the heading that should receive focus once the next render
     has put the new view on screen: "title", "styleName", or
     "mapTitle". A ref, not state, because it must not trigger a
     render of its own. */
  const pendingFocus = useRef(null);

  /* Lookup by id, in the active language. */
  const stylesById = useMemo(
    () => new Map(stylesData.map((item) => [item.id, item])),
    [stylesData]
  );

  const activeStyleId = resolveStyleId(answers);
  const activeStyle = activeStyleId ? stylesById.get(activeStyleId) : null;

  const isRed = answers.color === "Red";
  const hasAnyAnswer =
    answers.color !== null ||
    answers.body !== null ||
    answers.origin !== null ||
    answers.sweet;

  /* The question a phone is on. Desktop shows all three. */
  const currentStep = !answers.color
    ? 1
    : !answers.body && !answers.sweet
    ? 2
    : 3;

  /* On a phone, each change of view replaces what is on screen. Go
     back to the top and move focus to the new heading so screen
     reader and keyboard users land on the new content. Desktop keeps
     everything on screen, so focus stays where the guest left it. */
  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    pendingFocus.current = null;

    if (!window.matchMedia(MOBILE_QUERY).matches) return;

    window.scrollTo({ top: 0, behavior: "auto" });

    const headings = {
      title: titleRef.current,
      styleName: styleNameRef.current,
      mapTitle: mapTitleRef.current,
    };
    const heading = headings[target];
    if (heading) heading.focus({ preventScroll: true });
  }, [view, activeStyleId]);

  /* Put the copy button's label back after a short confirmation. */
  useEffect(() => {
    if (!isCopied) return;
    const timer = window.setTimeout(() => setIsCopied(false), COPIED_RESET_MS);
    return () => window.clearTimeout(timer);
  }, [isCopied]);

  /* Stores new answers. Once they point at one style, a phone moves
     on to the card. */
  function commitAnswers(nextAnswers) {
    setAnswers(nextAnswers);
    setIsCopied(false);

    if (resolveStyleId(nextAnswers)) {
      pendingFocus.current = "styleName";
      setView("result");
    }
  }

  function pickColor(color) {
    commitAnswers({
      ...answers,
      color,
      /* "A touch sweet" only exists for whites. */
      sweet: color === "White" ? answers.sweet : false,
    });
  }

  function pickBody(body) {
    commitAnswers({ ...answers, body, sweet: false });
  }

  function pickSweet() {
    commitAnswers({ ...answers, color: "White", body: null, sweet: true });
  }

  function pickOrigin(origin) {
    commitAnswers({ ...answers, origin });
  }

  /* Runs the pick for one option of one question. The questions list
     further down carries only what is shown, so this is the one place
     that says what picking an option does. */
  function pickOption(questionKey, optionKey) {
    if (questionKey === "color") {
      pickColor(optionKey);
    } else if (questionKey === "feel") {
      if (optionKey === SWEET_OPTION_KEY) pickSweet();
      else pickBody(optionKey);
    } else if (questionKey === "lead") {
      pickOrigin(optionKey);
    }
  }

  /* Opens a style directly, from the map or a "stretch" link. */
  function showStyle(styleId) {
    const target = stylesById.get(styleId);
    if (!target) return;

    setAnswers(answersForStyle(target));
    setIsCopied(false);
    pendingFocus.current = "styleName";
    setView("result");
  }

  function goBackOneQuestion() {
    if (currentStep === 3) {
      setAnswers({ ...answers, body: null, sweet: false });
    } else {
      setAnswers({ ...answers, color: null, sweet: false });
    }
  }

  function startOver() {
    setAnswers(emptyAnswers);
    setIsCopied(false);
    pendingFocus.current = "title";
    setView("quiz");
  }

  function showMap() {
    pendingFocus.current = "mapTitle";
    setView("map");
  }

  function openServerView() {
    setIsServerOpen(true);
  }

  /* Stable across renders, because ServerView's effect depends on it. */
  const closeServerView = useCallback(() => {
    setIsServerOpen(false);
    if (serverButtonRef.current) serverButtonRef.current.focus();
  }, []);

  async function copyLine() {
    if (!activeStyle) return;

    try {
      await navigator.clipboard.writeText(activeStyle.say);
      setIsCopied(true);
    } catch {
      /* The browser refused access to the clipboard. The line is
         still on screen to read or select, so there is nothing to
         recover. The button simply does not confirm. */
    }
  }

  /* The three questions. Each option knows its label, its one-line
     description, and whether it is the current answer. The option's
     key is the English filter value it stands for, and pickOption()
     above turns a key into the pick. */
  const questions = [
    {
      key: "color",
      step: 1,
      title: t.qColor,
      isDisabled: false,
      options: [
        {
          key: "White",
          label: t.white,
          desc: t.whiteDesc,
          isActive: answers.color === "White",
        },
        {
          key: "Red",
          label: t.red,
          desc: t.redDesc,
          isActive: answers.color === "Red",
        },
      ],
    },
    {
      key: "feel",
      step: 2,
      title: t.qFeel,
      isDisabled: false,
      options: [
        {
          key: "Lighter Body",
          label: t.light,
          desc: isRed ? t.lightDescRed : t.lightDescWhite,
          isActive: !answers.sweet && answers.body === "Lighter Body",
        },
        {
          key: "Fuller Body",
          label: t.full,
          desc: isRed ? t.fullDescRed : t.fullDescWhite,
          isActive: !answers.sweet && answers.body === "Fuller Body",
        },
        /* Offered for whites only. */
        ...(answers.color === "White"
          ? [
              {
                key: SWEET_OPTION_KEY,
                label: t.sweet,
                desc: t.sweetDesc,
                isActive: answers.sweet,
              },
            ]
          : []),
      ],
    },
    {
      key: "lead",
      step: 3,
      title: t.qLead,
      /* Off-Dry Whites is one style, so there is nothing to choose. */
      isDisabled: answers.sweet,
      options: [
        {
          key: "New World",
          label: t.fruit,
          desc: t.fruitDesc,
          isActive: !answers.sweet && answers.origin === "New World",
        },
        {
          key: "Old World",
          label: t.earth,
          desc: t.earthDesc,
          isActive: !answers.sweet && answers.origin === "Old World",
        },
      ],
    },
  ];

  /* The two scales on the card. Off-Dry Whites sits outside the
     weight and character scales, so it shows a dryness scale. */
  const dials = !activeStyle
    ? []
    : activeStyle.id === OFF_DRY_ID
    ? [
        {
          key: "dryness",
          label: t.dialDryness,
          low: t.dialDry,
          high: t.dialSweet,
          dotClass: styles.dialDotMid,
        },
      ]
    : [
        {
          key: "weight",
          label: t.dialWeight,
          low: t.dialLight,
          high: t.dialFull,
          dotClass:
            activeStyle.body === "Fuller Body"
              ? styles.dialDotHigh
              : styles.dialDotLow,
        },
        {
          key: "character",
          label: t.dialCharacter,
          low: t.dialFruit,
          high: t.dialEarth,
          dotClass:
            activeStyle.origin === "Old World"
              ? styles.dialDotHigh
              : styles.dialDotLow,
        },
      ];

  const wineCount = activeStyle
    ? wineCounts?.[language]?.[activeStyle.id] ?? 0
    : 0;

  const stretchStyle = activeStyle
    ? stylesById.get(activeStyle.stretch.id)
    : null;

  const viewClass =
    view === "result"
      ? styles.viewResult
      : view === "map"
      ? styles.viewMap
      : styles.viewQuiz;

  const offDryStyle = stylesById.get(OFF_DRY_ID);

  return (
    <main className={`${styles.main} ${viewClass}`}>
      <div className={styles.layout}>
        {/* Left column on desktop. On a phone this wrapper steps
            aside so its three parts can be ordered around the card. */}
        <div className={styles.builder}>
          <section className={styles.intro}>
            <h1 ref={titleRef} tabIndex={-1} className={styles.title}>
              {t.title}
            </h1>
            <p className={styles.headline}>{t.headline}</p>
            <p className={styles.lede}>{t.lede}</p>
          </section>

          <section className={styles.questions}>
            <div className={styles.progress} aria-hidden="true">
              {[1, 2, 3].map((step) => (
                <span
                  key={step}
                  className={`${styles.progressStep} ${
                    step <= currentStep ? styles.progressStepDone : ""
                  }`}
                ></span>
              ))}
            </div>

            {questions.map((question) => {
              const titleId = `ordering-question-${question.key}`;
              const activeOption = question.options.find(
                (option) => option.isActive
              );
              const hint = question.isDisabled
                ? t.leadNotNeeded
                : activeOption
                ? activeOption.desc
                : "";

              return (
                <div
                  key={question.key}
                  className={`${styles.group} ${
                    question.step === currentStep ? styles.groupCurrent : ""
                  } ${question.isDisabled ? styles.groupDisabled : ""}`}
                >
                  <p className={styles.groupCount}>
                    {withNumber(t.questionCount, question.step)}
                  </p>
                  <h2 id={titleId} className={styles.groupTitle}>
                    {question.title}
                  </h2>

                  <div
                    className={styles.options}
                    role="group"
                    aria-labelledby={titleId}
                  >
                    {question.options.map((option) => (
                      <button
                        key={option.key}
                        type="button"
                        className={`${styles.option} ${
                          option.isActive ? styles.optionActive : ""
                        }`}
                        aria-pressed={option.isActive}
                        disabled={question.isDisabled}
                        onClick={() =>
                          pickOption(question.key, option.key)
                        }
                      >
                        <span className={styles.optionText}>
                          <span className={styles.optionLabel}>
                            {option.label}
                          </span>
                          <span className={styles.optionDesc}>
                            {option.desc}
                          </span>
                        </span>
                        <ArrowIcon className={styles.optionArrow} />
                      </button>
                    ))}
                  </div>

                  {/* Desktop only: the picked option's description. */}
                  <p className={styles.groupHint}>{hint}</p>
                </div>
              );
            })}

            {currentStep > 1 && (
              <button
                type="button"
                className={styles.backButton}
                onClick={goBackOneQuestion}
              >
                {t.back}
              </button>
            )}

            <button
              type="button"
              className={styles.seeAllButton}
              onClick={showMap}
            >
              {t.seeAll}
            </button>

            {hasAnyAnswer && (
              <button
                type="button"
                className={styles.resetButton}
                onClick={startOver}
              >
                {t.reset}
              </button>
            )}
          </section>

          <section className={styles.tips}>
            <h2 className={styles.label}>{t.tableLabel}</h2>
            <ol className={styles.tipList}>
              {[
                { title: t.step1Title, body: t.step1Body },
                { title: t.step2Title, body: t.step2Body },
                { title: t.step3Title, body: t.step3Body },
              ].map((tip, index) => (
                <li key={tip.title} className={styles.tip}>
                  <span className={styles.tipNumber} aria-hidden="true">
                    {index + 1}
                  </span>
                  <p className={styles.tipText}>
                    <span className={styles.tipTitle}>{tip.title}</span>{" "}
                    <span className={styles.tipBody}>{tip.body}</span>
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* The order card. Before a style is chosen it explains how
            the page works and shows an example of the result. */}
        {activeStyle ? (
          <section className={styles.card}>
            <div>
              <p className={styles.eyebrow}>{t.yourStyle}</p>
              <h2
                ref={styleNameRef}
                tabIndex={-1}
                className={styles.styleName}
              >
                {activeStyle.name}
              </h2>
              <ul className={styles.chips}>
                {activeStyle.chips.map((chip) => (
                  <li key={chip} className={styles.chip}>
                    {chip}
                  </li>
                ))}
              </ul>
            </div>

            {/* The chips above say the same thing in words, so the
                scales are hidden from screen readers. */}
            <div className={styles.dials} aria-hidden="true">
              {dials.map((dial) => (
                <div key={dial.key}>
                  <div className={styles.dialHead}>
                    <span>{dial.low}</span>
                    <span className={styles.dialLabel}>{dial.label}</span>
                    <span>{dial.high}</span>
                  </div>
                  <div className={styles.dialTrack}>
                    <span
                      className={`${styles.dialDot} ${dial.dotClass}`}
                    ></span>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.say}>
              <p className={styles.eyebrow}>{t.sayThis}</p>
              <p className={styles.sayLine}>“{activeStyle.say}”</p>
            </div>

            <div className={styles.actions}>
              <button
                ref={serverButtonRef}
                type="button"
                className={styles.serverButton}
                onClick={openServerView}
              >
                {t.showServer}
              </button>

              {wineCount > 0 && (
                <Link
                  className={styles.winesLink}
                  href={{
                    pathname: WINE_PAGE_PATH,
                    query: {
                      color: activeStyle.color,
                      body: activeStyle.body,
                      origin: activeStyle.origin,
                    },
                  }}
                >
                  {wineCount === 1
                    ? t.seeWinesOne
                    : withNumber(t.seeWines, wineCount)}
                </Link>
              )}

              <button
                type="button"
                className={styles.copyButton}
                onClick={copyLine}
              >
                <span aria-live="polite">
                  {isCopied ? t.copied : t.copyLine}
                </span>
              </button>
            </div>

            <div>
              <h3 className={styles.label}>{t.safeOrders}</h3>
              <ul className={styles.orderList}>
                {activeStyle.recommendations.map((wine) => (
                  <li key={wine} className={styles.orderItem}>
                    {wine}
                  </li>
                ))}
              </ul>
            </div>

            {/* Keyed by style so it closes again when the style
                changes. */}
            <details key={activeStyle.id} className={styles.about}>
              <summary className={styles.aboutSummary}>
                <span>{t.aboutStyle}</span>
                <ChevronIcon className={styles.aboutChevron} />
              </summary>
              <p className={styles.aboutText}>{activeStyle.preferred}</p>
              <p className={styles.aboutText}>{activeStyle.traits}</p>
            </details>

            {stretchStyle && (
              <div>
                <h3 className={styles.label}>{t.stretch}</h3>
                <button
                  type="button"
                  className={styles.stretchButton}
                  onClick={() => showStyle(stretchStyle.id)}
                >
                  <span className={styles.stretchText}>
                    <span className={styles.stretchName}>
                      {stretchStyle.name}
                    </span>
                    <span className={styles.stretchWhy}>
                      {activeStyle.stretch.why}
                    </span>
                  </span>
                  <ArrowIcon className={styles.stretchArrow} />
                </button>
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
            <div className={styles.example}>
              <p className={styles.exampleLabel}>{t.exampleLabel}</p>
              <p className={styles.exampleLine}>“{t.exampleLine}”</p>
            </div>
            <p className={styles.howHint}>{t.howHint}</p>
          </section>
        )}

        {/* Phone only, under the card. */}
        <div className={styles.footerLinks}>
          <button
            type="button"
            className={styles.textButton}
            onClick={startOver}
          >
            {t.reset}
          </button>
          <button type="button" className={styles.textButton} onClick={showMap}>
            {t.seeAllStyles}
          </button>
        </div>
      </div>

      <section className={styles.map}>
        <div className={styles.mapHead}>
          <h2 ref={mapTitleRef} tabIndex={-1} className={styles.mapTitle}>
            {t.mapTitle}
          </h2>
          <p className={styles.mapSubtitle}>{t.mapSubtitle}</p>
        </div>

        <div className={styles.mapGroups}>
          {MAP_GROUPS.map((group) => (
            <div key={group.color}>
              <h3 className={styles.mapGroupTitle}>{t[group.titleKey]}</h3>

              <div className={styles.mapColumns} aria-hidden="true">
                <span>{t.mapFruit}</span>
                <span>{t.mapEarth}</span>
              </div>

              <div className={styles.mapGrid}>
                {MAP_CELLS.map((cell) => {
                  const cellStyle = stylesData.find(
                    (item) =>
                      item.color === group.color &&
                      item.body === cell.body &&
                      item.origin === cell.origin
                  );
                  if (!cellStyle) return null;

                  const isActive = cellStyle.id === activeStyleId;

                  return (
                    <button
                      key={cellStyle.id}
                      type="button"
                      className={`${styles.mapCell} ${
                        isActive ? styles.mapCellActive : ""
                      }`}
                      aria-pressed={isActive}
                      aria-label={`${cellStyle.name}: ${cellStyle.examples}`}
                      onClick={() => showStyle(cellStyle.id)}
                    >
                      <span className={styles.mapCellTitle}>
                        {t[cell.labelKey]}
                      </span>
                      <span className={styles.mapCellExamples}>
                        {cellStyle.examples}
                      </span>
                    </button>
                  );
                })}

                {group.hasOffDry && offDryStyle && (
                  <button
                    type="button"
                    className={`${styles.mapCell} ${styles.mapCellWide} ${
                      activeStyleId === OFF_DRY_ID ? styles.mapCellActive : ""
                    }`}
                    aria-pressed={activeStyleId === OFF_DRY_ID}
                    aria-label={`${offDryStyle.name}: ${offDryStyle.examples}`}
                    onClick={() => showStyle(OFF_DRY_ID)}
                  >
                    <span className={styles.mapCellTitle}>{t.mapOffDry}</span>
                    <span className={styles.mapCellExamples}>
                      {offDryStyle.examples}
                    </span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          className={styles.mapRestart}
          onClick={startOver}
        >
          {t.mapRestart}
        </button>
      </section>

      <footer className={styles.ecosystemLink}>
        <p>
          {t.ecosystemText}{" "}
          <a href="https://somm.site" target="_blank" rel="noopener noreferrer">
            Somm.Site
          </a>
          .
        </p>
      </footer>

      {isServerOpen && activeStyle && (
        <ServerView wineStyle={activeStyle} t={t} onClose={closeServerView} />
      )}
    </main>
  );
}
