/**
 * Seed data for the Barrile family tree.
 * Living people are stored with names and relationships only in public views;
 * dates and notes below are kept for deceased ancestors and stripped by the API when living=true.
 */
function p(id, name, opts = {}) {
  return {
    id,
    name,
    living: Boolean(opts.living),
    birth: opts.birth || "",
    death: opts.death || "",
    birthPlace: opts.birthPlace || "",
    deathPlace: opts.deathPlace || "",
    notes: opts.notes || "",
    branch: opts.branch || "barrile",
    generation: opts.generation ?? 0,
    order: opts.order ?? 0,
    rel: opts.rel || "",
    likely: Boolean(opts.likely),
    aliases: opts.aliases || [],
  };
}

const people = [
  // --- 6x-great-grandparents ---
  p("pasquale-vitale", "Pasquale Vitale", { generation: -8, order: 10, branch: "ancestors", rel: "Tim's 6x-great-grandfather", notes: "Father of Rocco Vitale. Named in Rocco's 1789 and 1794 Pietraperzia marriages." }),
  p("giulia-virruso", "Giulia Virruso", { generation: -8, order: 11, branch: "ancestors", rel: "Tim's 6x-great-grandmother", notes: "Mother of Rocco Vitale. The 1794 marriage can be read as Vivuyo(?); the 1789 marriage supports Virruso. Spelling still worth a second look." }),
  p("giuseppe-corvo", "Giuseppe Corvo", { generation: -8, order: 12, branch: "ancestors", rel: "Tim's 6x-great-grandfather", notes: "Father of Cecilia Corvo. Named in her 1794 marriage to Rocco Vitale." }),
  p("emma-corvo", "Emma", { generation: -8, order: 13, branch: "ancestors", rel: "Tim's 6x-great-grandmother", likely: true, notes: "Mother of Cecilia Corvo. The 1794 record reads Emma(?); the reading is uncertain." }),
  p("filippo-bonaffino", "Filippo Bonaffino", { generation: -8, order: 20, branch: "ancestors", rel: "Tim's 6x-great-grandfather", notes: "Father of Nunzio Bonaffini. Named as already deceased in the 10 Jan 1808 banns." }),
  p("giovanna-palazzino", "Giovanna Palazzino", { generation: -8, order: 21, branch: "ancestors", rel: "Tim's 6x-great-grandmother", likely: true, notes: "Mother of Nunzio Bonaffini. Surname read as Palazzino(?). Named as already deceased in the 1808 banns." }),
  p("santo-la-rocca", "Santo La Rocca", { generation: -8, order: 22, branch: "ancestors", rel: "Tim's 6x-great-grandfather", notes: "Father of Rosa La Rocca. Named in the 1808 Bonaffini–La Rocca banns." }),
  p("caterina-buga", "Caterina Buga", { generation: -8, order: 23, branch: "ancestors", rel: "Tim's 6x-great-grandmother", likely: true, notes: "Mother of Rosa La Rocca. Surname read as Buga(?). Named as already deceased in the 1808 banns." }),
  p("biagio-salvaggio-6", "Biagio Salvaggio", { generation: -8, order: 30, branch: "salvaggio", rel: "Tim's 6x-great-grandfather", notes: "Father of Antonino Salvaggio. Named in Antonino's marriage of 3 Aug 1810, Pietraperzia." }),
  p("giovanna-di-calogero", "Giovanna di Calogero", { generation: -8, order: 31, branch: "salvaggio", rel: "Tim's 6x-great-grandmother", notes: "Mother of Antonino Salvaggio. Named in the 3 Aug 1810 marriage." }),
  p("pietro-marotta", "Pietro Marotta", { generation: -8, order: 32, branch: "salvaggio", rel: "Tim's 6x-great-grandfather", notes: "Father of Lucia Marotta. Named as already deceased in the 3 Aug 1810 marriage." }),
  p("palma-guarneccia", "Palma Guarneccia", { generation: -8, order: 33, branch: "salvaggio", rel: "Tim's 6x-great-grandmother", likely: true, notes: "Mother of Lucia Marotta. Surname read as Guarneccia(?)." }),
  p("felice-costa", "Felice Costa", { generation: -8, order: 40, branch: "salvaggio", rel: "Tim's 6x-great-grandfather", notes: "Father of Gaetano Costa. Named in Gaetano's marriage of Oct 1812, Pietraperzia." }),
  p("anna-vasapolli", "Anna Vasapolli", { generation: -8, order: 41, branch: "salvaggio", rel: "Tim's 6x-great-grandmother", notes: "Mother of Gaetano Costa. Named in the Oct 1812 marriage." }),
  p("giuseppe-romano", "Giuseppe Romano", { generation: -8, order: 42, branch: "salvaggio", rel: "Tim's 6x-great-grandfather", notes: "Father of Calogera Romano. Named in her Oct 1812 marriage to Gaetano Costa." }),
  p("maria-marotta", "Maria Marotta", { generation: -8, order: 43, branch: "salvaggio", rel: "Tim's 6x-great-grandmother", notes: "Mother of Calogera Romano. Named in the Oct 1812 marriage." }),
  p("michele-virruso", "Michele Virruso", { generation: -8, order: 50, branch: "salvaggio", rel: "Tim's 6x-great-grandfather", notes: "Father of Pasquale Virruso. Named as already deceased in Pasquale's marriage of 4 Jun 1831." }),
  p("vittoria-di-blasi", "Vittoria Di Blasi", { generation: -8, order: 51, branch: "salvaggio", rel: "Tim's 6x-great-grandmother", notes: "Mother of Pasquale Virruso. Named in the 4 Jun 1831 marriage." }),
  p("rocco-russo", "Rocco Russo", { generation: -8, order: 52, branch: "salvaggio", rel: "Tim's 6x-great-grandfather", notes: "Father of Stefana Russo. Named as already deceased in her 4 Jun 1831 marriage." }),
  p("anna-maria-castronovo", "Anna Maria Castronovo", { generation: -8, order: 53, branch: "salvaggio", rel: "Tim's 6x-great-grandmother", notes: "Mother of Stefana Russo. Named in the 4 Jun 1831 marriage." }),
  p("pietro-barrile", "Pietro Barrile", { generation: -8, order: 1, branch: "ancestors", rel: "Tim's 6x-great-grandfather", notes: "Father of Giuseppe, Raffaele, and Giacomo Barrile. Named as already deceased in Raffaele's marriage of 1 Dec 1787, so he died before that date. The Barrile–Bartolo marriage itself has not been found; the index starts about 1810." }),
  p("angela-bartolo", "Angela Bartolo", { generation: -8, order: 2, branch: "ancestors", rel: "Tim's 6x-great-grandmother", notes: "Mother of Giuseppe, Raffaele, and Giacomo Barrile." }),
  p("antonio-lavore", "Antonio Lavore", { generation: -8, order: 3, branch: "ancestors", rel: "Tim's 6x-great-grandfather", notes: "Father of Lucia Lavore. Named as already deceased in her 1811 marriage." }),
  p("domiana-pergola", "Domiana Pergola", { generation: -8, order: 4, branch: "ancestors", rel: "Tim's 6x-great-grandmother", notes: "Mother of Lucia Lavore." }),

  // --- 5x-great-grandparents ---
  p("rocco-vitale", "Rocco Vitale", { generation: -7, order: 10, branch: "ancestors", rel: "Tim's 5x-great-grandfather", notes: "Married Ninfa Mazzangara on 6 Jun 1789, then Cecilia Corvo on 29 Apr 1794 (month likely), Pietraperzia. Son of Pasquale Vitale and Giulia Virruso. Father of Giuseppe Vitale." }),
  p("ninfa-mazzangara", "Ninfa Mazzangara", { generation: -7, order: 9, branch: "ancestors", rel: "First wife of Rocco Vitale", likely: true, notes: "Daughter of Master Rocco Mazzangara and Rosaria Ragusa. Married Rocco Vitale on 6 Jun 1789. The 1794 record likely names Rocco as her widower." }),
  p("cecilia-corvo", "Cecilia Corvo", { generation: -7, order: 11, branch: "ancestors", rel: "Tim's 5x-great-grandmother", notes: "Daughter of Giuseppe Corvo and Emma(?). Married Rocco Vitale on 29 Apr 1794. The record likely names her as the widow of Ludovico Micciché. Named as already deceased in her son Giuseppe's 1833 marriage." }),
  p("ludovico-micciche", "Ludovico Micciché", { generation: -7, order: 12, branch: "ancestors", rel: "Likely first husband of Cecilia Corvo", likely: true, notes: "Named in the 1794 marriage as Cecilia Corvo's likely late husband." }),
  p("nunzio-bonaffini", "Nunzio Bonaffini", { generation: -7, order: 13, branch: "ancestors", rel: "Tim's 5x-great-grandfather", notes: "Written Bonaffino in the 1808 banns. Married Rosa La Rocca in January 1808, Pietraperzia. A closer reading of the 1833 Vitale entry gives his name as Nunzio, not Biagio. Named as already deceased in his daughter Grazia's 1833 marriage." }),
  p("rosa-la-rocca", "Rosa La Rocca", { generation: -7, order: 14, branch: "ancestors", rel: "Tim's 5x-great-grandmother", notes: "Daughter of Santo La Rocca and the late Caterina Buga(?). Married Nunzio Bonaffini in January 1808." }),
  p("antonino-salvaggio-5", "Antonino Salvaggio", { generation: -7, order: 30, branch: "salvaggio", rel: "Tim's 5x-great-grandfather", notes: "Son of Biagio Salvaggio and Giovanna di Calogero. Married Lucia Marotta on 3 Aug 1810, Pietraperzia. Named as already deceased in his son Biagio's 1848 marriage." }),
  p("lucia-marotta", "Lucia Marotta", { generation: -7, order: 31, branch: "salvaggio", rel: "Tim's 5x-great-grandmother", notes: "Daughter of the late Pietro Marotta and Palma Guarneccia(?). Married Antonino Salvaggio on 3 Aug 1810." }),
  p("calogero-cara", "Calogero Carà", { generation: -7, order: 32, branch: "salvaggio", rel: "Tim's 5x-great-grandfather", notes: "Father of Maria Calogera Carà. Named as already deceased in her 1848 marriage. The Carà–Santagiacomo marriage has not been found in the 1813–1830 index." }),
  p("vincenza-santagiacomo", "Vincenza Santagiacomo", { generation: -7, order: 33, branch: "salvaggio", rel: "Tim's 5x-great-grandmother", notes: "Mother of Maria Calogera Carà." }),
  p("gaetano-costa", "Gaetano Costa", { generation: -7, order: 40, branch: "salvaggio", rel: "Tim's 5x-great-grandfather", notes: "Son of Felice Costa and Anna Vasapolli. Married Calogera Romano in Oct 1812, Pietraperzia. Father of Liborio Costa." }),
  p("calogera-romano", "Calogera Romano", { generation: -7, order: 41, branch: "salvaggio", rel: "Tim's 5x-great-grandmother", notes: "Daughter of Giuseppe Romano and Maria Marotta. Her surname was earlier read as Di Roma(?); the Oct 1812 marriage corrects it to Romano." }),
  p("pasquale-virruso", "Pasquale Virruso", { generation: -7, order: 42, branch: "salvaggio", rel: "Tim's 5x-great-grandfather", notes: "A mastro (craftsman), son of the late Michele Virruso and Vittoria Di Blasi. Married Stefana Russo on 4 Jun 1831. Father of Concetta Virruso." }),
  p("stefana-russo", "Stefana Russo", { generation: -7, order: 43, branch: "salvaggio", rel: "Tim's 5x-great-grandmother", notes: "Daughter of the late Rocco Russo and Anna Maria Castronovo. Her surname was earlier read as Puzzo; the 1831 marriage corrects it to Russo. Maria Salvaggio's sister Stefana was named for her." }),
  p("giuseppe-barrile-father", "Pietro Barrile's household is recorded above", { generation: -7, order: 0, branch: "ancestors" }), // placeholder removed below
];

// Remove accidental placeholder if present
const cleaned = people.filter((person) => person.id !== "giuseppe-barrile-father");

cleaned.push(
  // 4x-great-grandparents and older Barrile siblings
  p("giuseppe-barrile", "Giuseppe Barrile", { generation: -6, order: 3, branch: "ancestors", rel: "Tim's 4x-great-grandfather", likely: true, notes: "Son of Pietro Barrile and Angela Bartolo. First married Rosa Bongiovanni on 24 Oct 1802. Second married Lucia Lavore; the abstract index gives 28 Nov 1811, and a Dec 11 reading gives 6 Oct 1811. The 1811 match is likely, not certain: it is the only Giuseppe and Lucia Barrile marriage in the index from 1811 to 1840. Both Giuseppe and Lucia were dead by 1869. The index spells her surname Lavore." }),
  p("rosa-bongiovanni", "Rosa Bongiovanni", { generation: -6, order: 2, branch: "ancestors", rel: "First wife of Giuseppe Barrile", notes: "Daughter of Cristoforo Bongiovanni and Lucia Blasi. Married Giuseppe Barrile on 24 Oct 1802, Pietraperzia. She was the stepdaughter of Giuseppe's brother Giacomo." }),
  p("lucia-lavore", "Lucia Lavore", { generation: -6, order: 4, branch: "ancestors", rel: "Tim's 4x-great-grandmother", likely: true, notes: "Daughter of the late Antonio Lavore and Domiana Pergola, and widow of Biagio Rocca. Married Giuseppe Barrile in 1811 (likely match). Dead by 1869." }),
  p("biagio-rocca", "Biagio Rocca", { generation: -6, order: 5, branch: "ancestors", rel: "First husband of Lucia Lavore", notes: "Named as the late first husband of Lucia Lavore in her 1811 marriage." }),
  p("raffaele-barrile", "Raffaele Barrile", { generation: -6, order: 1, branch: "ancestors", rel: "Brother of Giuseppe Barrile; Tim's 4x-great-granduncle", aliases: ["Raphael Barrile"], notes: "Son of the late Pietro Barrile and Angela Bartolo. Married Francesca Pititto on 1 Dec 1787, Pietraperzia. Confirmed by the parish marriage register, film 004096257, image 256." }),
  p("francesca-pititto", "Francesca Pititto", { generation: -6, order: 1.5, branch: "ancestors", rel: "Wife of Raffaele Barrile", notes: "Daughter of the late Santo Pititto and Cristina Pititto. Married Raffaele Barrile on 1 Dec 1787." }),
  p("santo-pititto", "Santo Pititto", { generation: -7, order: 1, branch: "ancestors", rel: "Father of Francesca Pititto", notes: "Named as already deceased in his daughter Francesca's 1787 marriage." }),
  p("cristina-pititto", "Cristina Pititto", { generation: -7, order: 2, branch: "ancestors", rel: "Mother of Francesca Pititto" }),
  p("giacomo-barrile", "Giacomo Barrile", { generation: -6, order: 2.2, branch: "ancestors", rel: "Brother of Giuseppe Barrile; Tim's 4x-great-granduncle", aliases: ["Jacobus Barrile"], notes: "Son of the late Pietro Barrile and Angela Bartolo. Married Lucia Blasi on 30 May 1795, Pietraperzia. Confirmed, film 004096257, image 334." }),
  p("lucia-blasi", "Lucia Blasi", { generation: -6, order: 2.4, branch: "ancestors", rel: "Wife of Giacomo Barrile", notes: "Daughter of Giovanni Blasi and Concetta. Widow of the late Cristoforo Bongiovanni. Married Giacomo Barrile on 30 May 1795. Mother of Rosa Bongiovanni." }),
  p("giovanni-blasi", "Giovanni Blasi", { generation: -7, order: 3, branch: "ancestors", rel: "Father of Lucia Blasi" }),
  p("concetta-blasi", "Concetta", { generation: -7, order: 4, branch: "ancestors", rel: "Mother of Lucia Blasi", notes: "Named as Concetta, mother of Lucia Blasi, in the 1795 marriage. Surname not given in the notes used here." }),
  p("cristoforo-bongiovanni", "Cristoforo Bongiovanni", { generation: -6, order: 2.1, branch: "ancestors", rel: "First husband of Lucia Blasi", notes: "Named as the late husband of Lucia Blasi in 1795, and as father of Rosa Bongiovanni in 1802." }),
  p("pietro-barrile-nephew", "Pietro Barrile", { generation: -5, order: 1, branch: "ancestors", rel: "Son of Raffaele Barrile; Giuseppe's nephew", notes: "Married 1817, Pietraperzia marriage index, film 004096287. Confirmed." }),
  p("antonino-barrile-nephew", "Antonino Barrile", { generation: -5, order: 2, branch: "ancestors", rel: "Son of Raffaele Barrile; Giuseppe's nephew", notes: "Married 1820, Pietraperzia marriage index. Confirmed." }),
  p("calogero-barrile-nephew", "Calogero Barrile", { generation: -5, order: 3, branch: "ancestors", rel: "Son of Raffaele Barrile; Giuseppe's nephew", notes: "Married 1824, Pietraperzia marriage index. Confirmed." }),
  p("pietro-barrile-brother", "Pietro Barrile", { generation: -5, order: 4, branch: "ancestors", rel: "Likely brother of Salvatore Barrile", likely: true, notes: "Married Anna Rinnone about 29 Apr 1855. The index calls him son of the late Giuseppe and Lucia Lavore. Likely a brother of Salvatore; not yet confirmed." }),
  p("anna-rinnone", "Anna Rinnone", { generation: -5, order: 4.5, branch: "ancestors", rel: "Wife of Pietro Barrile", likely: true, notes: "Married Pietro Barrile, son of Giuseppe and Lucia Lavore, about 29 Apr 1855." }),
  p("calogero-barrile-brother", "Calogero Barrile", { generation: -5, order: 5, branch: "ancestors", rel: "Likely brother of Salvatore Barrile", likely: true, notes: "Married Catarina Cecere on 8 Apr 1856. The index calls him son of the late Giuseppe and Lucia Lavore. Likely a brother of Salvatore; not yet confirmed." }),
  p("catarina-cecere", "Catarina Cecere", { generation: -5, order: 5.5, branch: "ancestors", rel: "Wife of Calogero Barrile", likely: true, notes: "Married Calogero Barrile on 8 Apr 1856." }),
  p("giuseppe-vitale", "Giuseppe Vitale", { generation: -6, order: 10, branch: "ancestors", rel: "Tim's 4x-great-grandfather", notes: "Son of Rocco Vitale and the late Cecilia Corvo. Married Grazia Bonaffini on 14 Sep 1833, Pietraperzia. Dead by 1869." }),
  p("grazia-bonaffini", "Grazia Bonaffini", { generation: -6, order: 11, branch: "ancestors", rel: "Tim's 4x-great-grandmother", notes: "Daughter of the late Nunzio Bonaffini and Rosa La Rocca. Married Giuseppe Vitale on 14 Sep 1833." }),
  p("biagio-salvaggio-4", "Biagio Salvaggio", { generation: -6, order: 30, branch: "salvaggio", rel: "Tim's 4x-great-grandfather", notes: "Son of the late Antonino Salvaggio and Lucia Marotta. Married Maria Calogera Carà on 16 Mar 1848, Pietraperzia. Dead by 1880." }),
  p("maria-calogera-cara", "Maria Calogera Carà", { generation: -6, order: 31, branch: "salvaggio", rel: "Tim's 4x-great-grandmother", notes: "Daughter of the late Calogero Carà and Vincenza Santagiacomo. A widow when she married Biagio Salvaggio on 16 Mar 1848; her first husband is not named. Surname confirmed as Carà, with the accent." }),
  p("liborio-costa", "Liborio Costa", { generation: -6, order: 40, branch: "salvaggio", rel: "Tim's 4x-great-grandfather", notes: "Son of Gaetano Costa and Calogera Romano. Married Concetta Virruso on 16 Apr 1860, Pietraperzia." }),
  p("concetta-virruso", "Concetta Virruso", { generation: -6, order: 41, branch: "salvaggio", rel: "Tim's 4x-great-grandmother", notes: "Daughter of Pasquale Virruso and Stefana Russo. Married Liborio Costa on 16 Apr 1860. The 1880 banns confirm the surname Virruso." }),

  // 3x-great-grandparents
  p("salvatore-barrile-3", "Salvatore Barrile", { generation: -5, order: 10, branch: "ancestors", rel: "Tim's 3x-great-grandfather", notes: "Son of the late Giuseppe Barrile and Lucia Lavore. Widower of Maria Vasapolli. Married Rosa Vitale on 20 Mar 1869, Pietraperzia. Dead by Vincenzo's marriage on 2 Jun 1900. Father of Vincenzo." }),
  p("maria-vasapolli", "Maria Vasapolli", { generation: -5, order: 9, branch: "ancestors", rel: "First wife of Salvatore Barrile", notes: "Named as the late first wife of Salvatore Barrile in his 1869 marriage to Rosa Vitale." }),
  p("rosa-vitale", "Rosa Vitale", { generation: -5, order: 11, branch: "ancestors", rel: "Tim's 3x-great-grandmother", aliases: ["Rosa Viola"], notes: "Daughter of the late Giuseppe Vitale and Grazia Bonaffini. Widow of Andrea di Gloria. Married Salvatore Barrile on 20 Mar 1869. Maiden name is Vitale in the 1869 marriage and in Vincenzo's 1872 baptism; only the 1900 marriage writes Viola. She was living in 1900." }),
  p("andrea-di-gloria", "Andrea di Gloria", { generation: -5, order: 12, branch: "ancestors", rel: "First husband of Rosa Vitale", likely: true, notes: "Named as Rosa Vitale's late first husband in 1869. An index on film 4096284 says Andrea Bonaffini, so the surname is uncertain." }),
  p("antonino-salvaggio-3", "Antonino Salvaggio", { generation: -5, order: 30, branch: "salvaggio", rel: "Tim's 3x-great-grandfather", notes: "Son of the late Biagio Salvaggio and Maria Calogera Carà. Married Calogera Costa on 11 Apr 1880, Pietraperzia. Father of Maria Calogera Salvaggio." }),
  p("calogera-costa", "Calogera Costa", { generation: -5, order: 31, branch: "salvaggio", rel: "Tim's 3x-great-grandmother", notes: "Daughter of Liborio Costa and Concetta Virruso. Married Antonino Salvaggio on 11 Apr 1880. The spelling Costa is confirmed by Maria's 1881 baptism and by the 1904 and 1918 marriages of Maria's siblings." }),

  // Vincenzo and Maria, and Maria's siblings
  p("vincenzo-barrile", "Vincenzo Barrile", { generation: -4, order: 20, branch: "barrile", rel: "Tim's 2x-great-grandfather", birth: "7 Aug 1872", birthPlace: "Pietraperzia, Sicily", death: "1943", deathPlace: "Waltham, Massachusetts", likely: true, notes: "Born and baptized 7 Aug 1872, Pietraperzia (Santa Maria Maggiore, entry 289). His 28 Nov 1934 naturalization gives 3 Aug 1872 and lists his wife as Mariana; both dates are kept. Son of Salvatore Barrile and Rosa Vitale. Married Maria Calogera Salvaggio on 2 Jun 1900, Pietraperzia (act 58). A passenger record shows a Vincenzo Barrile, age 34, from Pietraperzia, arriving at Ellis Island on 10 Jun 1906 on the Gallia. Death in 1943 in Waltham is from a family tree only, so likely. Tim believes Vincenzo and Maria had 9 children." }),
  p("maria-salvaggio", "Maria Calogera (Salvaggio) Barrile", { generation: -4, order: 21, branch: "salvaggio", rel: "Tim's 2x-great-grandmother", aliases: ["Maria Salvaggio", "Mariana", "Mary Salvaggio", "Calogera Salvaggio"], birth: "22 Jan 1881", birthPlace: "Pietraperzia, Sicily", death: "1958", notes: "Born 22 Jan 1881 and baptized 23 Jan 1881, Santa Maria Maggiore, Pietraperzia, entry 24. Daughter of Antonino Salvaggio and Calogera Costa. Married Vincenzo Barrile on 2 Jun 1900. Death in 1958 is from a FamilySearch tree, so likely. Eldest known child of Antonino and Calogera." }),
  p("concetta-salvaggio", "Concetta Salvaggio", { generation: -4, order: 30, branch: "salvaggio", rel: "Sister of Maria Calogera Salvaggio", aliases: ["Concepta Salvaggio"], birth: "about 1888", death: "19 Apr 1916", notes: "Died aged 28. Married Giuseppe Costa on 25 Oct 1904, act 346. His parents were Liberius Costa and Concepta Virruso. Whether Giuseppe was her uncle is an open question." }),
  p("giuseppe-costa", "Giuseppe Costa", { generation: -4, order: 31, branch: "salvaggio", rel: "Husband of Concetta Salvaggio", aliases: ["Joseph Costa"], notes: "Married Concetta Salvaggio on 25 Oct 1904. Son of Liberius Costa and Concepta Virruso." }),
  p("filippa-salvaggio", "Filippa Salvaggio", { generation: -4, order: 32, branch: "salvaggio", rel: "Sister of Maria Calogera Salvaggio", aliases: ["Philippa Salvaggio"], birth: "baptized 23 Jun 1889", birthPlace: "Pietraperzia, Sicily", notes: "Baptism confirmed in the Piazza Armerina diocese index." }),
  p("stefana-salvaggio", "Stefana Salvaggio", { generation: -4, order: 33, branch: "salvaggio", rel: "Sister of Maria Calogera Salvaggio", aliases: ["Stephana Salvaggio"], birth: "baptized 20 Jun 1894", birthPlace: "Pietraperzia, Sicily", notes: "Baptism confirmed. Named after her great-grandmother Stefana Russo." }),
  p("liborio-salvaggio", "Liborio Salvaggio", { generation: -4, order: 34, branch: "salvaggio", rel: "Brother of Maria Calogera Salvaggio", aliases: ["Liborius Salvaggio"], birth: "about 1894", death: "15 Jul 1895", notes: "Died as a baby. Confirmed by the parish index." }),
  p("biagio-salvaggio-sib", "Biagio Salvaggio", { generation: -4, order: 35, branch: "salvaggio", rel: "Brother of Maria Calogera Salvaggio", aliases: ["Blasius Salvaggio"], notes: "Married Maria Messina on 12 Jan 1918, Pietraperzia. The marriage names his parents as Antonino and Calogera Costa." }),
  p("maria-messina", "Maria Messina", { generation: -4, order: 36, branch: "salvaggio", rel: "Wife of Biagio Salvaggio", notes: "Married Biagio Salvaggio on 12 Jan 1918." }),

  // Brooks side of Ruth
  p("duane-brooks", "Duane Adelbert Brooks", { generation: -5, order: 1, branch: "brooks", rel: "Father of Walter A. Brooks", notes: "Named as Walter's father on Walter and Gertrude's 1909 marriage record." }),
  p("rhoda-kinney", "Rhoda Elizabeth Kinney", { generation: -5, order: 2, branch: "brooks", rel: "Mother of Walter A. Brooks", notes: "Named as Walter's mother on the 1909 marriage record." }),
  p("george-farrand", "George Frederic Farrand", { generation: -5, order: 3, branch: "brooks", rel: "Father of Gertrude Farrand", notes: "Named as Gertrude's father on the 1909 marriage record." }),
  p("emily-stead", "Emily Stead", { generation: -5, order: 4, branch: "brooks", rel: "Mother of Gertrude Farrand", notes: "Named as Gertrude's mother on the 1909 marriage record." }),
  p("walter-brooks", "Walter A. Brooks", { generation: -4, order: 1, branch: "brooks", rel: "Tim's 2x-great-grandfather", aliases: ["Walter Adelbert Brooks"], birth: "1877", birthPlace: "Gloucester, Massachusetts", notes: "Married Gertrude Mary Farrand on 10 Feb 1909, Needham. Father of Ruth Elizabeth Brooks." }),
  p("gertrude-farrand", "Gertrude M. (Farrand) Brooks", { generation: -4, order: 2, branch: "brooks", rel: "Tim's 2x-great-grandmother", aliases: ["Gertrude Mary Farrand", "Gertrude Farrand"], birth: "1885", birthPlace: "Manchester, England", notes: "Birthplace also given as Pendleton, Manchester, England. Married Walter A. Brooks on 10 Feb 1909, Needham." }),
  p("philip-brooks", "Philip Brooks", { generation: -3, order: 1, branch: "brooks", rel: "Brother of Ruth Brooks", notes: "Listed with Ruth in the 1920 Needham census." }),
  p("franklin-brooks", "Franklin Brooks", { generation: -3, order: 2, branch: "brooks", rel: "Brother of Ruth Brooks", notes: "Listed with Ruth in the 1920 Needham census." }),
  p("dorothy-brooks", "Dorothy Brooks", { generation: -3, order: 3, branch: "brooks", rel: "Sister of Ruth Brooks", notes: "Listed with Ruth in the 1920 Needham census." }),
  p("barbara-brooks", "Barbara Brooks", { generation: -3, order: 4, branch: "brooks", rel: "Sister of Ruth Brooks", notes: "Listed with Ruth in the 1920 Needham census." }),

  // Vincenzo and Maria's children
  p("philip-barrile", "Philip Barrile", { generation: -3, order: 10, branch: "barrile", rel: "Tim's great-grandfather", aliases: ["Phil Barrile"], birth: "16 Jun 1914", death: "24 Feb 1969", deathPlace: "Waltham, Massachusetts", notes: "Son of Vincenzo and Maria. Father of Philip W., Mary Ann, and Richard. Tim confirmed that Philip is the father of Grandpa Richard. Death claim filed in Waltham. His children were Philip W., Richard, and Mary Ann." }),
  p("ruth-brooks", "Ruth Elizabeth (Brooks) Barrile", { generation: -3, order: 11, branch: "brooks", rel: "Tim's great-grandmother", aliases: ["Ruth Brooks", "Ruth E. Russo"], birth: "24 Apr 1915", birthPlace: "Needham, Massachusetts", death: "28 Jan 1998", deathPlace: "Marlborough, Massachusetts", notes: "Daughter of Walter A. Brooks and Gertrude Farrand. Later Ruth E. Russo. Her birth record names her parents." }),
  p("salvatore-barrile", "Salvatore Barrile", { generation: -3, order: 20, branch: "salvatore", rel: "Son of Vincenzo and Maria; Tim's great-granduncle", aliases: ["Salvi Barrile", "Salvator"], birth: "5 Jun 1909", birthPlace: "Waltham, Massachusetts", death: "Dec 1976", notes: "A Salvator was christened in Sicily in 1903 to Vincenzo and Maria, but the Waltham record gives 1909. Either an older child of the same name died young, or one date is off. Likely named for Vincenzo's father Salvatore. Wife Roberta Mary Mooney." }),
  p("roberta-mooney", "Roberta Mary (Mooney) Barrile", { generation: -3, order: 21, branch: "salvatore", rel: "Wife of Salvatore Barrile", aliases: ["Roberta Mooney"], birth: "1914", birthPlace: "Boston, Massachusetts", death: "5 Apr 1992", notes: "Daughter of William P. Mooney and Johannah McLeod." }),
  p("william-mooney", "William P. Mooney", { generation: -4, order: 40, branch: "salvatore", rel: "Father of Roberta Mooney" }),
  p("johannah-mcleod", "Johannah McLeod", { generation: -4, order: 41, branch: "salvatore", rel: "Mother of Roberta Mooney" }),
  p("concetta-barrile", "Concetta \"Connie\" Barrile", { generation: -3, order: 30, branch: "barrile", rel: "Daughter of Vincenzo and Maria; Tim's great-grandaunt", aliases: ["Connie Barrile", "Concetta M. Barrile"], birth: "1916", death: "2009", notes: "No spouse or children are listed. Her 2009 obituary names her siblings and says she was like a grandmother to several of Bill's grandchildren." }),
  p("lena-barrile", "Lena (Barrile) Puzzo", { generation: -3, order: 40, branch: "barrile", rel: "Daughter of Vincenzo and Maria; Tim's great-grandaunt", birth: "about 1910", notes: "Husband Salvi (Salvator) Puzzo, confirmed by Tim and by uncle Christopher's chart. No children are listed. Whether she had children is still open." }),
  p("salvi-puzzo", "Salvi (Salvator) Puzzo", { generation: -3, order: 41, branch: "barrile", rel: "Husband of Lena Barrile", aliases: ["Salvator Puzzo", "Salvi Puzzo"], notes: "Confirmed by Tim as Lena's husband." }),
  p("nancy-lacava", "Nancy (Barrile) LaCava", { generation: -3, order: 50, branch: "lacava", rel: "Daughter of Vincenzo and Maria; Tim's great-grandaunt", aliases: ["Nancy L. LaCava", "Nunzia"], birth: "26 Aug 1922", birthPlace: "Waltham, Massachusetts", death: "20 Aug 2009", deathPlace: "Portsmouth, New Hampshire", notes: "Youngest of Vincenzo and Maria's children on the tree. Her obituary calls her the youngest of 11 children of James and Maria Barrile; Tim believes there were 9, and Connie's obituary and uncle Christopher's chart list 9. FamilySearch's Nunzia born 1922 is likely the same person. Husband Sam LaCava." }),
  p("sam-lacava", "Sam LaCava", { generation: -3, order: 51, branch: "lacava", rel: "Husband of Nancy Barrile", death: "2003", notes: "Husband of Nancy (Barrile) LaCava." }),
  p("anthony-barrile", "Anthony Barrile", { generation: -3, order: 60, branch: "anthony", rel: "Son of Vincenzo and Maria; Tim's great-granduncle", aliases: ["Anthony J. Barrile", "Tony"], birth: "12 Jun 1912", death: "Jun 1983", deathPlace: "Waltham, Massachusetts", likely: true, notes: "A Social Security death entry matches this birth date and a June 1983 death in Waltham. Wife Josephine Marie Fucci, married 1942 (tree). The 1912–1983 dates are likely." }),
  p("josephine-fucci", "Josephine Marie (Fucci) Barrile", { generation: -3, order: 61, branch: "anthony", rel: "Wife of Anthony Barrile", aliases: ["Josephine Fucci"], birth: "1919", death: "2004", notes: "Daughter of James Fucci and Angelina Caramanca. Married Anthony in 1942 (tree)." }),
  p("james-fucci", "James Fucci", { generation: -4, order: 42, branch: "anthony", rel: "Father of Josephine Fucci" }),
  p("angelina-caramanca", "Angelina Caramanca", { generation: -4, order: 43, branch: "anthony", rel: "Mother of Josephine Fucci" }),
  p("joseph-barrile", "Joseph F. Barrile", { generation: -3, order: 70, branch: "joseph", rel: "Son of Vincenzo and Maria; Tim's great-granduncle", aliases: ["Joe Barrile"], birth: "20 Oct 1915", death: "20 May 1995", deathPlace: "Nashua, New Hampshire", notes: "His Social Security application names Vincenzo and Mary Salvaggio. Wife Mary Frances Bannon is likely, from a family tree." }),
  p("mary-bannon", "Mary (Bannon) Barrile", { generation: -3, order: 71, branch: "joseph", rel: "Wife of Joseph F. Barrile", aliases: ["Mary Frances Bannon"], birth: "1924", death: "2015", likely: true, notes: "Wife of Joseph F. Barrile. The link is likely, from a family tree." }),
  p("rose-vinci", "Rose (Barrile) Vinci", { generation: -3, order: 80, branch: "vinci", rel: "Daughter of Vincenzo and Maria; Tim's great-grandaunt", birth: "1901", death: "1989", notes: "Named in Connie's obituary as sister Rose Vinci. Married Michele Vinci. The Vinci link into Tim's family." }),
  p("michele-vinci", "Michele Vinci", { generation: -3, order: 81, branch: "vinci", rel: "Husband of Rose Barrile", aliases: ["Mike Vinci"], birth: "13 Dec 1887", death: "Sep 1973", notes: "Husband of Rose (Barrile) Vinci. A Pietraperzia origin was suggested for the Vinci family, but no record confirms it." }),
  p("biaggio-barrile", "Biaggio \"Bill\" Barrile", { generation: -3, order: 90, branch: "bill", rel: "Son of Vincenzo and Maria; Tim's great-granduncle", aliases: ["Bill Barrile", "Biaggio Barrile"], birth: "29 Aug 1919", death: "29 May 1975", likely: true, notes: "Tim confirmed that Biaggio is Bill and is the father of Donna, Jim, and Barbara. A record gives these birth and death dates and US Army Air Forces service from Oct 1942 to Jan 1946; those service dates are likely his. He is not William Philip Barrile (1936–2007), Salvatore's son. Wife Vassar Zegouros, spelling confirmed by Tim." }),
  p("vassar-zegouros", "Vassar Zegouros", { generation: -3, order: 91, branch: "bill", rel: "Wife of Biaggio \"Bill\" Barrile", aliases: ["Vassar Barrile"], birth: "27 Sep 1925", birthPlace: "Portland, Maine", death: "Apr 1979", notes: "Daughter of John L. Zegouros and Rose Gallant. Social Security index lists Barrile, Vassar, also known as Vassar Zegouros. Tim confirmed the spelling on 9 Dec 2026. The index supports the spelling; Waltham street lists place Vassar in the Barrile household with Biaggio." }),
  p("john-zegouros", "John L. Zegouros", { generation: -4, order: 44, branch: "bill", rel: "Father of Vassar Zegouros" }),
  p("rose-gallant", "Rose Gallant", { generation: -4, order: 45, branch: "bill", rel: "Mother of Vassar Zegouros" }),

  // Grandparent generation
  p("philip-w", "Philip W. Barrile", { generation: -2, order: 10, branch: "philipw", rel: "Son of Philip and Ruth; Tim's great-uncle", birth: "1934", death: "2015", notes: "Son of Philip and Ruth. Wife Janet Gail (Crowley). Married 9 Jun 1956 in Vermont is from a family-tree page only, so likely. His 2015 obituary names May as a surviving sibling and Richard as predeceased. A son, Philip, died before him." }),
  p("janet-crowley", "Janet (Crowley) Barrile", { living: true, generation: -2, order: 11, branch: "philipw", rel: "Wife of Philip W. Barrile", aliases: ["Janet Gail Crowley", "Janet Barrile"] }),
  p("may-kenyon", "Mary Ann \"May\" (Barrile) Kenyon", { living: true, generation: -2, order: 20, branch: "kenyon", rel: "Daughter of Philip and Ruth; Tim's great-aunt", aliases: ["Mary Ann Kenyon", "May Kenyon", "Mary Ann Barrile"] }),
  p("don-kenyon", "Donald B. \"Don\" Kenyon", { living: true, generation: -2, order: 21, branch: "kenyon", rel: "Husband of Mary Ann Kenyon", aliases: ["Donald Kenyon", "Don Kenyon", "Donald E. Kenyon"], birth: "30 Jun 1935", notes: "Tim confirms this is his Don. Also recorded as Donald E. Kenyon." }),
  p("richard-barrile", "Richard J. \"Dick\" Barrile", { generation: -2, order: 30, branch: "barrile", rel: "Tim's grandfather", aliases: ["Richard James Barrile", "Dick Barrile", "Richard Barrile"], birth: "19 Apr 1939", birthPlace: "Waltham, Massachusetts", death: "24 Mar 1998", notes: "Died aged 58. His Social Security application names Philip Barrile and Ruth Brooks. Moved to Marlborough in 1971, retired to Fort Myers, Florida, then Northborough from 1995. Son of Philip and Ruth." }),
  p("diane-morley", "Diane Marie (Morley) Barrile", { generation: -2, order: 31, branch: "barrile", rel: "Tim's grandmother", aliases: ["Diane Barrile", "Diane Morley"], birth: "28 Jul 1942", birthPlace: "Waltham, Massachusetts", death: "21 Feb 2021", notes: "Died aged 78. Buried in Evergreen Cemetery, Marlborough. Three children survived her; infant son Richard James Jr. died before her. Her 2021 obituary names eleven great-grandchildren." }),

  p("william-philip", "William Philip Barrile", { generation: -2, order: 40, branch: "salvatore", rel: "Son of Salvatore and Roberta", aliases: ["William Barrile"], birth: "1936", death: "2007", notes: "Son of Salvatore and Roberta. Not the same person as Biaggio \"Bill\" Barrile." }),
  p("salvatore-sr", "Salvatore Barrile Sr.", { generation: -2, order: 41, branch: "salvatore", rel: "Son of Salvatore and Roberta", birth: "1939", death: "2001", deathPlace: "Tilton, New Hampshire", notes: "Died in Tilton, New Hampshire. Robert's obituary names him among Salvatore and Roberta's children." }),
  p("robert-barrile", "Robert Joseph Barrile", { generation: -2, order: 42, branch: "salvatore", rel: "Son of Salvatore and Roberta", aliases: ["Bobby Barrile", "Robert Barrile"], birth: "1943", death: "2017", notes: "Baker, of Maynard and Waltham. His 2017 obituary names the seven children of Salvatore and Roberta and names no children of his own. Wife Mary (LaCava) Barrile." }),
  p("mary-lacava", "Mary (LaCava) Barrile", { generation: -2, order: 43, branch: "salvatore", rel: "Wife of Robert Joseph Barrile", birth: "1930", death: "1993", notes: "Daughter of Thomas G. LaCava and Angelina Serluco. Died before Robert." }),
  p("thomas-lacava", "Thomas G. LaCava", { generation: -3, order: 42, branch: "salvatore", rel: "Father of Mary LaCava" }),
  p("angelina-serluco", "Angelina Serluco", { generation: -3, order: 43, branch: "salvatore", rel: "Mother of Mary LaCava" }),
  p("philip-salvatore-son", "Philip Barrile", { generation: -2, order: 44, branch: "salvatore", rel: "Son of Salvatore and Roberta", notes: "Named as deceased in the family notes. No dates are recorded here. Distinct from Philip Barrile (1914–1969) and from Philip W. Barrile." }),
  p("joseph-d", "Joseph D. Barrile", { generation: -2, order: 45, branch: "salvatore", rel: "Son of Salvatore and Roberta", notes: "Named as deceased in the family notes. No dates are recorded here." }),
  p("theresa-barden", "Theresa (Barrile) Barden", { generation: -2, order: 46, branch: "salvatore", rel: "Daughter of Salvatore and Roberta", aliases: ["Theresa Ann Barden", "Theresa Barrile"], birth: "27 Mar 1946", birthPlace: "Waltham, Massachusetts", death: "11 Nov 2021", notes: "Daughter of Salvatore and Roberta (Mooney). Married Raymond E. Barden Jr. Neither obituary names children." }),
  p("raymond-barden", "Raymond E. Barden Jr.", { generation: -2, order: 47, branch: "salvatore", rel: "Husband of Theresa Barrile", aliases: ["Raymond Earl Barden"], birth: "5 Jan 1950", death: "2 Feb 2020" }),
  p("vincent-barrile", "Vincent Barrile", { living: true, generation: -2, order: 48, branch: "salvatore", rel: "Son of Salvatore and Roberta" }),

  p("grace-lacava", "Grace LaCava", { living: true, generation: -2, order: 50, branch: "lacava", rel: "Daughter of Nancy and Sam LaCava" }),
  p("janet-taylor", "Janet (LaCava) Taylor", { living: true, generation: -2, order: 51, branch: "lacava", rel: "Daughter of Nancy and Sam LaCava", aliases: ["Janet Taylor", "Janet LaCava"] }),
  p("steve-taylor", "Steve Taylor", { living: true, generation: -2, order: 52, branch: "lacava", rel: "Husband of Janet Taylor" }),
  p("judith-goldkamp", "Judith (LaCava) Goldkamp", { living: true, generation: -2, order: 53, branch: "lacava", rel: "Daughter of Nancy and Sam LaCava", aliases: ["Judith Goldkamp", "Judi LaCava", "Judith LaCava"] }),
  p("karl-goldkamp", "Karl Goldkamp", { living: true, generation: -2, order: 54, branch: "lacava", rel: "Husband of Judith Goldkamp" }),

  p("carol-ann", "Carol Ann (Barrile) Emberley", { generation: -2, order: 60, branch: "anthony", rel: "Daughter of Anthony and Josephine", aliases: ["Carol Ann Emberley", "Carol Ann M. Barrile", "Carolanne Emberly"], birth: "1945", death: "1998", notes: "Her Social Security application names Anthony J. Barrile and Josephine M. Fucci. Records use Carol Ann Emberley; uncle Christopher's chart writes Carolanne Emberly." }),
  p("rick-emberley", "Richard A. \"Rick\" Emberley Sr.", { generation: -2, order: 61, branch: "anthony", rel: "Husband of Carol Ann Barrile", aliases: ["Rick Emberley", "Richard Emberley"], death: "25 Sep 2007", notes: "His 2007 death notice names his late wife Carol Ann M. (Barrile) Emberley, sons Richard A. Jr. and Michael, and grandchildren Richard III, Aaron, and Carolyn." }),
  p("tony-barrile", "Anthony R. \"Tony\" Barrile", { living: true, generation: -2, order: 62, branch: "anthony", rel: "Son of Anthony and Josephine; Tim's cousin once removed", aliases: ["Tony Barrile", "Anthony R. Barrile"] }),
  p("helen-barrile", "Helen", { living: true, generation: -2, order: 63, branch: "anthony", rel: "Wife of Anthony R. \"Tony\" Barrile" }),

  p("tom-barrile", "Tom Barrile", { living: true, generation: -2, order: 70, branch: "joseph", rel: "Son of Joseph F. and Mary" }),
  p("linda-barrile", "Linda", { living: true, generation: -2, order: 71, branch: "joseph", rel: "Wife of Tom Barrile" }),
  p("janet-deldon", "Janet (Barrile) Deldon", { living: true, generation: -2, order: 72, branch: "joseph", rel: "Daughter of Joseph F. and Mary", aliases: ["Janet Deldon", "Janet Barrile"] }),
  p("ralph-deldon", "Ralph Deldon", { living: true, generation: -2, order: 73, branch: "joseph", rel: "Husband of Janet Deldon" }),

  p("philip-m-vinci", "Philip M. Vinci", { generation: -2, order: 80, branch: "vinci", rel: "Son of Rose and Michele Vinci", aliases: ["Philip Michael Vinci", "Philip Vinci"], birth: "31 Aug 1919", birthPlace: "Waltham, Massachusetts", death: "Dec 2002", notes: "US Army sergeant in World War II. Buried in Calvary Cemetery, Waltham. His application names Michele Vinci and Rose Barrile." }),
  p("jim-vinci", "James Carl \"Jim\" Vinci", { generation: -2, order: 81, branch: "vinci", rel: "Son of Rose and Michele Vinci", aliases: ["James Vinci", "Jim Vinci"], birth: "4 Apr 1925", birthPlace: "East Boston, Massachusetts", death: "May 1983", notes: "Confirmed by Tim as Rose's son. His application names Michele Vinci and a mother spelled Rose Barrieli. Uncle Christopher's chart shows him married to Ruth." }),
  p("ruth-vinci", "Ruth", { living: true, generation: -2, order: 82, branch: "vinci", rel: "Wife of James Carl \"Jim\" Vinci" }),
  p("victoria-vinci", "Victoria Vinci", { living: true, generation: -2, order: 83, branch: "vinci", rel: "Daughter of Rose and Michele Vinci" }),

  p("donna-coffin", "Donna (Barrile) Coffin", { living: true, generation: -2, order: 90, branch: "bill", rel: "Daughter of Biaggio and Vassar; Tim's cousin once removed", aliases: ["Donna Coffin", "Donna Barrile"] }),
  p("harold-coffin", "Harold Coffin", { living: true, generation: -2, order: 91, branch: "bill", rel: "Husband of Donna Coffin" }),
  p("jim-barrile", "James \"Jim\" Barrile", { living: true, generation: -2, order: 92, branch: "bill", rel: "Son of Biaggio and Vassar; Tim's cousin once removed", aliases: ["Jim Barrile", "Jimmy Barrile", "James Barrile"] }),
  p("lesley-barrile", "Lesley", { living: true, generation: -2, order: 93, branch: "bill", rel: "Wife of James \"Jim\" Barrile", aliases: ["Leslie"] }),
  p("barbara-barrile", "Barbara Barrile", { living: true, generation: -2, order: 94, branch: "bill", rel: "Daughter of Biaggio and Vassar; Tim's cousin once removed" }),
  p("scott-husband", "Scott", { living: true, generation: -2, order: 95, branch: "bill", rel: "Husband of Barbara Barrile", aliases: ["Scotty J"], notes: "" }),

  // Parent generation
  p("david-philipw", "David Barrile", { living: true, generation: -1, order: 10, branch: "philipw", rel: "Son of Philip W. and Janet" }),
  p("diane-koss", "Diane (Barrile) Koss", { living: true, generation: -1, order: 11, branch: "philipw", rel: "Daughter of Philip W. and Janet", aliases: ["Diane Koss"] }),
  p("dan-koss", "Dan Koss", { living: true, generation: -1, order: 12, branch: "philipw", rel: "Husband of Diane Koss" }),
  p("karen-veczko", "Karen (Barrile) Veczko", { living: true, generation: -1, order: 13, branch: "philipw", rel: "Daughter of Philip W. and Janet", aliases: ["Karen Veczko"] }),
  p("michael-veczko", "Michael Veczko", { living: true, generation: -1, order: 14, branch: "philipw", rel: "Husband of Karen Veczko" }),
  p("patricia-leger", "Patricia (Barrile) Leger", { living: true, generation: -1, order: 15, branch: "philipw", rel: "Daughter of Philip W. and Janet", aliases: ["Patricia Leger", "Trisha Leger"] }),
  p("leger-husband", "Leger", { living: true, generation: -1, order: 16, branch: "philipw", rel: "Husband of Patricia Leger" }),
  p("lisa-parke", "Lisa (Barrile) Parke", { living: true, generation: -1, order: 17, branch: "philipw", rel: "Daughter of Philip W. and Janet", aliases: ["Lisa Parke"] }),
  p("david-parke", "David Parke", { living: true, generation: -1, order: 18, branch: "philipw", rel: "Husband of Lisa Parke" }),
  p("philip-w-son", "Philip Barrile", { generation: -1, order: 19, branch: "philipw", rel: "Son of Philip W. and Janet", notes: "A son, Philip, died before his father. Named in Philip W. Barrile's 2015 obituary. Uncle Christopher's chart does not list him." }),

  p("gayle", "Gayle (Kenyon)", { living: true, generation: -1, order: 20, branch: "kenyon", rel: "Daughter of Mary Ann and Don Kenyon", aliases: ["Gayle Stephens", "Gayle Kenyon"] }),
  p("david-gayle", "David", { living: true, generation: -1, order: 21, branch: "kenyon", rel: "Husband of Gayle" }),
  p("glen-kenyon", "Glen Kenyon", { living: true, generation: -1, order: 22, branch: "kenyon", rel: "Son of Mary Ann and Don Kenyon", aliases: ["Glen"] }),
  p("linda-glen", "Linda", { living: true, generation: -1, order: 23, branch: "kenyon", rel: "Wife of Glen Kenyon" }),
  p("scott-kenyon", "Scott Kenyon", { living: true, generation: -1, order: 24, branch: "kenyon", rel: "Son of Mary Ann and Don Kenyon" }),
  p("janice-kenyon", "Janice", { living: true, generation: -1, order: 25, branch: "kenyon", rel: "Wife of Scott Kenyon" }),
  p("gregg-kenyon", "Gregg \"Reech\" Kenyon", { generation: -1, order: 26, branch: "kenyon", rel: "Son of Mary Ann and Don Kenyon", aliases: ["Gregg Richard Kenyon", "Reech Kenyon", "Gregg Kenyon"], birth: "4 Jan 1965", birthPlace: "Hudson, Massachusetts", death: "23 Jan 2024", deathPlace: "Hudson, Massachusetts", notes: "Died aged 59. Lifelong Hudson resident, Hudson High School class of 1983. Survived by his children Thomas and Sarah, his mother Mary Ann, and his siblings Gayle, Scott, and Glen. No wife is named. Reech was his nickname." }),

  p("kimberly", "Kimberly (Barrile) Perron", { living: true, generation: -1, order: 30, branch: "barrile", rel: "Tim's mother", aliases: ["Kim Perron", "Kimberly Barrile", "Kim"] }),
  p("ed-perron", "Ed Perron", { living: true, generation: -1, order: 31, branch: "barrile", rel: "Tim's stepfather", aliases: ["Ed"] }),
  p("maureen", "Maureen (Barrile) Peterson", { living: true, generation: -1, order: 32, branch: "barrile", rel: "Tim's aunt", aliases: ["Maureen Peterson", "Moe", "Maureen Barrile"] }),
  p("rich-peterson", "Rich Peterson", { living: true, generation: -1, order: 33, branch: "barrile", rel: "Husband of Maureen Peterson", aliases: ["Rich"] }),
  p("christopher", "Christopher A. Barrile", { living: true, generation: -1, order: 34, branch: "barrile", rel: "Tim's uncle", aliases: ["Christopher Barrile", "Chris Barrile"] }),
  p("dana", "Dana", { living: true, generation: -1, order: 35, branch: "barrile", rel: "Wife of Christopher Barrile" }),
  p("richard-jr-infant", "Richard J. Barrile Jr.", { generation: -1, order: 36, branch: "barrile", rel: "Tim's uncle", aliases: ["Richard James Barrile Jr."], notes: "Died as an infant. Named in Diane Barrile's 2021 obituary as her son who died before her." }),

  p("mickey", "Salvatore Jr. \"Mickey\" Barrile", { generation: -1, order: 41, branch: "salvatore", rel: "Likely son of Salvatore Sr.", aliases: ["Mickey Barrile", "Salvatore Jr. Barrile"], likely: true, notes: "Joan Barrile's 2025 obituary names her first husband as Salvatore Jr. \"Mickey\" Barrile. It does not name Mickey's father. He is likely a son of Salvatore Sr.; that is not proven. Mickey is deceased." }),
  p("joan-barrile", "Joan C. Barrile", { generation: -1, order: 40, branch: "salvatore", rel: "Wife of Salvatore Jr. \"Mickey\" Barrile", death: "2025", likely: true, notes: "Her 2025 obituary names her first husband as Salvatore Jr. \"Mickey\" Barrile and her children Catherine Barreto and Michael Barrile Sr." }),

  p("daniel-lacava", "Daniel LaCava", { living: true, generation: -1, order: 50, branch: "lacava", rel: "Son of Grace LaCava", aliases: ["Dan LaCava"] }),
  p("liz-lacava", "Liz", { living: true, generation: -1, order: 51, branch: "lacava", rel: "Wife of Daniel LaCava" }),
  p("bret-taylor", "Bret Taylor", { living: true, generation: -1, order: 52, branch: "lacava", rel: "Son of Janet and Steve Taylor" }),
  p("debra-taylor", "Debra", { living: true, generation: -1, order: 53, branch: "lacava", rel: "Wife of Bret Taylor" }),
  p("samantha-taylor", "Samantha Taylor", { living: true, generation: -1, order: 54, branch: "lacava", rel: "Daughter of Janet and Steve Taylor" }),

  p("richard-emberley-jr", "Richard A. Emberley Jr.", { living: true, generation: -1, order: 60, branch: "anthony", rel: "Son of Carol Ann and Rick Emberley", aliases: ["Rocky", "Richard Emberley Jr."] }),
  p("michael-emberley", "Michael Emberley", { living: true, generation: -1, order: 61, branch: "anthony", rel: "Son of Carol Ann and Rick Emberley" }),
  p("anthony-j", "Anthony J. Barrile", { living: true, generation: -1, order: 62, branch: "anthony", rel: "Son of Anthony R. \"Tony\" Barrile" }),
  p("jill", "Jill", { living: true, generation: -1, order: 63, branch: "anthony", rel: "Wife of Anthony J. Barrile" }),
  p("cheri", "Cheri (Barrile) Kotlik", { living: true, generation: -1, order: 64, branch: "anthony", rel: "Daughter of Anthony R. \"Tony\" Barrile", aliases: ["Cheri Barrile", "Cheri Kotlik"], likely: true }),
  p("adam-kotlik", "Adam Kotlik", { living: true, generation: -1, order: 65, branch: "anthony", rel: "Husband of Cheri", likely: true }),
  p("kristie", "Kristie L. Barrile", { living: true, generation: -1, order: 66, branch: "anthony", rel: "Daughter of Anthony R. \"Tony\" Barrile", aliases: ["Kristie Barrile"] }),
  p("joseph-a", "Joseph A. Barrile", { living: true, generation: -1, order: 67, branch: "anthony", rel: "Son of Anthony R. \"Tony\" Barrile" }),
  p("thomas-r", "Thomas R. Barrile", { living: true, generation: -1, order: 68, branch: "anthony", rel: "Son of Anthony R. \"Tony\" Barrile" }),

  p("lisa-otoole", "Lisa (Barrile) O'Toole", { living: true, generation: -1, order: 70, branch: "joseph", rel: "Daughter of Tom and Linda", aliases: ["Lisa O'Toole", "Lisa Barrile"] }),
  p("tom-otoole", "Tom O'Toole", { living: true, generation: -1, order: 71, branch: "joseph", rel: "Husband of Lisa O'Toole" }),
  p("kristen-barrile", "Kristen Barrile", { living: true, generation: -1, order: 72, branch: "joseph", rel: "Daughter of Tom and Linda" }),
  p("stephanie", "Stephanie", { living: true, generation: -1, order: 73, branch: "joseph", rel: "Daughter of Janet and Ralph Deldon" }),
  p("jeremy", "Jeremy", { living: true, generation: -1, order: 74, branch: "joseph", rel: "Husband of Stephanie" }),
  p("michael-deldon", "Michael Deldon", { living: true, generation: -1, order: 75, branch: "joseph", rel: "Son of Janet and Ralph Deldon" }),
  p("jodi", "Jodi", { living: true, generation: -1, order: 76, branch: "joseph", rel: "Wife of Michael Deldon" }),

  p("michael-vinci", "Michael Vinci", { living: true, generation: -1, order: 80, branch: "vinci", rel: "Son of James \"Jim\" Vinci", aliases: ["Mike Vinci"] }),
  p("beth-vinci", "Beth", { living: true, generation: -1, order: 81, branch: "vinci", rel: "Wife of Michael Vinci" }),
  p("nancy-bartells", "Nancy (Vinci) Bartells", { living: true, generation: -1, order: 82, branch: "vinci", rel: "Daughter of James \"Jim\" Vinci", aliases: ["Nancy Bartells", "Nancy Vinci"] }),
  p("curt-bartells", "Curt Bartells", { living: true, generation: -1, order: 83, branch: "vinci", rel: "Husband of Nancy Bartells" }),
  p("susan-laine", "Susan (Vinci) Laine", { living: true, generation: -1, order: 84, branch: "vinci", rel: "Daughter of James \"Jim\" Vinci", aliases: ["Susan Laine", "Susan Vinci"] }),
  p("bruce-laine", "Bruce Laine", { living: true, generation: -1, order: 85, branch: "vinci", rel: "Husband of Susan Laine" }),
  p("joanne-vazquez", "Joanne (Vinci) Vazquez", { living: true, generation: -1, order: 86, branch: "vinci", rel: "Daughter of James \"Jim\" Vinci", aliases: ["Joanne Vazquez", "Joanne Vinci"] }),
  p("bob-vazquez", "Bob Vazquez", { living: true, generation: -1, order: 87, branch: "vinci", rel: "Husband of Joanne Vazquez" }),

  p("harry-coffin", "Harry Coffin", { living: true, generation: -1, order: 90, branch: "bill", rel: "Son of Donna and Harold Coffin" }),
  p("michele-coffin", "Michele", { living: true, generation: -1, order: 91, branch: "bill", rel: "Wife of Harry Coffin" }),
  p("david-coffin", "David Coffin", { living: true, generation: -1, order: 92, branch: "bill", rel: "Son of Donna and Harold Coffin" }),
  p("malikkah", "Malikkah", { living: true, generation: -1, order: 93, branch: "bill", rel: "Wife of David Coffin" }),
  p("jennifer-barrile", "Jennifer Barrile", { living: true, generation: -1, order: 94, branch: "bill", rel: "Daughter of Jim and Lesley Barrile", aliases: ["Jen Barrile"] }),
  p("chris-barrile", "Chris Barrile", { living: true, generation: -1, order: 95, branch: "bill", rel: "Son of Jim and Lesley Barrile" }),
  p("kat", "Kat", { living: true, generation: -1, order: 96, branch: "bill", rel: "Wife of Chris Barrile", aliases: ["Kathryn"] }),
  p("bryan-barrile", "Bryan Barrile", { living: true, generation: -1, order: 97, branch: "bill", rel: "Son of Jim and Lesley Barrile" }),
  p("david-jim-son", "David Barrile", { living: true, generation: -1, order: 98, branch: "bill", rel: "Son of Jim and Lesley Barrile" }),
  p("rose-david", "Rose", { living: true, generation: -1, order: 99, branch: "bill", rel: "Wife of David Barrile, son of Jim and Lesley" }),
  p("jillian", "Jillian", { living: true, generation: -1, order: 100, branch: "bill", rel: "Daughter of Barbara Barrile and Scott" }),
  p("anthony-jillian", "Anthony", { living: true, generation: -1, order: 101, branch: "bill", rel: "Husband of Jillian" }),

  // Tim's generation
  p("philip-hollum", "Philip Hollum", { living: true, generation: 0, order: 10, branch: "philipw", rel: "Grandson of Philip W. Barrile" }),
  p("nichole-adair", "Nichole (Koss) Adair", { living: true, generation: 0, order: 11, branch: "philipw", rel: "Granddaughter of Philip W. Barrile", aliases: ["Nichole Adair"] }),
  p("brian-adair", "Brian Adair", { living: true, generation: 0, order: 12, branch: "philipw", rel: "Husband of Nichole Adair", aliases: ["Brian"] }),
  p("felicia-vivona", "Felicia Vivona", { living: true, generation: 0, order: 13, branch: "philipw", rel: "Granddaughter of Philip W. Barrile" }),
  p("joey", "Joseph \"Joey\"", { living: true, generation: 0, order: 20, branch: "kenyon", rel: "Son of Gayle and David", aliases: ["Joey", "Joseph"] }),
  p("kayla-gayle", "Kayla", { living: true, generation: 0, order: 21, branch: "kenyon", rel: "Daughter of Gayle and David" }),
  p("heather", "Heather", { living: true, generation: 0, order: 22, branch: "kenyon", rel: "Daughter of Glen and Linda" }),
  p("peter", "Peter", { living: true, generation: 0, order: 23, branch: "kenyon", rel: "Son of Glen and Linda" }),
  p("sam-kenyon", "Sam", { living: true, generation: 0, order: 24, branch: "kenyon", rel: "Daughter of Scott and Janice Kenyon", aliases: ["Samantha"] }),
  p("thomas-kenyon", "Thomas", { living: true, generation: 0, order: 25, branch: "kenyon", rel: "Son of Gregg \"Reech\" Kenyon", aliases: ["Tommy"] }),
  p("kayla-thomas", "Kayla", { living: true, generation: 0, order: 26, branch: "kenyon", rel: "Wife or partner of Thomas, son of Gregg Kenyon" }),
  p("sarah-kenyon", "Sarah", { living: true, generation: 0, order: 27, branch: "kenyon", rel: "Daughter of Gregg \"Reech\" Kenyon" }),

  p("tim", "Tim Barrile", { living: true, generation: 0, order: 30, branch: "barrile", rel: "You", aliases: ["Tim Krouse", "Tim"] }),
  p("megan", "Megan", { living: true, generation: 0, order: 31, branch: "barrile", rel: "Tim's wife" }),
  p("nick", "Nick Krouse", { living: true, generation: 0, order: 32, branch: "barrile", rel: "Tim's brother" }),
  p("becca", "Becca", { living: true, generation: 0, order: 33, branch: "barrile", rel: "Wife of Nick Krouse" }),
  p("ben", "Ben Krouse", { living: true, generation: 0, order: 34, branch: "barrile", rel: "Tim's brother" }),
  p("savannah", "Savannah", { living: true, generation: 0, order: 35, branch: "barrile", rel: "Wife of Ben Krouse" }),
  p("jon", "Jon Krouse", { living: true, generation: 0, order: 36, branch: "barrile", rel: "Tim's brother" }),
  p("josh-ed", "Josh", { living: true, generation: 0, order: 37, branch: "barrile", rel: "Son of Ed Perron; step-sibling of Tim" }),
  p("missy", "Missy", { living: true, generation: 0, order: 38, branch: "barrile", rel: "Wife of Josh" }),
  p("krista", "Krista", { living: true, generation: 0, order: 39, branch: "barrile", rel: "Daughter of Ed Perron; step-sibling of Tim" }),
  p("joe-krista", "Joe", { living: true, generation: 0, order: 40, branch: "barrile", rel: "Husband of Krista" }),
  p("olivia-rich", "Olivia", { living: true, generation: 0, order: 41, branch: "barrile", rel: "Daughter of Rich Peterson; step-niece of Tim" }),
  p("brooke", "Brooke", { living: true, generation: 0, order: 42, branch: "barrile", rel: "Daughter of Rich Peterson; step-niece of Tim" }),
  p("jim-brooke", "Jim", { living: true, generation: 0, order: 43, branch: "barrile", rel: "Husband of Brooke" }),
  p("hailee", "Hailee", { living: true, generation: 0, order: 44, branch: "barrile", rel: "Daughter of Rich Peterson; step-niece of Tim" }),
  p("ashley-moe", "Ashley", { living: true, generation: 0, order: 45, branch: "barrile", rel: "Daughter of Maureen Peterson", aliases: ["Ashley Murphy"] }),
  p("david-ashley", "David", { living: true, generation: 0, order: 46, branch: "barrile", rel: "Partner of Ashley, daughter of Maureen" }),
  p("kristina", "Kristina", { living: true, generation: 0, order: 47, branch: "barrile", rel: "Daughter of Maureen Peterson", aliases: ["Kristina Murphy"] }),
  p("chad", "Chad", { living: true, generation: 0, order: 48, branch: "barrile", rel: "Partner of Kristina" }),
  p("matt", "Matt", { living: true, generation: 0, order: 49, branch: "barrile", rel: "Son of Christopher and Dana", aliases: ["Matthew"] }),
  p("melissa", "Melissa", { living: true, generation: 0, order: 50, branch: "barrile", rel: "Daughter of Christopher and Dana" }),

  p("catherine-barreto", "Catherine Barreto", { living: true, generation: 0, order: 51, branch: "salvatore", rel: "Daughter of Salvatore Jr. \"Mickey\" Barrile", likely: true }),
  p("michael-sr", "Michael Barrile Sr.", { living: true, generation: 0, order: 52, branch: "salvatore", rel: "Son of Salvatore Jr. \"Mickey\" Barrile", likely: true }),
  p("katherine", "Katherine", { living: true, generation: 0, order: 53, branch: "salvatore", rel: "Wife of Michael Barrile Sr.", likely: true }),

  p("avery", "Avery", { living: true, generation: 0, order: 54, branch: "lacava", rel: "Daughter of Bret and Debra Taylor" }),
  p("richard-iii", "Richard A. Emberley III", { living: true, generation: 0, order: 60, branch: "anthony", rel: "Son of Richard A. Emberley Jr.", aliases: ["Richard III"] }),
  p("aaron", "Aaron", { living: true, generation: 0, order: 61, branch: "anthony", rel: "Son of Richard A. Emberley Jr." }),
  p("carolyn-emberley", "Carolyn", { living: true, generation: 0, order: 62, branch: "anthony", rel: "Daughter of Michael Emberley" }),
  p("ella", "Ella", { living: true, generation: 0, order: 63, branch: "anthony", rel: "Daughter of Anthony J. and Jill" }),
  p("anthony-aj-son", "Anthony", { living: true, generation: 0, order: 64, branch: "anthony", rel: "Son of Anthony J. and Jill" }),
  p("luke", "Luke", { living: true, generation: 0, order: 65, branch: "anthony", rel: "Son of Cheri and Adam Kotlik", likely: true }),

  p("katie", "Katie", { living: true, generation: 0, order: 70, branch: "joseph", rel: "Daughter of Lisa and Tom O'Toole" }),
  p("dory", "Dory", { living: true, generation: 0, order: 71, branch: "joseph", rel: "Daughter of Lisa and Tom O'Toole", aliases: ["Dorothea"] }),
  p("ashley-otoole", "Ashley", { living: true, generation: 0, order: 72, branch: "joseph", rel: "Daughter of Lisa and Tom O'Toole" }),

  p("michelle-vinci", "Michelle Vinci", { living: true, generation: 0, order: 80, branch: "vinci", rel: "Daughter of Michael and Beth Vinci" }),
  p("jackie", "Jackie", { living: true, generation: 0, order: 81, branch: "vinci", rel: "Daughter of Michael and Beth Vinci" }),
  p("john-condon", "John Condon", { living: true, generation: 0, order: 82, branch: "vinci", rel: "Husband of Jackie" }),
  p("james-vinci-jr", "James", { living: true, generation: 0, order: 83, branch: "vinci", rel: "Son of Michael and Beth Vinci", aliases: ["Jimmy"] }),
  p("kristin", "Kristin", { living: true, generation: 0, order: 84, branch: "vinci", rel: "Daughter of Nancy and Curt Bartells" }),
  p("will-lee", "Will Lee", { living: true, generation: 0, order: 85, branch: "vinci", rel: "Husband of Kristin" }),
  p("amy", "Amy", { living: true, generation: 0, order: 86, branch: "vinci", rel: "Daughter of Nancy and Curt Bartells" }),
  p("matt-chiarelli", "Matt Chiarelli", { living: true, generation: 0, order: 87, branch: "vinci", rel: "Husband of Amy" }),
  p("jamie", "Jamie", { living: true, generation: 0, order: 88, branch: "vinci", rel: "Child of Susan and Bruce Laine" }),
  p("josh-laine", "Josh", { living: true, generation: 0, order: 89, branch: "vinci", rel: "Child of Susan and Bruce Laine" }),
  p("rob-vazquez", "Rob", { living: true, generation: 0, order: 90, branch: "vinci", rel: "Son of Joanne and Bob Vazquez" }),
  p("chris-vazquez", "Chris", { living: true, generation: 0, order: 91, branch: "vinci", rel: "Son of Joanne and Bob Vazquez" }),

  p("carolyn-coffin", "Carolyn", { living: true, generation: 0, order: 92, branch: "bill", rel: "Daughter of Harry and Michele Coffin" }),
  p("olivia-coffin", "Olivia", { living: true, generation: 0, order: 93, branch: "bill", rel: "Daughter of Harry and Michele Coffin" }),
  p("dylan", "Dylan", { living: true, generation: 0, order: 94, branch: "bill", rel: "Son of David and Malikkah Coffin" }),
  p("cole", "Cole", { living: true, generation: 0, order: 95, branch: "bill", rel: "Son of David and Malikkah Coffin" }),
  p("giuliana", "Giuliana", { living: true, generation: 0, order: 96, branch: "bill", rel: "Daughter of Jennifer Barrile", aliases: ["Guilianna"] }),
  p("jj", "JJ", { living: true, generation: 0, order: 97, branch: "bill", rel: "Son of Jennifer Barrile" }),
  p("jack", "Jack", { living: true, generation: 0, order: 98, branch: "bill", rel: "Son of Chris and Kat Barrile" }),
  p("nicholas", "Nicholas", { living: true, generation: 0, order: 99, branch: "bill", rel: "Son of Chris and Kat Barrile" }),
  p("emilia", "Emilia", { living: true, generation: 0, order: 100, branch: "bill", rel: "Daughter of Chris and Kat Barrile" }),
  p("bella", "Bella", { living: true, generation: 0, order: 101, branch: "bill", rel: "Daughter of Bryan Barrile" }),
  p("tessa", "Tessa", { living: true, generation: 0, order: 102, branch: "bill", rel: "Daughter of Bryan Barrile" }),
  p("sienna", "Sienna", { living: true, generation: 0, order: 103, branch: "bill", rel: "Daughter of David and Rose" }),
  p("alexis", "Alexis", { living: true, generation: 0, order: 104, branch: "bill", rel: "Daughter of Jillian and Anthony" }),

  // Next generation
  p("tanner", "Tanner Hollum", { living: true, generation: 1, order: 10, branch: "philipw", rel: "Likely son of Philip Hollum", likely: true }),
  p("ashley-adair", "Ashley Adair", { living: true, generation: 1, order: 11, branch: "philipw", rel: "Likely daughter of Nichole Adair", likely: true }),
  p("owen", "Owen", { living: true, generation: 1, order: 30, branch: "barrile", rel: "Tim's son" }),
  p("raegan", "Raegan", { living: true, generation: 1, order: 31, branch: "barrile", rel: "Tim's daughter" }),
  p("elijah", "Elijah", { living: true, generation: 1, order: 32, branch: "barrile", rel: "Tim's nephew; son of Nick Krouse" }),
  p("teddy", "Teddy", { living: true, generation: 1, order: 33, branch: "barrile", rel: "Tim's nephew; son of Nick Krouse" }),
  p("james-kristin", "James", { living: true, generation: 1, order: 84, branch: "vinci", rel: "Son of Kristin and Will Lee" }),
  p("natalie", "Natalie", { living: true, generation: 1, order: 86, branch: "vinci", rel: "Daughter of Amy and Matt Chiarelli" }),
  p("brooke-rob", "Brooke", { living: true, generation: 1, order: 90, branch: "vinci", rel: "Daughter of Rob Vazquez" }),
  p("vivian", "Vivian", { living: true, generation: 1, order: 91, branch: "vinci", rel: "Child of Chris Vazquez" }),
  p("quincy", "Quincy", { living: true, generation: 1, order: 92, branch: "vinci", rel: "Child of Chris Vazquez" }),
);

// Fix: philip-salvatore-son and joseph-d and philip-w-son and richard-jr and mickey and joan and lena and historical siblings without death years.
// Mark clearly deceased people who were left living=false by default. Good.
// Lena has no death date; keep deceased=false? living defaults false. The public site will show her birth note. Acceptable for this generation.
// Vincent is living. Janet is living. Ruth vinci living. Victoria living.

const unions = [
  u("u-pietro-angela", "pietro-barrile", "angela-bartolo"),
  u("u-antonio-domiana", "antonio-lavore", "domiana-pergola"),
  u("u-pasquale-giulia", "pasquale-vitale", "giulia-virruso", { date: "29 Apr 1794", place: "Pietraperzia, Sicily", notes: "Marriage of their son Rocco is the record that names them; their own marriage date is not separately given here." }),
  u("u-corvo", "giuseppe-corvo", "emma-corvo", { likely: true }),
  u("u-rocco-ninfa", "rocco-vitale", "ninfa-mazzangara", { date: "6 Jun 1789", place: "Pietraperzia, Sicily" }),
  u("u-rocco-cecilia", "rocco-vitale", "cecilia-corvo", { date: "29 Apr 1794", place: "Pietraperzia, Sicily", likely: true, notes: "The day 29 is clear; the month is likely April." }),
  u("u-cecilia-ludovico", "cecilia-corvo", "ludovico-micciche", { likely: true }),
  u("u-filippo-giovanna", "filippo-bonaffino", "giovanna-palazzino", { likely: true }),
  u("u-santo-caterina", "santo-la-rocca", "caterina-buga", { likely: true }),
  u("u-nunzio-rosa", "nunzio-bonaffini", "rosa-la-rocca", { date: "Jan 1808", place: "Pietraperzia, Sicily", notes: "Banns dated 10 Jan 1808." }),
  u("u-biagio6-giovanna", "biagio-salvaggio-6", "giovanna-di-calogero"),
  u("u-pietro-palma", "pietro-marotta", "palma-guarneccia", { likely: true }),
  u("u-antonino5-lucia", "antonino-salvaggio-5", "lucia-marotta", { date: "3 Aug 1810", place: "Pietraperzia, Sicily" }),
  u("u-cara", "calogero-cara", "vincenza-santagiacomo"),
  u("u-felice-anna", "felice-costa", "anna-vasapolli"),
  u("u-romano", "giuseppe-romano", "maria-marotta"),
  u("u-gaetano-calogera", "gaetano-costa", "calogera-romano", { date: "Oct 1812", place: "Pietraperzia, Sicily" }),
  u("u-michele-vittoria", "michele-virruso", "vittoria-di-blasi"),
  u("u-rocco-anna", "rocco-russo", "anna-maria-castronovo"),
  u("u-pasquale-stefana", "pasquale-virruso", "stefana-russo", { date: "4 Jun 1831", place: "Pietraperzia, Sicily" }),
  u("u-giuseppe-rosa", "giuseppe-barrile", "rosa-bongiovanni", { date: "24 Oct 1802", place: "Pietraperzia, Sicily" }),
  u("u-giuseppe-lucia", "giuseppe-barrile", "lucia-lavore", { date: "28 Nov 1811", place: "Pietraperzia, Sicily", likely: true, notes: "Likely match. A later reading gives 6 Oct 1811; the date has not been re-checked." }),
  u("u-lucia-biagio-rocca", "lucia-lavore", "biagio-rocca"),
  u("u-raffaele", "raffaele-barrile", "francesca-pititto", { date: "1 Dec 1787", place: "Pietraperzia, Sicily" }),
  u("u-santo-cristina", "santo-pititto", "cristina-pititto"),
  u("u-giacomo", "giacomo-barrile", "lucia-blasi", { date: "30 May 1795", place: "Pietraperzia, Sicily" }),
  u("u-giovanni-concetta", "giovanni-blasi", "concetta-blasi"),
  u("u-cristoforo-lucia", "cristoforo-bongiovanni", "lucia-blasi"),
  u("u-giuseppe-grazia", "giuseppe-vitale", "grazia-bonaffini", { date: "14 Sep 1833", place: "Pietraperzia, Sicily" }),
  u("u-biagio4-cara", "biagio-salvaggio-4", "maria-calogera-cara", { date: "16 Mar 1848", place: "Pietraperzia, Sicily" }),
  u("u-liborio-concetta", "liborio-costa", "concetta-virruso", { date: "16 Apr 1860", place: "Pietraperzia, Sicily" }),
  u("u-salvatore-maria-v", "salvatore-barrile-3", "maria-vasapolli"),
  u("u-salvatore-rosa", "salvatore-barrile-3", "rosa-vitale", { date: "20 Mar 1869", place: "Pietraperzia, Sicily" }),
  u("u-rosa-andrea", "rosa-vitale", "andrea-di-gloria", { likely: true }),
  u("u-antonino3-calogera", "antonino-salvaggio-3", "calogera-costa", { date: "11 Apr 1880", place: "Pietraperzia, Sicily" }),
  u("u-vincenzo-maria", "vincenzo-barrile", "maria-salvaggio", { date: "2 Jun 1900", place: "Pietraperzia, Sicily" }),
  u("u-concetta-costa", "concetta-salvaggio", "giuseppe-costa", { date: "25 Oct 1904", place: "Pietraperzia, Sicily" }),
  u("u-biagio-messina", "biagio-salvaggio-sib", "maria-messina", { date: "12 Jan 1918", place: "Pietraperzia, Sicily" }),
  u("u-pietro-anna", "pietro-barrile-brother", "anna-rinnone", { date: "about 29 Apr 1855", place: "Pietraperzia, Sicily", likely: true }),
  u("u-calogero-catarina", "calogero-barrile-brother", "catarina-cecere", { date: "8 Apr 1856", place: "Pietraperzia, Sicily", likely: true }),
  u("u-duane-rhoda", "duane-brooks", "rhoda-kinney"),
  u("u-george-emily", "george-farrand", "emily-stead"),
  u("u-walter-gertrude", "walter-brooks", "gertrude-farrand", { date: "10 Feb 1909", place: "Needham, Massachusetts" }),
  u("u-philip-ruth", "philip-barrile", "ruth-brooks"),
  u("u-salvatore-roberta", "salvatore-barrile", "roberta-mooney"),
  u("u-william-johannah", "william-mooney", "johannah-mcleod"),
  u("u-lena-salvi", "lena-barrile", "salvi-puzzo"),
  u("u-nancy-sam", "nancy-lacava", "sam-lacava"),
  u("u-anthony-josephine", "anthony-barrile", "josephine-fucci", { date: "1942", likely: true }),
  u("u-james-angelina", "james-fucci", "angelina-caramanca"),
  u("u-joseph-mary", "joseph-barrile", "mary-bannon", { likely: true }),
  u("u-rose-michele", "rose-vinci", "michele-vinci"),
  u("u-bill-vassar", "biaggio-barrile", "vassar-zegouros"),
  u("u-john-rose-g", "john-zegouros", "rose-gallant"),
  u("u-philipw-janet", "philip-w", "janet-crowley", { date: "9 Jun 1956", place: "Vermont", likely: true }),
  u("u-may-don", "may-kenyon", "don-kenyon"),
  u("u-richard-diane", "richard-barrile", "diane-morley"),
  u("u-robert-mary", "robert-barrile", "mary-lacava"),
  u("u-thomas-angelina", "thomas-lacava", "angelina-serluco"),
  u("u-theresa-raymond", "theresa-barden", "raymond-barden"),
  u("u-janet-steve", "janet-taylor", "steve-taylor"),
  u("u-judith-karl", "judith-goldkamp", "karl-goldkamp"),
  u("u-carol-rick", "carol-ann", "rick-emberley"),
  u("u-tony-helen", "tony-barrile", "helen-barrile"),
  u("u-tom-linda", "tom-barrile", "linda-barrile"),
  u("u-janet-ralph", "janet-deldon", "ralph-deldon"),
  u("u-jim-ruth", "jim-vinci", "ruth-vinci"),
  u("u-donna-harold", "donna-coffin", "harold-coffin"),
  u("u-jim-lesley", "jim-barrile", "lesley-barrile"),
  u("u-barbara-scott", "barbara-barrile", "scott-husband"),
  u("u-diane-dan", "diane-koss", "dan-koss"),
  u("u-karen-michael", "karen-veczko", "michael-veczko"),
  u("u-patricia-leger", "patricia-leger", "leger-husband"),
  u("u-lisa-david", "lisa-parke", "david-parke"),
  u("u-gayle-david", "gayle", "david-gayle"),
  u("u-glen-linda", "glen-kenyon", "linda-glen"),
  u("u-scott-janice", "scott-kenyon", "janice-kenyon"),
  u("u-kim-ed", "kimberly", "ed-perron"),
  u("u-moe-rich", "maureen", "rich-peterson"),
  u("u-chris-dana", "christopher", "dana"),
  u("u-mickey-joan", "mickey", "joan-barrile", { likely: true }),
  u("u-daniel-liz", "daniel-lacava", "liz-lacava"),
  u("u-bret-debra", "bret-taylor", "debra-taylor"),
  u("u-anthonyj-jill", "anthony-j", "jill"),
  u("u-cheri-adam", "cheri", "adam-kotlik", { likely: true }),
  u("u-lisa-tom", "lisa-otoole", "tom-otoole"),
  u("u-stephanie-jeremy", "stephanie", "jeremy"),
  u("u-michael-jodi", "michael-deldon", "jodi"),
  u("u-michael-beth", "michael-vinci", "beth-vinci"),
  u("u-nancy-curt", "nancy-bartells", "curt-bartells"),
  u("u-susan-bruce", "susan-laine", "bruce-laine"),
  u("u-joanne-bob", "joanne-vazquez", "bob-vazquez"),
  u("u-harry-michele", "harry-coffin", "michele-coffin"),
  u("u-david-malikkah", "david-coffin", "malikkah"),
  u("u-chris-kat", "chris-barrile", "kat"),
  u("u-david-rose", "david-jim-son", "rose-david"),
  u("u-jillian-anthony", "jillian", "anthony-jillian"),
  u("u-nichole-brian", "nichole-adair", "brian-adair"),
  u("u-thomas-kayla", "thomas-kenyon", "kayla-thomas"),
  u("u-tim-megan", "tim", "megan"),
  u("u-nick-becca", "nick", "becca"),
  u("u-ben-sav", "ben", "savannah"),
  u("u-josh-missy", "josh-ed", "missy"),
  u("u-krista-joe", "krista", "joe-krista"),
  u("u-brooke-jim", "brooke", "jim-brooke"),
  u("u-ashley-david", "ashley-moe", "david-ashley"),
  u("u-kristina-chad", "kristina", "chad"),
  u("u-michael-katherine", "michael-sr", "katherine", { likely: true }),
  u("u-jackie-john", "jackie", "john-condon"),
  u("u-kristin-will", "kristin", "will-lee"),
  u("u-amy-matt", "amy", "matt-chiarelli"),
];

function u(id, a, b, opts = {}) {
  return { id, a, b, date: opts.date || "", place: opts.place || "", notes: opts.notes || "", likely: Boolean(opts.likely) };
}

const links = [];
function kids(parents, children, opts = {}) {
  const list = Array.isArray(children) ? children : [children];
  const pars = Array.isArray(parents) ? parents : [parents];
  for (const child of list) {
    for (const parent of pars) {
      links.push({
        parent,
        child,
        union: opts.union || "",
        kind: opts.kind || "birth",
        likely: Boolean(opts.likely),
      });
    }
  }
}

kids(["pietro-barrile", "angela-bartolo"], ["giuseppe-barrile", "raffaele-barrile", "giacomo-barrile"], { union: "u-pietro-angela" });
kids(["antonio-lavore", "domiana-pergola"], ["lucia-lavore"], { union: "u-antonio-domiana" });
kids(["pasquale-vitale", "giulia-virruso"], ["rocco-vitale"], { union: "u-pasquale-giulia" });
kids(["giuseppe-corvo", "emma-corvo"], ["cecilia-corvo"], { union: "u-corvo", likely: true });
kids(["rocco-vitale", "cecilia-corvo"], ["giuseppe-vitale"], { union: "u-rocco-cecilia" });
kids(["filippo-bonaffino", "giovanna-palazzino"], ["nunzio-bonaffini"], { union: "u-filippo-giovanna", likely: true });
kids(["santo-la-rocca", "caterina-buga"], ["rosa-la-rocca"], { union: "u-santo-caterina", likely: true });
kids(["nunzio-bonaffini", "rosa-la-rocca"], ["grazia-bonaffini"], { union: "u-nunzio-rosa" });
kids(["giuseppe-vitale", "grazia-bonaffini"], ["rosa-vitale"], { union: "u-giuseppe-grazia" });
kids(["biagio-salvaggio-6", "giovanna-di-calogero"], ["antonino-salvaggio-5"], { union: "u-biagio6-giovanna" });
kids(["pietro-marotta", "palma-guarneccia"], ["lucia-marotta"], { union: "u-pietro-palma", likely: true });
kids(["antonino-salvaggio-5", "lucia-marotta"], ["biagio-salvaggio-4"], { union: "u-antonino5-lucia" });
kids(["calogero-cara", "vincenza-santagiacomo"], ["maria-calogera-cara"], { union: "u-cara" });
kids(["felice-costa", "anna-vasapolli"], ["gaetano-costa"], { union: "u-felice-anna" });
kids(["giuseppe-romano", "maria-marotta"], ["calogera-romano"], { union: "u-romano" });
kids(["gaetano-costa", "calogera-romano"], ["liborio-costa"], { union: "u-gaetano-calogera" });
kids(["michele-virruso", "vittoria-di-blasi"], ["pasquale-virruso"], { union: "u-michele-vittoria" });
kids(["rocco-russo", "anna-maria-castronovo"], ["stefana-russo"], { union: "u-rocco-anna" });
kids(["pasquale-virruso", "stefana-russo"], ["concetta-virruso"], { union: "u-pasquale-stefana" });
kids(["liborio-costa", "concetta-virruso"], ["calogera-costa"], { union: "u-liborio-concetta" });
kids(["biagio-salvaggio-4", "maria-calogera-cara"], ["antonino-salvaggio-3"], { union: "u-biagio4-cara" });
kids(["giuseppe-barrile", "lucia-lavore"], ["salvatore-barrile-3"], { union: "u-giuseppe-lucia", likely: true });
kids(["giuseppe-barrile", "lucia-lavore"], ["pietro-barrile-brother", "calogero-barrile-brother"], { union: "u-giuseppe-lucia", likely: true });
kids(["raffaele-barrile", "francesca-pititto"], ["pietro-barrile-nephew", "antonino-barrile-nephew", "calogero-barrile-nephew"], { union: "u-raffaele" });
kids(["santo-pititto", "cristina-pititto"], ["francesca-pititto"], { union: "u-santo-cristina" });
kids(["giovanni-blasi", "concetta-blasi"], ["lucia-blasi"], { union: "u-giovanni-concetta" });
kids(["cristoforo-bongiovanni", "lucia-blasi"], ["rosa-bongiovanni"], { union: "u-cristoforo-lucia" });
kids(["salvatore-barrile-3", "rosa-vitale"], ["vincenzo-barrile"], { union: "u-salvatore-rosa" });
kids(["antonino-salvaggio-3", "calogera-costa"], ["maria-salvaggio", "concetta-salvaggio", "filippa-salvaggio", "stefana-salvaggio", "liborio-salvaggio", "biagio-salvaggio-sib"], { union: "u-antonino3-calogera" });
kids(["duane-brooks", "rhoda-kinney"], ["walter-brooks"], { union: "u-duane-rhoda" });
kids(["george-farrand", "emily-stead"], ["gertrude-farrand"], { union: "u-george-emily" });
kids(["walter-brooks", "gertrude-farrand"], ["ruth-brooks", "philip-brooks", "franklin-brooks", "dorothy-brooks", "barbara-brooks"], { union: "u-walter-gertrude" });
kids(["vincenzo-barrile", "maria-salvaggio"], ["philip-barrile", "salvatore-barrile", "concetta-barrile", "lena-barrile", "nancy-lacava", "anthony-barrile", "joseph-barrile", "rose-vinci", "biaggio-barrile"], { union: "u-vincenzo-maria" });
kids(["william-mooney", "johannah-mcleod"], ["roberta-mooney"], { union: "u-william-johannah" });
kids(["james-fucci", "angelina-caramanca"], ["josephine-fucci"], { union: "u-james-angelina" });
kids(["john-zegouros", "rose-gallant"], ["vassar-zegouros"], { union: "u-john-rose-g" });
kids(["philip-barrile", "ruth-brooks"], ["philip-w", "may-kenyon", "richard-barrile"], { union: "u-philip-ruth" });
kids(["salvatore-barrile", "roberta-mooney"], ["william-philip", "salvatore-sr", "robert-barrile", "philip-salvatore-son", "joseph-d", "theresa-barden", "vincent-barrile"], { union: "u-salvatore-roberta" });
kids(["thomas-lacava", "angelina-serluco"], ["mary-lacava"], { union: "u-thomas-angelina" });
kids(["nancy-lacava", "sam-lacava"], ["grace-lacava", "janet-taylor", "judith-goldkamp"], { union: "u-nancy-sam" });
kids(["anthony-barrile", "josephine-fucci"], ["carol-ann", "tony-barrile"], { union: "u-anthony-josephine" });
kids(["joseph-barrile", "mary-bannon"], ["tom-barrile", "janet-deldon"], { union: "u-joseph-mary", likely: true });
kids(["rose-vinci", "michele-vinci"], ["philip-m-vinci", "jim-vinci", "victoria-vinci"], { union: "u-rose-michele" });
kids(["biaggio-barrile", "vassar-zegouros"], ["donna-coffin", "jim-barrile", "barbara-barrile"], { union: "u-bill-vassar" });
kids(["philip-w", "janet-crowley"], ["david-philipw", "diane-koss", "karen-veczko", "patricia-leger", "lisa-parke", "philip-w-son"], { union: "u-philipw-janet" });
kids(["may-kenyon", "don-kenyon"], ["gayle", "glen-kenyon", "scott-kenyon", "gregg-kenyon"], { union: "u-may-don" });
kids(["richard-barrile", "diane-morley"], ["kimberly", "maureen", "christopher", "richard-jr-infant"], { union: "u-richard-diane" });
kids("salvatore-sr", ["mickey"], { likely: true });
kids(["mickey", "joan-barrile"], ["catherine-barreto", "michael-sr"], { union: "u-mickey-joan", likely: true });
kids("grace-lacava", ["daniel-lacava"]);
kids(["janet-taylor", "steve-taylor"], ["bret-taylor", "samantha-taylor"], { union: "u-janet-steve" });
kids(["carol-ann", "rick-emberley"], ["richard-emberley-jr", "michael-emberley"], { union: "u-carol-rick" });
kids(["tony-barrile", "helen-barrile"], ["anthony-j", "cheri", "kristie", "joseph-a", "thomas-r"], { union: "u-tony-helen" });
kids(["tom-barrile", "linda-barrile"], ["lisa-otoole", "kristen-barrile"], { union: "u-tom-linda" });
kids(["janet-deldon", "ralph-deldon"], ["stephanie", "michael-deldon"], { union: "u-janet-ralph" });
kids(["jim-vinci", "ruth-vinci"], ["michael-vinci", "nancy-bartells", "susan-laine", "joanne-vazquez"], { union: "u-jim-ruth" });
kids(["donna-coffin", "harold-coffin"], ["harry-coffin", "david-coffin"], { union: "u-donna-harold" });
kids(["jim-barrile", "lesley-barrile"], ["jennifer-barrile", "chris-barrile", "bryan-barrile", "david-jim-son"], { union: "u-jim-lesley" });
kids(["barbara-barrile", "scott-husband"], ["jillian"], { union: "u-barbara-scott" });
kids(["diane-koss", "dan-koss"], ["nichole-adair", "philip-hollum"], { union: "u-diane-dan" });
kids(["patricia-leger", "leger-husband"], ["felicia-vivona"], { union: "u-patricia-leger" });
kids(["gayle", "david-gayle"], ["joey", "kayla-gayle"], { union: "u-gayle-david" });
kids(["glen-kenyon", "linda-glen"], ["heather", "peter"], { union: "u-glen-linda" });
kids(["scott-kenyon", "janice-kenyon"], ["sam-kenyon"], { union: "u-scott-janice" });
kids("gregg-kenyon", ["thomas-kenyon", "sarah-kenyon"]);
kids("kimberly", ["tim", "nick", "ben", "jon"]);
kids("ed-perron", ["tim", "nick", "ben", "jon"], { kind: "step" });
kids("ed-perron", ["josh-ed", "krista"], { kind: "birth" });
kids("kimberly", ["josh-ed", "krista"], { kind: "step" });
kids("maureen", ["ashley-moe", "kristina"]);
kids("rich-peterson", ["ashley-moe", "kristina"], { kind: "step" });
kids("rich-peterson", ["olivia-rich", "brooke", "hailee"]);
kids("maureen", ["olivia-rich", "brooke", "hailee"], { kind: "step" });
kids(["christopher", "dana"], ["matt", "melissa"], { union: "u-chris-dana" });
kids("daniel-lacava", []);
kids(["bret-taylor", "debra-taylor"], ["avery"], { union: "u-bret-debra" });
kids("richard-emberley-jr", ["richard-iii", "aaron"]);
kids("michael-emberley", ["carolyn-emberley"]);
kids(["anthony-j", "jill"], ["ella", "anthony-aj-son"], { union: "u-anthonyj-jill" });
kids(["cheri", "adam-kotlik"], ["luke"], { union: "u-cheri-adam", likely: true });
kids(["lisa-otoole", "tom-otoole"], ["katie", "dory", "ashley-otoole"], { union: "u-lisa-tom" });
kids(["michael-vinci", "beth-vinci"], ["michelle-vinci", "jackie", "james-vinci-jr"], { union: "u-michael-beth" });
kids(["nancy-bartells", "curt-bartells"], ["kristin", "amy"], { union: "u-nancy-curt" });
kids(["susan-laine", "bruce-laine"], ["jamie", "josh-laine"], { union: "u-susan-bruce" });
kids(["joanne-vazquez", "bob-vazquez"], ["rob-vazquez", "chris-vazquez"], { union: "u-joanne-bob" });
kids(["harry-coffin", "michele-coffin"], ["carolyn-coffin", "olivia-coffin"], { union: "u-harry-michele" });
kids(["david-coffin", "malikkah"], ["dylan", "cole"], { union: "u-david-malikkah" });
kids("jennifer-barrile", ["giuliana", "jj"]);
kids(["chris-barrile", "kat"], ["jack", "nicholas", "emilia"], { union: "u-chris-kat" });
kids("bryan-barrile", ["bella", "tessa"]);
kids(["david-jim-son", "rose-david"], ["sienna"], { union: "u-david-rose" });
kids(["jillian", "anthony-jillian"], ["alexis"], { union: "u-jillian-anthony" });
kids("philip-hollum", ["tanner"], { likely: true });
kids(["nichole-adair", "brian-adair"], ["ashley-adair"], { union: "u-nichole-brian", likely: true });
kids(["tim", "megan"], ["owen", "raegan"], { union: "u-tim-megan" });
kids(["nick", "becca"], ["elijah", "teddy"], { union: "u-nick-becca" });
kids(["kristin", "will-lee"], ["james-kristin"], { union: "u-kristin-will" });
kids(["amy", "matt-chiarelli"], ["natalie"], { union: "u-amy-matt" });
kids("rob-vazquez", ["brooke-rob"]);
kids("chris-vazquez", ["vivian", "quincy"]);

// Mark people deceased when a death is recorded, and keep living flag authoritative.
for (const person of cleaned) {
  if (person.death) person.living = false;
}

const byId = new Map(cleaned.map((person) => [person.id, person]));
for (const person of cleaned) {
  if (!byId.has(person.id)) throw new Error("duplicate?");
}
const ids = new Set();
for (const person of cleaned) {
  if (ids.has(person.id)) throw new Error("Duplicate person " + person.id);
  ids.add(person.id);
}
for (const union of unions) {
  if (!ids.has(union.a) || !ids.has(union.b)) throw new Error("Union missing person " + union.id);
}
for (const link of links) {
  if (!ids.has(link.parent) || !ids.has(link.child)) throw new Error("Link missing " + link.parent + " -> " + link.child);
}

module.exports = { people: cleaned, unions, links };
