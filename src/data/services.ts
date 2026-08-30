/**
 * Behandlungen, Preise und Zusatzleistungen.
 *
 * Preise stammen unverändert aus der veröffentlichten Preisliste des Studios.
 * Dauern sind nur dort hinterlegt, wo sie tatsächlich veröffentlicht sind (60/90 Minuten).
 * Beschreibungstexte sind redaktionell und enthalten keine erfundenen Fakten,
 * Wirkversprechen, Zahlen oder Zertifikate.
 */

export type IconName =
  | "gesicht"
  | "leuchter"
  | "tropfen"
  | "welle"
  | "maske"
  | "kristall"
  | "puls"
  | "sanduhr"
  | "klar"
  | "auge"
  | "wimper"
  | "braue"
  | "ampulle";

export type CategoryId = "gesicht" | "apparativ" | "zusatz";

export interface Category {
  readonly id: CategoryId;
  readonly name: string;
  readonly lead: string;
}

export interface PriceVariant {
  readonly label: string;
  readonly price: number;
  /** Nur gesetzt, wenn die Dauer veröffentlicht ist. */
  readonly minutes: number | null;
  readonly note?: string;
  /** Ermäßigter Sonderpreis – zählt nicht als regulärer Startpreis. */
  readonly reduced?: boolean;
}

export interface FaqItem {
  readonly q: string;
  readonly a: string;
}

export interface Treatment {
  readonly slug: string;
  readonly name: string;
  readonly category: CategoryId;
  readonly icon: IconName;
  /** Bezeichnung der Pflegelinie, sofern das Studio sie selbst so nennt. */
  readonly seriesName: string | null;
  readonly short: string;
  readonly lead: string;
  readonly body: readonly string[];
  readonly variants: readonly PriceVariant[];
  /** Preis auf Anfrage, wenn keine Preisangabe veröffentlicht ist. */
  readonly priceOnRequest: boolean;
  readonly forWhom: readonly string[];
  readonly faqs: readonly FaqItem[];
  readonly photo?: string;
}

export interface AddOn {
  readonly id: string;
  readonly name: string;
  readonly price: number;
  readonly icon: IconName;
  readonly note: string;
}

export const categories: readonly Category[] = [
  {
    id: "gesicht",
    name: "Gesichtsbehandlungen",
    lead: "Jede Behandlung beginnt mit einer Analyse Ihrer Haut. Erst danach entscheiden wir gemeinsam, was sie heute braucht.",
  },
  {
    id: "apparativ",
    name: "Apparative Behandlungen",
    lead: "Gerätegestützte Behandlungen für Anliegen, die eine gezieltere Tiefenwirkung brauchen.",
  },
  {
    id: "zusatz",
    name: "Zusatzbehandlungen",
    lead: "Kleine Ergänzungen, die wir während Ihrer Gesichtsbehandlung mit übernehmen.",
  },
];

/**
 * Geschäftsregel aus der veröffentlichten Preisliste:
 * „Zusatzbehandlung sind nur mit einer Gesichtsbehandlung kombinierbar“.
 */
export const addOnRule =
  "Zusatzbehandlungen buchen wir ausschließlich gemeinsam mit einer Gesichtsbehandlung.";

export const addOns: readonly AddOn[] = [
  { id: "wimpern-faerben", name: "Wimpern färben", price: 14, icon: "wimper", note: "Für einen definierten Blick ohne Mascara." },
  { id: "augenbrauen-faerben", name: "Augenbrauen färben", price: 10, icon: "braue", note: "Farbe und Form auf Ihren Typ abgestimmt." },
  { id: "essenz", name: "Essenz", price: 13, icon: "ampulle", note: "Zusätzliche Wirkstoff-Essenz für Ihre Behandlung." },
  { id: "augenmodellage", name: "Augenmodellage inkl. Ampulle", price: 25, icon: "auge", note: "Pflege der Augenpartie mit Konzentrat und kühlender Maske." },
];

export const treatments: readonly Treatment[] = [
  {
    slug: "klassische-gesichtsbehandlung",
    name: "Klassische Gesichtsbehandlung",
    category: "gesicht",
    icon: "gesicht",
    seriesName: null,
    short: "Unsere Grundbehandlung – in 60 oder 90 Minuten.",
    lead: "Die Behandlung, mit der die meisten unserer Kundinnen und Kunden beginnen. Reinigung, Pflege und Ruhe für Gesicht, Hals und Dekolleté.",
    body: [
      "Unser Gesicht ist der Spiegel der Seele. Deshalb zielen unsere Behandlungen neben einer intensiven Pflege von Gesicht, Hals und Dekolleté vor allem auf Ihr allgemeines Wohlbefinden ab.",
      "Vor jeder Behandlung führen wir eine Analyse der Hautbeschaffenheit durch, damit Ihr Gesicht genau die Pflege erhält, die es benötigt. Auf dieser Grundlage stimmen wir Reinigung, Wirkstoffe und Maske individuell ab.",
      "Die 90-Minuten-Variante gibt uns mehr Zeit für Massage und eine ausführlichere Pflege – der spürbarste Unterschied zwischen den beiden Längen.",
    ],
    variants: [
      { label: "60 Minuten", price: 60, minutes: 60 },
      { label: "90 Minuten", price: 74, minutes: 90 },
    ],
    priceOnRequest: false,
    forWhom: ["Erste Behandlung bei uns", "Regelmäßige Pflege", "Haut, die aus der Balance geraten ist"],
    faqs: [
      { q: "Soll ich 60 oder 90 Minuten wählen?", a: "60 Minuten reichen für eine vollständige Behandlung. Die 90 Minuten geben uns zusätzlich Zeit für eine ausführlichere Massage und eine zweite Pflegephase. Wenn Sie zum ersten Mal bei uns sind, entscheiden wir das gerne gemeinsam nach der Hautanalyse." },
      { q: "Muss ich vorher etwas beachten?", a: "Nein. Kommen Sie so, wie Sie sind – Make-up entfernen wir zu Beginn der Behandlung." },
      { q: "Kann ich danach direkt wieder unter Menschen?", a: "Ja. Nach einer klassischen Behandlung ist die Haut in der Regel gut vorzeigbar. Auf Wunsch verzichten wir am Ende auf pflegende Produkte mit Glanz." },
      { q: "Kann ich Zusatzbehandlungen kombinieren?", a: `Ja. ${addOnRule} Färben von Wimpern und Augenbrauen oder eine Augenmodellage lassen sich direkt mit anhängen.` },
    ],
    photo: "/fotos/kabine-behandlung.jpg",
  },
  {
    slug: "luxusbehandlung",
    name: "Luxusbehandlung",
    category: "gesicht",
    icon: "leuchter",
    seriesName: null,
    short: "Unsere ausführlichste Behandlung.",
    lead: "Wenn Sie sich wirklich Zeit nehmen möchten: die umfangreichste Behandlung unseres Hauses.",
    body: [
      "Die Luxusbehandlung ist die ausführlichste Variante unserer Gesichtspflege. Sie verbindet die Elemente der klassischen Behandlung mit einer intensiveren Wirkstoffpflege und ausgedehnter Massage.",
      "Kosmetik bedeutet für uns vor allem Entspannung und Genuss für Körper und Seele. Diese Behandlung ist dafür gemacht, den Alltag für eine Weile vollständig hinter sich zu lassen.",
      "Den genauen Ablauf stimmen wir nach der Hautanalyse auf Sie ab.",
    ],
    variants: [{ label: "Luxusbehandlung", price: 116, minutes: null }],
    priceOnRequest: false,
    forWhom: ["Besondere Anlässe", "Ausgeprägter Entspannungswunsch", "Als Geschenk"],
    faqs: [
      { q: "Wie lange dauert die Luxusbehandlung?", a: "Die Dauer stimmen wir bei der Terminvergabe mit Ihnen ab, da der Ablauf individuell zusammengestellt wird. Rufen Sie uns gerne an – wir planen die Zeit passend ein." },
      { q: "Worin unterscheidet sie sich von der klassischen Behandlung?", a: "Sie ist umfangreicher: mehr Zeit für Massage und eine intensivere Wirkstoffpflege. Was genau eingesetzt wird, entscheiden wir nach der Hautanalyse." },
      { q: "Eignet sie sich als Geschenk?", a: "Ja. Alle unsere Behandlungen sind auch als Gutschein erhältlich." },
    ],
    photo: "/fotos/wartebereich.jpg",
  },
  {
    slug: "tiefenreinigung",
    name: "Tiefenreinigung",
    category: "gesicht",
    icon: "tropfen",
    seriesName: "Soin Pureté",
    short: "Gründliche Klärung bei unreiner Haut.",
    lead: "Porentiefe Reinheit und pures Wohlfühlen: Soin Pureté befreit die Haut von Unreinheiten, reinigt und klärt sie gründlich.",
    body: [
      "Der Teint wirkt sofort klarer, die Poren verfeinert, unerwünschter Fettglanz verschwindet.",
      "Die Tiefenreinigung ist die Behandlung, die wir bei unreiner oder zu Glanz neigender Haut am häufigsten empfehlen – auch als Vorbereitung, bevor wir mit einer regelmäßigen Pflege beginnen.",
      "Für Schülerinnen und Schüler gilt ein reduzierter Preis.",
    ],
    variants: [
      { label: "Tiefenreinigung", price: 55, minutes: null },
      { label: "Tiefenreinigung – Schüler", price: 45, minutes: null, note: "Ermäßigt", reduced: true },
    ],
    priceOnRequest: false,
    forWhom: ["Unreine Haut", "Vergrößerte Poren", "Erste Behandlung bei jüngerer Haut"],
    faqs: [
      { q: "Für wen gilt der Schülerpreis?", a: "Für Schülerinnen und Schüler. Bringen Sie dafür bitte einen entsprechenden Nachweis mit." },
      { q: "Ist die Behandlung unangenehm?", a: "Die Ausreinigung kann kurz spürbar sein. Wir arbeiten so schonend wie möglich und stimmen das Tempo mit Ihnen ab – sagen Sie jederzeit Bescheid." },
      { q: "Wie oft ist eine Tiefenreinigung sinnvoll?", a: "Das hängt von Ihrem Hautbild ab. Nach der Behandlung sagen wir Ihnen ehrlich, welcher Abstand in Ihrem Fall sinnvoll ist." },
      { q: "Kann sie mit Microdermabrasion kombiniert werden?", a: "Ja, die Tiefenreinigung mit Microdermabrasion ist eine eigene Behandlung unserer Preisliste." },
    ],
    photo: "/fotos/kabine-detail.jpg",
  },
  {
    slug: "thalasso-behandlung",
    name: "Thalasso Behandlung",
    category: "gesicht",
    icon: "welle",
    seriesName: "Soin Thalasso Visage",
    short: "Algen-Feuchtigkeitsbehandlung.",
    lead: "Ideal für alle, die Wellness pur tanken wollen: Soin Thalasso Visage, die Power-Kur aus dem Meer.",
    body: [
      "Eine speziell auf den Hauttyp abgestimmte Wirkstoff-Ampulle wird auf die gereinigte Haut aufgetragen und kann unter der kühlenden Masque Thalasso ihre volle Wirkung entfalten.",
      "Gleichzeitig reinigt die Algenmaske die Haut tiefenwirksam und sorgt für lang anhaltende Feuchtigkeitszufuhr. Mikro-Algen regen den Stoffwechsel an und reparieren strapazierte Haut.",
      "Das Ergebnis ist ein Gefühl belebender Frische und wohltuender Entspannung. Die Haut ist straffer und optimal mit Feuchtigkeit versorgt – der perfekte Kurzurlaub für die Haut.",
    ],
    variants: [{ label: "Thalasso Behandlung", price: 100, minutes: null }],
    priceOnRequest: false,
    forWhom: ["Trockene, durstige Haut", "Nach Sonne, Heizungsluft oder Reisen", "Müde wirkender Teint"],
    faqs: [
      { q: "Was ist an der Maske besonders?", a: "Die Masque Thalasso kühlt spürbar und arbeitet mit Mikro-Algen. Sie wird nach der Wirkstoff-Ampulle aufgetragen, damit deren Wirkung sich darunter entfalten kann." },
      { q: "Kühlt die Maske stark?", a: "Sie ist deutlich kühlend – das empfinden die meisten als sehr angenehm. Wenn Sie kälteempfindlich sind, sagen Sie uns vorher Bescheid." },
      { q: "Eignet sich die Behandlung bei empfindlicher Haut?", a: "Das klären wir bei der Hautanalyse vor der Behandlung. Wenn eine andere Behandlung besser passt, sagen wir Ihnen das offen." },
    ],
  },
  {
    slug: "modellage-maria-galland",
    name: "Modellage Methode Maria Galland",
    category: "gesicht",
    icon: "maske",
    seriesName: "Soin Masque Modelant",
    short: "Selbsterwärmende Mineralienmaske.",
    lead: "Masque Modelant ist eine tiefenwirksame, sich selbst erwärmende Mineralienmaske.",
    body: [
      "Es gibt sie in drei Variationen: intensive Feuchtigkeit, Anti-Ageing-Pflege und als regulierende Behandlung bei unreiner Haut.",
      "Sie geht auf die unterschiedlichen Bedürfnisse jeder einzelnen Hautzone ein. Die gereinigte Haut wird zunächst mit einem Konzentrat auf die Modellage vorbereitet, bevor partienweise abgestimmte Wirkstoffe aufgetragen werden.",
      "Der thermische Effekt der nachfolgenden Maske optimiert das Einschleusen der Wirkstoffe. Die Haut fühlt sich straff und gefestigt an, der Teint strahlt.",
    ],
    variants: [{ label: "Modellage Methode Maria Galland", price: 100, minutes: null }],
    priceOnRequest: false,
    forWhom: ["Sichtbarer Sofort-Effekt gewünscht", "Vor besonderen Anlässen", "Unterschiedliche Bedürfnisse je Hautzone"],
    faqs: [
      { q: "Warum erwärmt sich die Maske?", a: "Die Mineralienmaske erwärmt sich selbst. Dieser thermische Effekt unterstützt das Einschleusen der zuvor aufgetragenen Wirkstoffe." },
      { q: "Welche der drei Variationen bekomme ich?", a: "Das entscheiden wir nach der Hautanalyse: intensive Feuchtigkeit, Anti-Ageing oder eine regulierende Variante bei unreiner Haut." },
      { q: "Ist die Wärme unangenehm?", a: "Sie wird von den meisten als angenehm empfunden. Sagen Sie uns jederzeit Bescheid, wenn es Ihnen zu warm wird." },
    ],
  },
  {
    slug: "microdermabrasion",
    name: "Microdermabrasion",
    category: "apparativ",
    icon: "kristall",
    seriesName: null,
    short: "Mechanisches Abtragen der obersten Hautschicht.",
    lead: "Spüren Sie, wie unsere intensiven Behandlungen Ihr Gesicht beleben.",
    body: [
      "Mit der Microdermabrasion arbeiten wir gezielt an Narben, Mimikfältchen und Pigmentflecken, die dadurch minimiert werden können.",
      "Eine ausführliche und professionelle Beratung wird vor jeder Behandlung durchgeführt, um auch hier eine optimale Pflege für Ihr Gesicht zu garantieren.",
      "In unserer Preisliste ist die Microdermabrasion in Kombination mit einer Tiefenreinigung aufgeführt – so verbinden wir Klärung und Abtragung in einem Termin.",
    ],
    variants: [{ label: "Tiefenreinigung mit Microdermabrasion", price: 84, minutes: null }],
    priceOnRequest: false,
    forWhom: ["Narben und Pigmentflecken", "Mimikfältchen", "Unebenes Hautbild"],
    faqs: [
      { q: "Wie fühlt sich die Behandlung an?", a: "Sie ist spürbar, aber gut auszuhalten. Wir stimmen die Intensität in der Beratung vorher mit Ihnen ab." },
      { q: "Ist die Haut danach gerötet?", a: "Eine leichte Rötung direkt nach der Behandlung ist möglich. Wie ausgeprägt sie ausfällt, hängt von Ihrer Haut und der gewählten Intensität ab – wir besprechen das vorab." },
      { q: "Kann ich das direkt vor einem Termin machen?", a: "Planen Sie lieber etwas Abstand ein. Wenn Sie einen konkreten Anlass haben, sagen Sie uns das bei der Terminvergabe, dann beraten wir Sie dazu." },
      { q: "Wird vorher beraten?", a: "Ja, immer. Vor jeder Microdermabrasion führen wir eine ausführliche Beratung durch." },
    ],
  },
  {
    slug: "mesoporation",
    name: "Mesoporation",
    category: "apparativ",
    icon: "puls",
    seriesName: null,
    short: "Wirkstoffe ohne Nadeln einschleusen.",
    lead: "Eine apparative Behandlung, mit der Wirkstoffe in tiefere Hautschichten eingebracht werden – ganz ohne Nadeln.",
    body: [
      "Die Mesoporation ergänzt unsere Gesichtsbehandlungen um eine gerätegestützte Wirkstoffeinschleusung.",
      "Wie bei allen intensiveren Behandlungen führen wir vorher eine ausführliche Beratung und eine Analyse Ihrer Haut durch.",
      "Ob die Mesoporation für Ihr Anliegen die passende Wahl ist, sagen wir Ihnen im Gespräch offen – auch dann, wenn eine andere Behandlung besser geeignet ist.",
    ],
    variants: [{ label: "Mesoporation", price: 100, minutes: null }],
    priceOnRequest: false,
    forWhom: ["Gezielte Wirkstoffpflege", "Anliegen, bei denen Pflege allein nicht ausreicht"],
    faqs: [
      { q: "Werden dabei Nadeln eingesetzt?", a: "Nein. Die Mesoporation arbeitet ohne Nadeln." },
      { q: "Wie viele Termine brauche ich?", a: "Das lässt sich pauschal nicht sagen. Nach der Beratung und der Hautanalyse schätzen wir das gemeinsam mit Ihnen ein." },
      { q: "Kann ich Mesoporation mit einer Gesichtsbehandlung verbinden?", a: "Sprechen Sie uns darauf an – wir planen den Termin dann entsprechend länger ein." },
    ],
  },
  {
    slug: "anti-age-behandlung",
    name: "Anti-Age-Behandlung",
    category: "apparativ",
    icon: "sanduhr",
    seriesName: null,
    short: "Auch mit Ionto Stim Muskelstimulation.",
    lead: "Für Haut, die an Spannkraft verloren hat – mit gerätegestützter Unterstützung.",
    body: [
      "Zu unseren Anti-Age-Behandlungen gehört auch Ionto Stim, eine biomechanische Muskelstimulation.",
      "Welche Kombination aus Wirkstoffpflege, Massage und apparativer Unterstützung für Sie sinnvoll ist, klären wir in der Beratung und nach der Analyse Ihrer Haut.",
      "Für diese Behandlung ist kein Festpreis veröffentlicht – wir nennen ihn Ihnen im Beratungsgespräch verbindlich, bevor wir beginnen.",
    ],
    variants: [],
    priceOnRequest: true,
    forWhom: ["Nachlassende Spannkraft", "Erste Linien und Fältchen", "Wunsch nach gerätegestützter Pflege"],
    faqs: [
      { q: "Was ist Ionto Stim?", a: "Eine biomechanische Muskelstimulation, die wir im Rahmen unserer Anti-Age-Behandlungen einsetzen. Details erklären wir Ihnen gerne im Beratungsgespräch." },
      { q: "Warum steht hier kein Preis?", a: "Weil die Behandlung individuell zusammengestellt wird. Wir nennen Ihnen den Preis verbindlich im Gespräch, bevor die Behandlung beginnt." },
      { q: "Kann ich vorher unverbindlich fragen?", a: "Ja, jederzeit – telefonisch unter +49 6201 878890 oder über die Terminanfrage auf dieser Seite." },
    ],
  },
  {
    slug: "aknebehandlung",
    name: "Aknebehandlung",
    category: "gesicht",
    icon: "klar",
    seriesName: null,
    short: "Behandlung bei stark unreiner Haut.",
    lead: "Eine auf unreine und zu Akne neigende Haut abgestimmte Behandlung.",
    body: [
      "Vor der Behandlung analysieren wir Ihre Haut und besprechen mit Ihnen, was in Ihrem Fall sinnvoll ist – und in welchem Abstand.",
      "Bei stark ausgeprägten oder entzündlichen Hautbildern sagen wir Ihnen offen, wenn eine ärztliche Abklärung der bessere erste Schritt ist. Kosmetische Behandlungen ersetzen keine medizinische Behandlung.",
      "Für diese Behandlung ist kein Festpreis veröffentlicht – wir nennen ihn Ihnen im Beratungsgespräch.",
    ],
    variants: [],
    priceOnRequest: true,
    forWhom: ["Stark unreine Haut", "Wiederkehrende Unreinheiten", "Begleitende Pflege"],
    faqs: [
      { q: "Ersetzt das eine ärztliche Behandlung?", a: "Nein. Wir arbeiten kosmetisch. Bei ausgeprägten oder entzündlichen Hautbildern empfehlen wir Ihnen eine ärztliche Abklärung und sagen Ihnen das auch offen." },
      { q: "Wie oft sollte ich kommen?", a: "Das hängt vom Hautbild ab und lässt sich erst nach der Analyse sinnvoll beantworten." },
      { q: "Warum steht hier kein Preis?", a: "Weil die Behandlung individuell zusammengestellt wird. Den Preis nennen wir Ihnen im Beratungsgespräch, bevor wir beginnen." },
    ],
  },
  {
    slug: "augen-und-brauen",
    name: "Augen & Brauen",
    category: "zusatz",
    icon: "auge",
    seriesName: "Soin Masque Modelant Yeux",
    short: "Färben, Form und Pflege der Augenpartie.",
    lead: "Für strahlende Augenblicke: Pflege und Definition rund um die Augen.",
    body: [
      "Zur Pflege und Glättung der zarten Augenpartie kommt bei der Augenmodellage ein wirkstoffreiches Retinol-Konzentrat zum Einsatz – passend bei Linien und Fältchen um die Augen. Anschließend kühlt und erfrischt die mineralstoffreiche Algenmaske die Haut.",
      "Sie spüren, wie Spuren von Stress und Müdigkeit verschwinden. Schwellungen und Augenringe werden gemildert.",
      `Das Färben von Wimpern und Augenbrauen sowie die Augenmodellage sind Zusatzbehandlungen. ${addOnRule}`,
    ],
    variants: [
      { label: "Wimpern färben", price: 14, minutes: null },
      { label: "Augenbrauen färben", price: 10, minutes: null },
      { label: "Essenz", price: 13, minutes: null },
      { label: "Augenmodellage inkl. Ampulle", price: 25, minutes: null },
    ],
    priceOnRequest: false,
    forWhom: ["Vor Urlaub oder Anlässen", "Müde wirkende Augenpartie", "Definierter Blick ohne tägliches Schminken"],
    faqs: [
      { q: "Kann ich nur die Augenbrauen färben lassen?", a: `Nein. ${addOnRule} Wir nehmen das Färben gerne während Ihres Behandlungstermins mit auf.` },
      { q: "Wie lange hält die Färbung?", a: "Das ist individuell verschieden und hängt unter anderem vom Haarwachstum ab. Wir sagen Ihnen nach dem ersten Mal, welcher Rhythmus bei Ihnen sinnvoll ist." },
      { q: "Was ist in der Augenmodellage enthalten?", a: "Ein Retinol-Konzentrat für die Augenpartie und anschließend eine kühlende, mineralstoffreiche Algenmaske. Die Ampulle ist im Preis enthalten." },
    ],
  },
];

export const treatmentBySlug = (slug: string): Treatment | undefined =>
  treatments.find((t) => t.slug === slug);

/** Behandlungen, die im Termin-Assistenten als Basis gewählt werden können. */
export const bookableTreatments = treatments.filter((t) => t.category !== "zusatz");

export const formatPrice = (value: number): string =>
  `${value.toFixed(2).replace(".", ",")} €`;

/**
 * Günstigster regulärer veröffentlichter Preis einer Behandlung.
 * Ermäßigte Sonderpreise (z. B. Schülerpreis) bleiben außen vor, damit
 * Übersichten keinen Preis versprechen, der nur für einen Teil der Gäste gilt.
 */
export const startingPrice = (t: Treatment): number | null => {
  const regulaer = t.variants.filter((v) => !v.reduced);
  if (regulaer.length === 0) return null;
  return Math.min(...regulaer.map((v) => v.price));
};

/**
 * Anzeigetext für Übersichten.
 * „ab“ steht nur dort, wo es tatsächlich mehrere reguläre Preise gibt —
 * ein ermäßigter Schülerpreis macht eine Behandlung nicht zur „ab“-Behandlung.
 */
export const priceLabel = (t: Treatment): string => {
  const regulaer = t.variants.filter((v) => !v.reduced);
  if (regulaer.length === 0) return "Preis auf Anfrage";
  const min = Math.min(...regulaer.map((v) => v.price));
  return regulaer.length > 1 ? `ab ${formatPrice(min)}` : formatPrice(min);
};

export const priceNote =
  "Alle Preise in Euro inkl. gesetzlicher Mehrwertsteuer. Es gilt die im Studio ausgehängte Preisliste.";
