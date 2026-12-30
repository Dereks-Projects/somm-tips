/* src/components/Header.js */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "./LanguageContext";
import { translations } from "@/data/translations";
import LanguageToggle from "./LanguageToggle";
import styles from "./Header.module.css";

/*
  Header: fixed bar with two panels.

  Left (chevron): a single promo card for Somm.Site, with a small
  Informative Media line. It replaced the old four-link partner list.
  The other portfolio sites live on the homepage desktop band, so the
  header only promotes the flagship.

  Right (hamburger): the site menu. It lists all six sections because
  the mobile bottom nav only reaches three of them and desktop has no
  section navigation outside the homepage. About, Contact, and the
  legal links sit below the sections.

  Both panels follow the disclosure pattern: a real button with
  aria-expanded, and a panel that comes right after it in the DOM so
  Tab moves from the button straight into the panel.
*/

const PANEL_PROMO = "promo";
const PANEL_MENU = "menu";

const PROMO_PANEL_ID = "header-promo-panel";
const MENU_PANEL_ID = "header-menu-panel";

const SOMM_SITE_URL = "https://somm.site";
const INFORMATIVE_MEDIA_URL = "https://informativemedia.com";
const CONTACT_HREF = "mailto:derek@informativemedia.com";

/*
  Section labels reuse the homepage keys (translations[language].home)
  so a section is named the same way on the homepage and in the menu.
  Order: the two main engines first, then the homepage rail order.
*/
const SECTIONS = [
  { href: "/wine-recommendations", labelKey: "primaryTitle" },
  { href: "/cocktails", labelKey: "cocktails" },
  { href: "/classic-pairings", labelKey: "classicPairings" },
  { href: "/ordering-wine", labelKey: "orderingWine" },
  { href: "/vintages", labelKey: "vintages" },
  { href: "/education", labelKey: "reference" },
];

const LEGAL_LINKS = [
  { href: "/privacy", labelKey: "privacy" },
  { href: "/cookies", labelKey: "cookies" },
  { href: "/terms", labelKey: "terms" },
  { href: "/content-policy", labelKey: "contentPolicy" },
];

/* Icons are decorative. The buttons and links carry the accessible names. */

function ChevronIcon({ className }) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <polyline points="6 8 10 12 14 8" />
    </svg>
  );
}

function MenuIcon({ open }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      {open ? (
        <>
          <line x1="4.5" y1="4.5" x2="15.5" y2="15.5" />
          <line x1="15.5" y1="4.5" x2="4.5" y2="15.5" />
        </>
      ) : (
        <>
          <line x1="3" y1="5" x2="17" y2="5" />
          <line x1="3" y1="10" x2="17" y2="10" />
          <line x1="3" y1="15" x2="17" y2="15" />
        </>
      )}
    </svg>
  );
}

function ExternalArrowIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <line x1="4.5" y1="11.5" x2="11.5" y2="4.5" />
      <polyline points="5.5 4.5 11.5 4.5 11.5 10.5" />
    </svg>
  );
}

export default function Header() {
  const { language } = useLanguage();
  const pathname = usePathname();
  const t = translations[language].header;
  const tSections = translations[language].home;

  /*
    The open panel is stored together with the path it was opened on.
    A panel only counts as open while the path still matches, so any
    navigation (a link, the browser back button) closes it without an
    effect that resets state after the fact.
  */
  const [openState, setOpenState] = useState(null);
  const activePanel =
    openState && openState.pathname === pathname ? openState.panel : null;
  const promoOpen = activePanel === PANEL_PROMO;
  const menuOpen = activePanel === PANEL_MENU;

  const promoWrapperRef = useRef(null);
  const menuWrapperRef = useRef(null);
  const promoButtonRef = useRef(null);
  const menuButtonRef = useRef(null);

  const closePanels = useCallback(() => setOpenState(null), []);

  /* One piece of state for both panels, so opening one closes the other. */
  function togglePanel(panel) {
    setOpenState((previous) => {
      const isOpenNow =
        previous &&
        previous.panel === panel &&
        previous.pathname === pathname;
      return isOpenNow ? null : { panel, pathname };
    });
  }

  /*
    While a panel is open: a press outside it closes it, and Escape
    closes it and returns focus to its button so keyboard users keep
    their place. Listeners are attached only while something is open.
  */
  useEffect(() => {
    if (!activePanel) return undefined;

    const wrapperRef =
      activePanel === PANEL_PROMO ? promoWrapperRef : menuWrapperRef;
    const buttonRef =
      activePanel === PANEL_PROMO ? promoButtonRef : menuButtonRef;

    function handlePointerDown(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpenState(null);
      }
    }

    function handleKeyDown(event) {
      if (event.key !== "Escape") return;
      setOpenState(null);
      if (buttonRef.current) buttonRef.current.focus();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activePanel]);

  /*
    Close when keyboard focus moves out of the button and its panel
    (for example, tabbing past the last link). A null relatedTarget is
    ignored on purpose: tapping empty space inside the panel reports
    null on some mobile browsers and must not close it.
  */
  function handleWrapperBlur(event) {
    const nextFocused = event.relatedTarget;
    if (nextFocused && !event.currentTarget.contains(nextFocused)) {
      closePanels();
    }
  }

  const isCurrent = (href) => pathname === href;

  return (
    <header className={styles.header}>
      {/* Left: Somm.Site promo card + language toggle */}
      <div className={styles.leftGroup}>
        <div
          className={styles.panelWrapper}
          ref={promoWrapperRef}
          onBlur={handleWrapperBlur}
        >
          <button
            type="button"
            ref={promoButtonRef}
            className={`${styles.iconButton} ${
              promoOpen ? styles.iconButtonOpen : ""
            }`}
            onClick={() => togglePanel(PANEL_PROMO)}
            aria-label={t.promoButton}
            aria-expanded={promoOpen}
            aria-controls={promoOpen ? PROMO_PANEL_ID : undefined}
          >
            <ChevronIcon
              className={`${styles.chevron} ${
                promoOpen ? styles.chevronOpen : ""
              }`}
            />
          </button>

          {promoOpen && (
            <div
              id={PROMO_PANEL_ID}
              className={`${styles.panel} ${styles.promoPanel}`}
              role="region"
              aria-label={t.promoButton}
            >
              <p className={styles.promoEyebrow}>{t.promoEyebrow}</p>
              <p className={styles.promoName}>Somm.Site</p>
              <p className={styles.promoBody}>{t.promoBody}</p>
              <a
                href={SOMM_SITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.promoCta}
                onClick={closePanels}
              >
                {t.promoCta}
                <ExternalArrowIcon />
                <span className={styles.srOnly}> ({t.newTab})</span>
              </a>
              <a
                href={INFORMATIVE_MEDIA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.promoParent}
                onClick={closePanels}
              >
                {t.promoParent}
                <span className={styles.srOnly}> ({t.newTab})</span>
              </a>
            </div>
          )}
        </div>

        {/* Language toggle sits right next to the chevron */}
        <LanguageToggle />
      </div>

      {/* Center: site title, links home */}
      <Link href="/" className={styles.title} onClick={closePanels}>
        Somm.Tips
      </Link>

      {/* Right: site menu */}
      <div
        className={`${styles.panelWrapper} ${styles.rightGroup}`}
        ref={menuWrapperRef}
        onBlur={handleWrapperBlur}
      >
        <button
          type="button"
          ref={menuButtonRef}
          className={`${styles.iconButton} ${
            menuOpen ? styles.iconButtonOpen : ""
          }`}
          onClick={() => togglePanel(PANEL_MENU)}
          aria-label={t.menuButton}
          aria-expanded={menuOpen}
          aria-controls={menuOpen ? MENU_PANEL_ID : undefined}
        >
          <MenuIcon open={menuOpen} />
        </button>

        {menuOpen && (
          <nav
            id={MENU_PANEL_ID}
            className={`${styles.panel} ${styles.menuPanel}`}
            aria-label={t.menuButton}
          >
            <ul className={styles.sectionList}>
              {SECTIONS.map((section) => {
                const current = isCurrent(section.href);
                return (
                  <li key={section.href}>
                    <Link
                      href={section.href}
                      className={`${styles.sectionLink} ${
                        current ? styles.sectionLinkCurrent : ""
                      }`}
                      aria-current={current ? "page" : undefined}
                      onClick={closePanels}
                    >
                      {tSections[section.labelKey]}
                      {current && (
                        <span className={styles.currentDot} aria-hidden="true" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className={styles.menuRule} aria-hidden="true" />

            <div className={styles.secondaryRow}>
              <Link
                href="/about"
                className={`${styles.secondaryLink} ${
                  isCurrent("/about") ? styles.secondaryLinkCurrent : ""
                }`}
                aria-current={isCurrent("/about") ? "page" : undefined}
                onClick={closePanels}
              >
                {t.about}
              </Link>
              <a
                href={CONTACT_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryLink}
                onClick={closePanels}
              >
                {t.contact}
              </a>
            </div>

            <ul className={styles.legalRow}>
              {LEGAL_LINKS.map((link) => {
                const current = isCurrent(link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={`${styles.legalLink} ${
                        current ? styles.legalLinkCurrent : ""
                      }`}
                      aria-current={current ? "page" : undefined}
                      onClick={closePanels}
                    >
                      {t[link.labelKey]}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
}
