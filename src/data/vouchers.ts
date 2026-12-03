/**
 * Gutscheine.
 *
 * Das Studio gibt Gutscheine für alle angebotenen Behandlungen aus. Beträge, die
 * hier als Vorschlag erscheinen, entsprechen den veröffentlichten Behandlungspreisen.
 */
import { treatments, formatPrice, startingPrice } from "./services";

export interface VoucherOccasion {
  readonly id: string;
  readonly label: string;
  readonly greeting: string;
}

export interface DeliveryOption {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly price: number;
  readonly icon: "pdf" | "brief";
}

/** Vorschlagsbeträge – abgeleitet aus echten Behandlungspreisen. */
export const suggestedAmounts: readonly number[] = [45, 60, 74, 100, 116];

export const occasions: readonly VoucherOccasion[] = [
  { id: "geburtstag", label: "Geburtstag", greeting: "Alles Liebe zum Geburtstag" },
  { id: "danke", label: "Danke", greeting: "Danke, dass es dich gibt" },
  { id: "weihnachten", label: "Weihnachten", greeting: "Frohe Weihnachten" },
  { id: "muttertag", label: "Muttertag", greeting: "Für dich, Mama" },
  { id: "ohne", label: "Ohne Anlass", greeting: "Zeit für dich" },
];

export const deliveryOptions: readonly DeliveryOption[] = [
  {
    id: "pdf",
    label: "Als PDF zum Ausdrucken",
    description: "Direkt nach dem Kauf per E-Mail – auch für kurzfristige Geschenke.",
    price: 0,
    icon: "pdf",
  },
  {
    id: "abholung",
    label: "Gedruckt im Studio abholen",
    description: "Wir legen den Gutschein für Sie in unserem Studio bereit.",
    price: 0,
    icon: "brief",
  },
];

/**
 * Behandlungen, die als Gutschein-Vorlage angeboten werden.
 * Zusatzbehandlungen bleiben außen vor: Sie sind laut Preisliste nur gemeinsam
 * mit einer Gesichtsbehandlung buchbar und taugen deshalb nicht als Geschenk.
 */
export const voucherTreatments = treatments
  .filter((t) => t.variants.length > 0 && t.category !== "zusatz")
  .map((t) => ({
    slug: t.slug,
    name: t.name,
    icon: t.icon,
    price: startingPrice(t)!,
    priceLabel: formatPrice(startingPrice(t)!),
    short: t.short,
  }));
