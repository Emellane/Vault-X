/**
 * Dictionnaire français de 512 mots uniques (9 bits d'entropie par mot),
 * sans accents ni caractères spéciaux pour une saisie rapide sur tout clavier.
 */
export const FRENCH_WORDS: string[] = [
  // Nature & Paysages
  "arbre", "soleil", "fleur", "lumiere", "etoile", "planete", "riviere", "ocean",
  "montagne", "foret", "nuage", "horizon", "vent", "pluie", "neige", "sable",
  "vague", "source", "desert", "cascade", "colline", "vallee", "falaise", "prairie",
  "clairiere", "glacier", "volcan", "cratere", "canyon", "marais", "estuaire", "fjord",
  "lagune", "atoll", "archipel", "oasis", "savane", "toundra", "steppe", "jungle",
  "rocher", "galet", "silex", "granit", "marbre", "argile", "terre", "humus",
  "mousse", "fougere", "lichen", "roseau", "bambou", "cactus", "palmier", "cedre",
  "chene", "erable", "saule", "bouleau", "sapin", "cypre", "olivier", "laurier",

  // Temps, Ciel & Espace
  "aurore", "zenith", "crepuscule", "nebuleuse", "comete", "galaxie", "cosmos", "orbite",
  "eclipse", "meteore", "saturne", "mercure", "jupiter", "pulsar", "quasar", "astrolabe",
  "matin", "soiree", "minuit", "midi", "saison", "printemps", "automne", "hiver",
  "solstice", "equinoxe", "brume", "brouillard", "orage", "tonnerre", "eclair", "foudre",
  "arcenciel", "givre", "rosee", "grele", "cyclone", "typhon", "alize", "mistral",
  "tramontane", "zephyr", "rafale", "bourrasque", "accalmie", "climat", "nuance", "rayon",
  "lueur", "eclat", "flamme", "braise", "etincelle", "cendre", "fumee", "vapeur",
  "chrono", "siecle", "instant", "moment", "epoque", "futur", "present", "memoire",

  // Animaux
  "oiseau", "papillon", "chat", "chien", "lion", "dauphin", "aigle", "cygne",
  "loup", "cerf", "renard", "hibou", "faucon", "colibri", "hirondelle", "albatros",
  "pelican", "flamant", "perroquet", "toucan", "corbeau", "merle", "rougegorge", "pivert",
  "baleine", "orque", "requin", "tortue", "pieuvre", "meduse", "corail", "hippocampe",
  "saumon", "truite", "espadon", "loutre", "castor", "phoque", "morse", "manchot",
  "tigre", "panthere", "guepard", "jaguar", "lynx", "puma", "ours", "panda",
  "koala", "kangourou", "girafe", "zebre", "gazelle", "bison", "chamois", "bouquetin",
  "ecureuil", "herisson", "blaireau", "belette", "furet", "lapin", "lievre", "cheval",

  // Arts, Musique & Culture
  "musique", "accord", "poeme", "livre", "lettre", "dessin", "couleur", "reflet",
  "miroir", "ombre", "melodie", "rythme", "tempo", "cadence", "sonate", "symphonie",
  "prelude", "nocturne", "ballade", "refrain", "couplet", "strophe", "verset", "roman",
  "fable", "conte", "legende", "mythe", "chronique", "journal", "carnet", "parchemin",
  "encre", "plume", "pinceau", "palette", "toile", "fresque", "gravure", "estampe",
  "sculpture", "statue", "mosaique", "vitrail", "theatre", "opera", "ballet", "cinema",
  "guitare", "piano", "violon", "harpe", "flute", "clarinette", "trompette", "tambour",
  "cymbale", "orgue", "luth", "clavecin", "accordeon", "saxophone", "basson", "alto",

  // Architecture, Objets & Lieux
  "chateau", "maison", "jardin", "fenetre", "porte", "clef", "tresor", "bijou",
  "donjon", "tourelle", "rempart", "citadelle", "bastion", "palais", "manoir", "chalet",
  "cabane", "refuge", "pavillon", "veranda", "terrasse", "balcon", "pergola", "kiosque",
  "pont", "viaduc", "arche", "colonne", "pilier", "coupole", "voute", "clocher",
  "phare", "port", "quai", "jetee", "digue", "ecluse", "canal", "bassin",
  "fontaine", "puits", "citerne", "moulin", "forge", "atelier", "hangar", "grenier",
  "boussole", "compas", "sextant", "lunette", "prisme", "lentille", "sablier", "horloge",
  "lanterne", "bougie", "torche", "lampe", "flambeau", "balise", "signal", "drapeau",

  // Navigation & Voyage
  "bateau", "voile", "ancre", "gouvernail", "tribord", "babord", "hublot", "ponton",
  "caravelle", "fregate", "galion", "goellette", "catamaran", "kayak", "pirogue", "radeau",
  "chemin", "sentier", "piste", "route", "avenue", "boulevard", "ruelle", "passage",
  "voyage", "periple", "odyssee", "escale", "etape", "detour", "traversee", "croisiere",
  "bivouac", "campement", "hamac", "bagage", "valise", "sacoche", "besace", "gourde",
  "carte", "atlas", "itineraire", "repere", "borne", "jalon", "sommet", "versant",
  "train", "wagon", "locomotive", "tramway", "velo", "tandem", "planeur", "dirigeable",
  "fusee", "navette", "capsule", "sonde", "station", "module", "propulseur", "cockpit",

  // Saveurs & Alimentation
  "pomme", "cerise", "chocolat", "cafe", "miel", "pain", "gateau", "sucre",
  "poire", "peche", "abricot", "prune", "figue", "datte", "mangue", "papaye",
  "ananas", "banane", "orange", "citron", "pamplemousse", "mandarine", "kiwi", "grenade",
  "fraise", "framboise", "myrtille", "mure", "groseille", "cassis", "melon", "pasteque",
  "noisette", "amande", "noix", "pistache", "cajou", "chataigne", "marron", "olive",
  "vanille", "cannelle", "safran", "cardamome", "gingembre", "muscade", "basilic", "thym",
  "romarin", "menthe", "verveine", "lavande", "camomille", "tilleul", "sauge", "coriandre",
  "brioche", "croissant", "tarte", "sorbet", "praline", "caramel", "nougat", "biscuit",

  // Matieres, Couleurs & Gemmes
  "bleu", "vert", "rouge", "jaune", "blanc", "noir", "violet", "rose",
  "gris", "indigo", "cyan", "azur", "cobalt", "turquoise", "emeraude", "jade",
  "rubis", "saphir", "topaze", "amethyste", "opale", "grenat", "beryl", "onyx",
  "perle", "cristal", "diamant", "quartz", "ambre", "nacre", "ivoire", "ebene",
  "argent", "cuivre", "bronze", "laiton", "acier", "titane", "platine", "chrome",
  "velours", "satin", "soie", "lin", "coton", "laine", "cachemire", "feutre",
  "tissu", "trame", "fibre", "fil", "ruban", "dentelle", "broderie", "tapisserie",
  "verre", "email", "porcelaine", "faience", "ceramique", "brique", "tuile", "ardoise",

  // Valeurs, Qualites & Concepts
  "bonheur", "sourire", "espoir", "reve", "amour", "paix", "harmonie", "douceur",
  "chaleur", "silence", "vitesse", "force", "courage", "sagesse", "esprit", "pensee",
  "secret", "magie", "mystere", "enigme", "destin", "chance", "hasard", "fortune",
  "liberte", "equilibre", "serenite", "clarte", "verite", "justice", "honneur", "merite",
  "talent", "genie", "audace", "elan", "fierte", "grace", "charme", "prestige",
  "solide", "rapide", "calme", "libre", "grand", "beau", "doux", "fort",
  "clair", "vif", "agile", "habile", "subtil", "loyal", "franc", "noble",
  "vigne", "feuille", "racine", "graine", "bourgeon", "petale", "pollen", "nectar",
];

// Déduplication par sécurité (garantit l'unicité stricte du dictionnaire)
export const UNIQUE_FRENCH_WORDS: string[] = Array.from(new Set(FRENCH_WORDS));
