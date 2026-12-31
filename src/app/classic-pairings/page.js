/* src/app/classic-pairings/page.js */

import ClassicPairings from "./ClassicPairings";
import orderingStylesEn from "@/data/orderingWine.json";
import orderingStylesEs from "@/data/orderingWine.es.json";

/*
  Classic Pairings: the route file.

  This file runs on the server. It does two jobs and leaves everything
  the guest touches to ClassicPairings.js:

  1. It holds the page's title and description for search engines.
     A page that starts with "use client" cannot export metadata, so
     the interactive part lives in its own file.

  2. It looks up the display name of each ordering style, once per
     language. A dish can hand the guest off to its matching style on
     the Ordering Wine page, and the button says which one ("Opens
     Off-Dry Whites in Ordering Wine"). Reading the names here means
     the button always matches the name on the Ordering Wine page, and
     the ordering data files (about 20 KB together) are read at build
     time and never sent to the guest's phone. Only the nine short
     names per language are.
*/

export const metadata = {
  title: "Classic Pairings: Five Rules for Food and Wine | Somm.Tips",
  description:
    "Five simple rules explain almost every great food and wine pairing. Learn the rule, see the classics that prove it, and pair any plate. Free, no signup.",
};

/* Returns { [styleId]: displayName } for one ordering data file. */
function namesByStyleId(orderingStyles) {
  const names = {};

  for (const style of orderingStyles) {
    names[style.id] = style.name;
  }

  return names;
}

const styleNames = {
  en: namesByStyleId(orderingStylesEn),
  es: namesByStyleId(orderingStylesEs),
};

export default function ClassicPairingsPage() {
  return <ClassicPairings styleNames={styleNames} />;
}
