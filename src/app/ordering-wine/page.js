/* src/app/ordering-wine/page.js */

import OrderingWine from "./OrderingWine";
import orderingStyles from "@/data/orderingWine.json";
import wineDataEn from "@/data/wineRecommendations.json";
import wineDataEs from "@/data/wineRecommendations.es.json";

/*
  Ordering Wine: the route file.

  This file runs on the server. It does two jobs and leaves everything
  the guest touches to OrderingWine.js:

  1. It holds the page's title and description for search engines.
     A page that starts with "use client" cannot export metadata, so
     the interactive part lives in its own file.

  2. It counts how many wines on the Wine Recommendations page belong
     to each ordering style, so the "See 14 wines in this style" button
     can show a real number. Counting here means the wine data files
     (about 57 KB together) are read at build time and never sent to
     the guest's phone. Only the nine small numbers are.

  The count uses the same three English filter keys the Wine
  Recommendations page filters on (color, body, origin), so the number
  on the button always matches the list the guest lands on. It is
  counted once per language because each language reads its own wine
  data file.
*/

export const metadata = {
  title: "Ordering Wine: Find Your Style and What to Say | Somm.Tips",
  description:
    "Answer three questions and leave with one line to say to your sommelier. Nine wine styles, explained simply. Free, no signup.",
};

/* Returns { [styleId]: numberOfMatchingWines } for one wine data file.
   A style with no body or origin (Off-Dry Whites) has no clean match
   in the wine filters, so it is left out and gets no button. */
function countWinesByStyle(wineData) {
  const counts = {};

  for (const style of orderingStyles) {
    if (!style.body || !style.origin) continue;

    counts[style.id] = wineData.filter(
      (wine) =>
        wine.color === style.color &&
        wine.body === style.body &&
        wine.origin === style.origin
    ).length;
  }

  return counts;
}

const wineCounts = {
  en: countWinesByStyle(wineDataEn),
  es: countWinesByStyle(wineDataEs),
};

export default function OrderingWinePage() {
  return <OrderingWine wineCounts={wineCounts} />;
}
