/* src/data/translations.js */

/*
  translations.js: all guest-facing UI strings for Somm.Tips
  
  How it works:
  - Every translatable string lives here in both languages.
  - Components import this file and use the current language key
    (from LanguageContext) to pull the correct string.
  - Data-level translations (wine descriptions, pairings, etc.)
    live in separate .es.json files. This file covers UI only.
  
  Usage in a component:
    import { translations } from "@/data/translations";
    const { language } = useLanguage();
    <h1>{translations[language].wineRecs.title}</h1>
*/

export const translations = {
  en: {
    /* ──────────────────────────────────────
       Header
       ────────────────────────────────────── */
    header: {
      explore: "OUR PARTNERS",
      sommSiteDesc: "Explore Wine Culture",
      beverageFyiDesc: "Online Magazine",
      hospitalityFyiDesc: "Online Magazine",
      backbarFyiDesc: "Spirits & cocktails",
      home: "Home",
      about: "About",
      contentPolicy: "Content Policy",
      privacy: "Privacy",
      terms: "Terms",
      cookies: "Cookies",
      contact: "Contact",

      /* Somm.Site promo card (chevron) and site menu (hamburger).
         promoButton and menuButton are the screen-reader names of
         the two header buttons. newTab is read after external links. */
      promoButton: "Explore Somm.Site",
      promoEyebrow: "Explore Wine Culture",
      promoBody: "Wine education, courses, and study guides from an Advanced Sommelier.",
      promoCta: "Visit Somm.Site",
      promoParent: "Part of Informative Media",
      newTab: "opens in a new tab",
      menuButton: "Menu",
    },

    /* ──────────────────────────────────────
       Bottom Nav (mobile)
       ────────────────────────────────────── */
    bottomNav: {
      home: "Home",
      wine: "Wine",
      cocktails: "Cocktails",
      learn: "Learn",
    },

    /* ──────────────────────────────────────
       Desktop Footer
       ────────────────────────────────────── */
    footer: {
      about: "About",
      contentPolicy: "Content Policy",
      privacy: "Privacy",
      terms: "Terms",
      cookies: "Cookies",
      contact: "Contact",
    },

    /* ──────────────────────────────────────
       Homepage
       ────────────────────────────────────── */
    home: {
      tagline: "What are you in the mood for today?",
      primaryTitle: "Wine Recommendations",
      primaryDesc: "Find the perfect wine for you right here.",
      classicPairings: "Classic Pairings",
      classicPairingsDesc: "Timeless food & wine combinations",
      orderingWine: "Ordering Wine",
      orderingWineDesc: "Asking the somm for assistance",
      vintages: "Vintages",
      vintagesDesc: "Notable years by region",
      reference: "Reference",
      referenceDesc: "Grapes, regions and key terms",
      cocktails: "Cocktails",
      cocktailsDesc: "Classic & fun libations",

      /* Tonight's picks strip (desktop homepage). The label and the
         two card eyebrows are shown in capitals by the stylesheet. */
      picksLabel: "Tonight's picks",
      picksPairing: "Classic pairing",
      picksCocktail: "Cocktail",
    },

    /* ──────────────────────────────────────
       Wine Recommendations Page
       ────────────────────────────────────── */
    wineRecs: {
      title: "Wine Recommendations",
      subtitle: "Use the filters below to find your next great bottle.",
      white: "White",
      red: "Red",
      lighterBody: "Lighter Body",
      fullerBody: "Fuller Body",
      lessDry: "Less Dry",
      moreDry: "More Dry",
      newWorld: "New World",
      oldWorld: "Old World",
      groupColor: "Color",
      groupBody: "Body",
      groupDryness: "Dryness",
      groupOrigin: "Origin",
      countOf: "of",
      reset: "Reset",
      noResults: "No wines match your current filters. Try adjusting your selections.",
      ecosystemText: "Learn the fundamentals behind these styles on",
    },

    /* ──────────────────────────────────────
       Classic Pairings Page
       ────────────────────────────────────── */
    pairings: {
      /* Intro. On a phone the page shows the title and subtitle. On
         desktop the title becomes a small label over the headline
         and the lede. */
      title: "Classic Pairings",
      subtitle: "Five rules explain almost every great pairing. Learn the rule and you can pair any plate.",
      headline: "Learn the rule and you can pair any plate.",
      lede: "Five rules explain almost every great pairing. Each one comes with the classics that prove it.",

      /* Search. {n} is the number of matches, {total} the number of
         dishes on the page. */
      searchLabel: "Find a dish",
      searchPlaceholder: "Find a dish, like Pad Thai",
      searchClear: "Clear the search",
      searchFound: "Not on the list? Clear the search and start with what is on the plate.",
      searchNone: "No classic by that name yet. Clear the search and start with what is on the plate.",
      matchCount: "{n} of {total} classics match",
      matchCountOne: "1 of {total} classics matches",

      /* The five rule buttons. {n} is the number of dishes. */
      plateLabelPhone: "Or start with what is on the plate",
      plateLabelDesktop: "What is on the plate?",
      ruleIs: "The rule:",
      classicsCount: "{n} classics",
      browseAll: "Browse all {n} classics",

      /* One rule */
      backToRules: "All five rules",
      theRule: "The rule",
      whyItWorks: "Why it works",
      soAskFor: "So ask for",
      proofLabel: "The {n} classics that prove it",

      /* One dish. {style} is the style's name on the Ordering Wine
         page, in the same language. */
      pourThis: "Pour this",
      aboutDish: "About this dish",
      howToOrder: "How to order it",
      opensStyle: "Opens {style} in Ordering Wine",
      sameRule: "Same rule, other plates",

      /* Every dish */
      allTitle: "All {n} classics",

      /* Shown on desktop in place of a dish until one is picked. */
      howLabel: "How this works",
      howStep1: "Pick what is on your plate, or search for a dish.",
      howStep2: "Read the rule. It is one sentence, and it works beyond this list.",
      howStep3: "Open a classic to see the pour and why it works.",

      /* The five rules. The keys are the rule ids used in the pairings
         data files (the "rule" field) and must not be translated.
         plate: what the guest sees on the plate. name: the rule.
         statement: the rule in one sentence. */
      rules: {
        heat: {
          plate: "Spicy or intense",
          name: "Tame the heat",
          statement: "Spice wants ripe fruit, little oak, and often a touch of sweetness.",
          why: "Alcohol and oak make heat feel hotter. Fruit and a little sweetness cool it down.",
          ask: "An off-dry Riesling or Chenin Blanc. For a red, a Zinfandel or Grenache that is light on oak.",
        },
        cut: {
          plate: "Rich, heavy, or fried",
          name: "Cut the richness",
          statement: "Fat and cream want acidity. A crisp wine resets your palate after every bite.",
          why: "Acidity does for a rich dish what a squeeze of lemon does. It keeps the next bite tasting like the first.",
          ask: "A crisp white such as Sauvignon Blanc, Muscadet, or White Burgundy. For a red, something lighter with bright acidity, like Chinon.",
        },
        weight: {
          plate: "Big and bold, or light and delicate",
          name: "Match the weight",
          statement: "Heavy with heavy, light with light. Neither one should drown out the other.",
          why: "A delicate dish disappears under a big wine, and a bold dish makes a light wine taste like water.",
          ask: "For a bold plate, a fuller red such as Zinfandel or Sangiovese. For a delicate plate, a light white with no oak.",
        },
        echo: {
          plate: "Earthy, savory, or buttery",
          name: "Echo the flavor",
          statement: "Find the main flavor on the plate and pour a wine that has it too.",
          why: "When the wine and the dish share a flavor or a texture, each one makes the other taste more like itself.",
          ask: "For an earthy plate, a Red Burgundy or another Old World red. For a creamy plate, a rounder Chardonnay.",
        },
        local: {
          plate: "A regional classic",
          name: "Go local",
          statement: "What grows together goes together. Start with the wine from where the dish was born.",
          why: "A region's food and wine grew up at the same table, so generations of cooks and winemakers have already done the pairing for you.",
          ask: "Ask what they have from the dish's home region. No local wine on the list? Pick a neighbor.",
        },
      },

      ecosystemText: "Visit",
      ecosystemTextEnd: "for more knowledge on topics like this.",
    },

    /* ──────────────────────────────────────
       Cocktails Page
       ────────────────────────────────────── */
    cocktails: {
      title: "Cocktails",
      subtitle: "Classic and fun libations, organized by base spirit.",
      all: "All",
      vodka: "Vodka",
      gin: "Gin",
      rum: "Rum",
      agave: "Agave",
      whiskey: "Whiskey",
      brandy: "Brandy",
      liqueur: "Liqueur",
      wine: "Wine",
      light: "Light",
      ingredients: "Ingredients",
      preparation: "Preparation",
      tryNext: "Try next",
      ecosystemText: "Explore more at",
    },

    /* ──────────────────────────────────────
       Ordering Wine Page
       ────────────────────────────────────── */
    ordering: {
      title: "Ordering Wine",
      headline: "Answer these three questions and get the description you need.",
      lede: "You do not need to know the list. You need to know your style, and how to say it. The service team does the rest.",

      /* The three questions. {n} is replaced with the question number. */
      questionCount: "Question {n} of 3",
      qColor: "Red or white tonight?",
      qFeel: "How should it feel?",
      qLead: "What should lead?",
      white: "White",
      whiteDesc: "Crisp to creamy, served chilled.",
      red: "Red",
      redDesc: "Silky to bold.",
      light: "Light and fresh",
      lightDescWhite: "Bright and easy, little or no oak.",
      lightDescRed: "Lighter in the glass, soft and silky.",
      full: "Rich and full",
      fullDescWhite: "Rounder and heavier, with some oak.",
      fullDescRed: "Darker, heavier, more powerful.",
      sweet: "A touch sweet",
      sweetDesc: "Less dry, with lots of fruit.",
      fruit: "Fruit",
      fruitDesc: "Ripe and generous. The New World style: California, Australia, Argentina.",
      earth: "Earth",
      earthDesc: "Drier and more savory. The Old World style: France, Italy, Spain.",
      leadNotNeeded: "Not needed for off-dry whites.",
      back: "Back one question",
      seeAll: "Already know your style? See all nine",
      reset: "Start over",

      /* Shown in place of the order card before a style is chosen:
         how the page works, then an example of the result. */
      howLabel: "How this works",
      howStep1: "Answer three quick questions about what you like to drink.",
      howStep2: "Your answers become one sentence that describes your wine style.",
      howStep3: "Say that sentence to your sommelier or server, and they find the bottle.",
      exampleLabel: "An example of what you get",
      exampleLine: "I like lighter reds that are dry and earthy. Something like a Red Burgundy.",
      howHint: "Already know your style? Pick it from the nine styles below.",

      /* The order card. {n} is replaced with the number of wines. */
      yourStyle: "Your style",
      dialWeight: "Weight",
      dialLight: "Light",
      dialFull: "Full",
      dialCharacter: "Character",
      dialFruit: "Fruit",
      dialEarth: "Earth",
      dialDryness: "Dryness",
      dialDry: "Dry",
      dialSweet: "Sweet",
      sayThis: "Say this",
      showServer: "Show my server",
      seeWines: "See {n} wines in this style",
      seeWinesOne: "See 1 wine in this style",
      copyLine: "Copy my line",
      copied: "Copied",
      safeOrders: "Safe orders in this style",
      aboutStyle: "More about this style",
      stretch: "Want to stretch?",
      seeAllStyles: "See all nine styles",

      /* At the table */
      tableLabel: "At the table",
      step1Title: "Say your line.",
      step1Body: "Style first, then one wine you have liked.",
      step2Title: "Point to a price.",
      step2Body: "Touch a number on the list that works for you. No one has to say it out loud.",
      step3Title: "Ask what they are excited about.",
      step3Body: "In your style, at your price. Then let them work.",

      /* The nine styles */
      mapTitle: "The nine styles",
      mapSubtitle: "Most reds and whites on any list fit one of these.",
      mapWhites: "Whites",
      mapReds: "Reds",
      mapFruit: "Fruit leads (New World)",
      mapEarth: "Earth leads (Old World)",
      mapLight: "Light",
      mapFull: "Full",
      mapOffDry: "Off-dry",
      mapRestart: "Not sure? Answer three questions",

      /* Show my server (full-screen view) */
      serverLooking: "I am looking for",
      serverLike: "Something like",
      serverHint: "Turn your phone toward your sommelier or server.",
      close: "Close",

      ecosystemText: "Learn the fundamentals behind these styles on",
    },

    /* ──────────────────────────────────────
       Vintages Page
       ────────────────────────────────────── */
    vintages: {
      title: "Vintages",
      subtitle: "Notable vintages from the world's most celebrated wine regions.",
      ecosystemText: "Visit",
      ecosystemTextEnd: "for more knowledge on topics like this.",
    },

    /* ──────────────────────────────────────
       Education Page
       ────────────────────────────────────── */
    education: {
      title: "Wine Education",
      subtitle: "Level up your knowledge of grapes, regions, and tasting.",
      all: "All",
      whiteGrapes: "White Grapes",
      redGrapes: "Red Grapes",
      wineRegions: "Wine Regions",
      tastingTerms: "Tasting Terms",
      ecosystemText: "Learn more in-depth on",
    },

    /* ──────────────────────────────────────
       About Page
       ────────────────────────────────────── */
    about: {
      title: "About Somm.Tips",
      subtitle: "Demystifying wine, one recommendation at a time.",
      aboutAppTitle: "About the App",
      aboutAppP1: "Somm Tips transforms the often intimidating world of wine into an accessible, enjoyable experience. Whether you're ordering at a restaurant, shopping for a dinner party, or simply curious about wine, our app provides clear, practical guidance without the pretension.",
      aboutAppP2: "Using simple filters and straightforward language, we help you discover wines that match your taste preferences, learn classic food pairings, and understand what makes certain vintages special — all in the palm of your hand.",
      philosophyTitle: "Our Philosophy",
      philosophyP1: "Wine should be a pleasure, not a puzzle. We believe everyone deserves to feel confident when choosing wine, whether you're a complete beginner or an enthusiastic amateur. Our approach strips away unnecessary jargon while preserving the knowledge that actually matters for your enjoyment.",
      ecosystemTitle: "The Ecosystem",
      ecosystemP1: "Somm.Tips is part of a larger learning ecosystem dedicated to beverage and hospitality education. Whether you're just getting started or looking to deepen your expertise, our partner sites offer comprehensive resources to continue your journey.",
      sommSiteDesc: "Wine education, articles, and courses",
      beverageFyiDesc: "Deep dives into the world of drinks",
      backbarFyiDesc: "Spirits and cocktails",
      createdByTitle: "Created By",
      createdByP1: "Derek Engles brings years of wine expertise and a passion for making wine approachable to everyone. His experience spans from restaurant service to wine education, always with a focus on practical, real-world application.",
      createdByLink: "Learn more at derekengles.com →",
      meta: "Somm.Tips is a product of",
    },
  },

  /* ================================================================
     SPANISH
     ================================================================ */
  es: {
    /* ──────────────────────────────────────
       Header
       ────────────────────────────────────── */
    header: {
      explore: "Explorar",
      sommSiteDesc: "Educación y cursos de vino",
      beverageFyiDesc: "Referencia enciclopédica",
      hospitalityFyiDesc: "Revista en línea",
      backbarFyiDesc: "Destilados y cócteles",
      home: "Inicio",
      about: "Acerca de",
      contentPolicy: "Política de Contenido",
      privacy: "Privacidad",
      terms: "Términos",
      cookies: "Cookies",
      contact: "Contacto",

      /* Tarjeta de Somm.Site (chevron) y menú del sitio. */
      promoButton: "Explorar Somm.Site",
      promoEyebrow: "Explora la cultura del vino",
      promoBody: "Educación, cursos y guías de estudio sobre vino, de un Advanced Sommelier.",
      promoCta: "Visitar Somm.Site",
      promoParent: "Parte de Informative Media",
      newTab: "se abre en una pestaña nueva",
      menuButton: "Menú",
    },

    /* ──────────────────────────────────────
       Bottom Nav (mobile)
       ────────────────────────────────────── */
    bottomNav: {
      home: "Inicio",
      wine: "Vino",
      cocktails: "Cócteles",
      learn: "Aprender",
    },

    /* ──────────────────────────────────────
       Desktop Footer
       ────────────────────────────────────── */
    footer: {
      about: "Acerca de",
      contentPolicy: "Política de Contenido",
      privacy: "Privacidad",
      terms: "Términos",
      cookies: "Cookies",
      contact: "Contacto",
    },

    /* ──────────────────────────────────────
       Homepage
       ────────────────────────────────────── */
    home: {
      tagline: "¿Qué te apetece hoy?",
      primaryTitle: "Recomendaciones de Vino",
      primaryDesc: "Encuentra el vino perfecto para ti aquí mismo.",
      classicPairings: "Maridajes Clásicos",
      classicPairingsDesc: "Combinaciones atemporales de comida y vino",
      orderingWine: "Pedir Vino",
      orderingWineDesc: "Pide asistencia al sommelier",
      vintages: "Añadas",
      vintagesDesc: "Años notables por región",
      reference: "Referencia",
      referenceDesc: "Uvas, regiones y términos clave",
      cocktails: "Cócteles",
      cocktailsDesc: "Libaciones clásicas y divertidas",

      /* Tonight's picks strip (desktop homepage). */
      picksLabel: "Para esta noche",
      picksPairing: "Maridaje clásico",
      picksCocktail: "Cóctel",
    },

    /* ──────────────────────────────────────
       Wine Recommendations Page
       ────────────────────────────────────── */
    wineRecs: {
      title: "Recomendaciones de Vino",
      subtitle: "Usa los filtros a continuación para encontrar tu próxima gran botella.",
      white: "Blanco",
      red: "Tinto",
      lighterBody: "Cuerpo Ligero",
      fullerBody: "Cuerpo Amplio",
      lessDry: "Menos Seco",
      moreDry: "Más Seco",
      newWorld: "Nuevo Mundo",
      oldWorld: "Viejo Mundo",
      groupColor: "Color",
      groupBody: "Cuerpo",
      groupDryness: "Sequedad",
      groupOrigin: "Origen",
      countOf: "de",
      reset: "Restablecer",
      noResults: "Ningún vino coincide con tus filtros actuales. Intenta ajustar tus selecciones.",
      ecosystemText: "Aprende los fundamentos detrás de estos estilos en",
    },

    /* ──────────────────────────────────────
       Classic Pairings Page
       ────────────────────────────────────── */
    pairings: {
      /* Intro */
      title: "Maridajes Clásicos",
      subtitle: "Cinco reglas explican casi todos los grandes maridajes. Aprende la regla y podrás maridar cualquier plato.",
      headline: "Aprende la regla y podrás maridar cualquier plato.",
      lede: "Cinco reglas explican casi todos los grandes maridajes. Cada una viene con los clásicos que la demuestran.",

      /* Search */
      searchLabel: "Busca un plato",
      searchPlaceholder: "Busca un plato, como Pad Thai",
      searchClear: "Borrar la búsqueda",
      searchFound: "¿No está en la lista? Borra la búsqueda y empieza por lo que hay en el plato.",
      searchNone: "Todavía no hay un clásico con ese nombre. Borra la búsqueda y empieza por lo que hay en el plato.",
      matchCount: "{n} de {total} clásicos coinciden",
      matchCountOne: "1 de {total} clásicos coincide",

      /* The five rule buttons */
      plateLabelPhone: "O empieza por lo que hay en el plato",
      plateLabelDesktop: "¿Qué hay en el plato?",
      ruleIs: "La regla:",
      classicsCount: "{n} clásicos",
      browseAll: "Ver los {n} clásicos",

      /* One rule */
      backToRules: "Las cinco reglas",
      theRule: "La regla",
      whyItWorks: "Por qué funciona",
      soAskFor: "Entonces pide",
      proofLabel: "Los {n} clásicos que la demuestran",

      /* One dish */
      pourThis: "Sirve esto",
      aboutDish: "Sobre este plato",
      howToOrder: "Cómo pedirlo",
      opensStyle: "Abre {style} en Pedir Vino",
      sameRule: "Misma regla, otros platos",

      /* Every dish */
      allTitle: "Los {n} clásicos",

      /* Shown on desktop in place of a dish until one is picked. */
      howLabel: "Cómo funciona",
      howStep1: "Elige lo que hay en tu plato, o busca un plato.",
      howStep2: "Lee la regla. Es una sola frase, y sirve más allá de esta lista.",
      howStep3: "Abre un clásico para ver qué servir y por qué funciona.",

      /* The five rules. Keys stay in English (see the English block). */
      rules: {
        heat: {
          plate: "Picante o intenso",
          name: "Doma el picante",
          statement: "El picante pide fruta madura, poco roble y, muchas veces, un toque de dulzor.",
          why: "El alcohol y el roble hacen que el picante se sienta más fuerte. La fruta y un poco de dulzor lo calman.",
          ask: "Un Riesling o un Chenin Blanc semiseco. Si prefieres tinto, un Zinfandel o un Grenache con poco roble.",
        },
        cut: {
          plate: "Sustancioso, pesado o frito",
          name: "Corta la grasa",
          statement: "La grasa y la crema piden acidez. Un vino fresco limpia el paladar después de cada bocado.",
          why: "La acidez hace por un plato pesado lo mismo que unas gotas de limón: mantiene cada bocado tan sabroso como el primero.",
          ask: "Un blanco fresco como Sauvignon Blanc, Muscadet o Borgoña blanco. Si prefieres tinto, algo ligero y de buena acidez, como un Chinon.",
        },
        weight: {
          plate: "Grande e intenso, o ligero y delicado",
          name: "Iguala el peso",
          statement: "Lo pesado con lo pesado, lo ligero con lo ligero. Ninguno debe opacar al otro.",
          why: "Un plato delicado desaparece bajo un vino grande, y un plato intenso hace que un vino ligero sepa a agua.",
          ask: "Para un plato intenso, un tinto de cuerpo amplio como Zinfandel o Sangiovese. Para un plato delicado, un blanco ligero y sin roble.",
        },
        echo: {
          plate: "Terroso, sabroso o mantecoso",
          name: "Repite el sabor",
          statement: "Encuentra el sabor principal del plato y sirve un vino que también lo tenga.",
          why: "Cuando el vino y el plato comparten un sabor o una textura, cada uno hace que el otro sepa más a sí mismo.",
          ask: "Para un plato terroso, un Borgoña tinto u otro tinto del Viejo Mundo. Para un plato cremoso, un Chardonnay más redondo.",
        },
        local: {
          plate: "Un clásico regional",
          name: "Bebe lo local",
          statement: "Lo que crece junto, va junto. Empieza por el vino del lugar donde nació el plato.",
          why: "La comida y el vino de una región crecieron en la misma mesa, así que generaciones de cocineros y viticultores ya hicieron el maridaje por ti.",
          ask: "Pregunta qué tienen de la región de origen del plato. ¿No hay vino local en la carta? Elige uno de una región vecina.",
        },
      },

      ecosystemText: "Visita",
      ecosystemTextEnd: "para más conocimiento sobre temas como este.",
    },

    /* ──────────────────────────────────────
       Cocktails Page
       ────────────────────────────────────── */
    cocktails: {
      title: "Cócteles",
      subtitle: "Libaciones clásicas y divertidas, organizadas por destilado base.",
      all: "Todos",
      vodka: "Vodka",
      gin: "Ginebra",
      rum: "Ron",
      agave: "Agave",
      whiskey: "Whiskey",
      brandy: "Brandy",
      liqueur: "Licores",
      wine: "Vino",
      light: "Ligeros",
      ingredients: "Ingredientes",
      preparation: "Preparación",
      tryNext: "Qué probar después",
      ecosystemText: "Explora más en",
    },

    /* ──────────────────────────────────────
       Ordering Wine Page
       ────────────────────────────────────── */
    ordering: {
      title: "Pedir Vino",
      headline: "Responde estas tres preguntas y obtén la descripción que necesitas.",
      lede: "No necesitas conocer la carta. Necesitas conocer tu estilo y saber cómo decirlo. El equipo de servicio hace el resto.",

      /* The three questions. {n} is replaced with the question number. */
      questionCount: "Pregunta {n} de 3",
      qColor: "¿Tinto o blanco esta noche?",
      qFeel: "¿Cómo quieres que se sienta?",
      qLead: "¿Qué quieres que destaque?",
      white: "Blanco",
      whiteDesc: "De fresco a cremoso, servido frío.",
      red: "Tinto",
      redDesc: "De sedoso a potente.",
      light: "Ligero y fresco",
      lightDescWhite: "Vivo y fácil de beber, con poco o nada de roble.",
      lightDescRed: "Más claro en la copa, suave y sedoso.",
      full: "Amplio y rico",
      fullDescWhite: "Más redondo y pesado, con algo de roble.",
      fullDescRed: "Más oscuro, más pesado, más potente.",
      sweet: "Un toque dulce",
      sweetDesc: "Menos seco, con mucha fruta.",
      fruit: "Fruta",
      fruitDesc: "Madura y generosa. El estilo del Nuevo Mundo: California, Australia, Argentina.",
      earth: "Tierra",
      earthDesc: "Más seco y más terroso. El estilo del Viejo Mundo: Francia, Italia, España.",
      leadNotNeeded: "No hace falta para los blancos semisecos.",
      back: "Volver a la pregunta anterior",
      seeAll: "¿Ya conoces tu estilo? Mira los nueve",
      reset: "Empezar de nuevo",

      /* Shown in place of the order card before a style is chosen:
         how the page works, then an example of the result. */
      howLabel: "Cómo funciona",
      howStep1: "Responde tres preguntas rápidas sobre lo que te gusta beber.",
      howStep2: "Tus respuestas se convierten en una frase que describe tu estilo de vino.",
      howStep3: "Dile esa frase a tu sommelier o mesero y ellos encuentran la botella.",
      exampleLabel: "Un ejemplo de lo que obtienes",
      exampleLine: "Me gustan los tintos ligeros, secos y terrosos. Algo como un Borgoña tinto.",
      howHint: "¿Ya conoces tu estilo? Elígelo entre los nueve estilos de abajo.",

      /* The order card. {n} is replaced with the number of wines. */
      yourStyle: "Tu estilo",
      dialWeight: "Cuerpo",
      dialLight: "Ligero",
      dialFull: "Amplio",
      dialCharacter: "Carácter",
      dialFruit: "Fruta",
      dialEarth: "Tierra",
      dialDryness: "Sequedad",
      dialDry: "Seco",
      dialSweet: "Dulce",
      sayThis: "Di esto",
      showServer: "Mostrar a mi mesero",
      seeWines: "Ver {n} vinos de este estilo",
      seeWinesOne: "Ver 1 vino de este estilo",
      copyLine: "Copiar mi frase",
      copied: "Copiada",
      safeOrders: "Opciones seguras de este estilo",
      aboutStyle: "Más sobre este estilo",
      stretch: "¿Quieres probar algo distinto?",
      seeAllStyles: "Ver los nueve estilos",

      /* At the table */
      tableLabel: "En la mesa",
      step1Title: "Di tu frase.",
      step1Body: "Primero el estilo, luego un vino que te haya gustado.",
      step2Title: "Señala un precio.",
      step2Body: "Toca en la carta un número que te funcione. Nadie tiene que decirlo en voz alta.",
      step3Title: "Pregunta qué les entusiasma.",
      step3Body: "En tu estilo y a tu precio. Luego déjalos trabajar.",

      /* The nine styles */
      mapTitle: "Los nueve estilos",
      mapSubtitle: "La mayoría de los tintos y blancos de cualquier carta encaja en uno de estos.",
      mapWhites: "Blancos",
      mapReds: "Tintos",
      mapFruit: "Manda la fruta (Nuevo Mundo)",
      mapEarth: "Manda la tierra (Viejo Mundo)",
      mapLight: "Ligero",
      mapFull: "Amplio",
      mapOffDry: "Semiseco",
      mapRestart: "¿No estás seguro? Responde tres preguntas",

      /* Show my server (full-screen view) */
      serverLooking: "Estoy buscando",
      serverLike: "Algo como",
      serverHint: "Gira tu teléfono hacia tu sommelier o mesero.",
      close: "Cerrar",

      ecosystemText: "Aprende los fundamentos detrás de estos estilos en",
    },

    /* ──────────────────────────────────────
       Vintages Page
       ────────────────────────────────────── */
    vintages: {
      title: "Añadas",
      subtitle: "Añadas notables de las regiones vinícolas más célebres del mundo.",
      ecosystemText: "Visita",
      ecosystemTextEnd: "para más conocimiento sobre temas como este.",
    },

    /* ──────────────────────────────────────
       Education Page
       ────────────────────────────────────── */
    education: {
      title: "Educación del Vino",
      subtitle: "Eleva tu conocimiento sobre uvas, regiones y degustación.",
      all: "Todos",
      whiteGrapes: "Uvas Blancas",
      redGrapes: "Uvas Tintas",
      wineRegions: "Regiones Vinícolas",
      tastingTerms: "Términos de Cata",
      ecosystemText: "Aprende más a fondo en",
    },

    /* ──────────────────────────────────────
       About Page
       ────────────────────────────────────── */
    about: {
      title: "Acerca de Somm.Tips",
      subtitle: "Desmitificando el vino, una recomendación a la vez.",
      aboutAppTitle: "Acerca de la App",
      aboutAppP1: "Somm Tips transforma el mundo a menudo intimidante del vino en una experiencia accesible y agradable. Ya sea que estés pidiendo en un restaurante, comprando para una cena, o simplemente tengas curiosidad sobre el vino, nuestra app proporciona orientación clara y práctica sin pretensión.",
      aboutAppP2: "Usando filtros simples y un lenguaje directo, te ayudamos a descubrir vinos que coincidan con tus preferencias de sabor, aprender maridajes clásicos y entender qué hace especiales a ciertas añadas — todo en la palma de tu mano.",
      philosophyTitle: "Nuestra Filosofía",
      philosophyP1: "El vino debería ser un placer, no un rompecabezas. Creemos que todos merecen sentirse seguros al elegir vino, ya seas un principiante o un aficionado entusiasta. Nuestro enfoque elimina la jerga innecesaria mientras preserva el conocimiento que realmente importa para tu disfrute.",
      ecosystemTitle: "El Ecosistema",
      ecosystemP1: "Somm.Tips es parte de un ecosistema de aprendizaje más amplio dedicado a la educación en bebidas y hospitalidad. Ya sea que estés comenzando o buscando profundizar tu experiencia, nuestros sitios asociados ofrecen recursos completos para continuar tu camino.",
      sommSiteDesc: "Educación, artículos y cursos de vino",
      beverageFyiDesc: "Inmersiones profundas en el mundo de las bebidas",
      backbarFyiDesc: "Destilados y cócteles",
      createdByTitle: "Creado Por",
      createdByP1: "Derek Engles aporta años de experiencia en vino y una pasión por hacer el vino accesible para todos. Su experiencia abarca desde el servicio en restaurantes hasta la educación del vino, siempre con un enfoque en la aplicación práctica y real.",
      createdByLink: "Conoce más en derekengles.com →",
      meta: "Somm.Tips es un producto de",
    },
  },
};
