/* src/components/useAddress.js */

import { useSyncExternalStore } from "react";

/*
  useAddress: lets a page read the browser's address while it renders.

  Three pages can be opened with something already chosen:
  - /ordering-wine#style-ow-light-red   opens that style's card
  - /cocktails#cocktail-negroni         opens that drink's card
  - /wine-recommendations?color=Red     selects those filters

  Why a hook, and not an effect that reads the address and then sets
  state: the address is known only in the browser, never on the
  server. Reading it in an effect means drawing the page once with
  nothing chosen, then setting state to draw it again, which React's
  lint rules flag (react-hooks/set-state-in-effect). React's own tool
  for a value that lives outside React is useSyncExternalStore. It
  gives the server an empty value, gives the browser the real one, and
  redraws the page by itself if the two differ or the address changes.

  Each page keeps its own "what the guest picked" state and falls back
  to the address only until the guest picks something. That keeps the
  address a starting point, not something the page has to copy.

  Usage:
    import { useAddressFragment, useAddressQuery } from "@/components/useAddress";
    const fragment = useAddressFragment();  // "style-ow-light-red", or ""
    const query = useAddressQuery();        // "?color=Red", or ""
*/

/* Tells React when the address may have changed. Next.js changes the
   address without firing an event when it moves between pages, but a
   page that moves is drawn fresh and reads the new address then. These
   two events cover the cases that stay on the same page: the browser's
   back and forward buttons, and a link that only changes the fragment. */
function subscribeToAddress(onAddressChange) {
  window.addEventListener("hashchange", onAddressChange);
  window.addEventListener("popstate", onAddressChange);

  return () => {
    window.removeEventListener("hashchange", onAddressChange);
    window.removeEventListener("popstate", onAddressChange);
  };
}

function readHash() {
  return window.location.hash;
}

function readSearch() {
  return window.location.search;
}

/* The server has no address, so every page starts from "nothing
   chosen" there. The browser's first draw uses the same value, which
   keeps it identical to the server's. */
function readNothing() {
  return "";
}

/* Turns "#style-ow%2Dlight" into "style-ow-light". A fragment that is
   not valid percent-encoding cannot name anything on the page, so it
   is treated as empty rather than allowed to stop the page. */
function decodeFragment(hash) {
  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return "";
  }
}

/* The part of the address after "#", decoded, or "" when there is
   none. */
export function useAddressFragment() {
  const hash = useSyncExternalStore(subscribeToAddress, readHash, readNothing);
  return decodeFragment(hash);
}

/* The query part of the address, such as "?color=Red", or "" when
   there is none. Pass it to URLSearchParams to read single values. */
export function useAddressQuery() {
  return useSyncExternalStore(subscribeToAddress, readSearch, readNothing);
}
