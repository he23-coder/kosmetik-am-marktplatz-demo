/**
 * Zentrale Stammdaten des Studios.
 * Jeder Wert stammt aus einer geprüften Quelle (siehe docs/source-audit.md).
 * Nicht belegte Angaben stehen bewusst auf `null` und werden nirgends erfunden.
 */

export interface OpeningRow {
  /** Wochentage nach ISO (1 = Montag … 7 = Sonntag) */
  readonly days: readonly number[];
  readonly label: string;
  readonly value: string;
  readonly closed: boolean;
}

export const business = {
  name: "Kosmetik am Marktplatz",
  legalName: "Nadja Gambino Kosmetik am Marktplatz",
  owner: "Nadja Gambino",
  claim: "Mehr als nur Kosmetik",
  foundedNote: "Dipl. Kosmetikerin seit 2000",

  address: {
    street: "Hauptstraße 122",
    postalCode: "69469",
    city: "Weinheim",
    region: "Baden-Württemberg",
    country: "Deutschland",
    countryCode: "DE",
  },

  /** Geprüft über Google und OpenStreetMap – Eckhaus Hauptstraße / Marktplatz */
  geo: { lat: 49.546106, lng: 8.6725755, plusCode: "GMWF+C2 Weinheim" },

  phone: { display: "+49 6201 878890", href: "tel:+496201878890" },

  /** Auf der bestehenden Website ist keine E-Mail-Adresse veröffentlicht. */
  email: null,

  website: "https://www.kosmetik-am-marktplatz.de/",

  /** Wortlaut der veröffentlichten Öffnungszeiten – es gibt keine Uhrzeiten. */
  opening: {
    rows: [
      { days: [1], label: "Montag", value: "Geschlossen", closed: true },
      { days: [2, 3, 4, 5, 6], label: "Dienstag – Samstag", value: "Termine nach Vereinbarung", closed: false },
    ] as readonly OpeningRow[],
    note: "Wir arbeiten ausschließlich mit Terminen, damit für jede Behandlung genug Zeit bleibt.",
    /** Sonntag ist nicht veröffentlicht und wird daher nicht als Terminzeit angeboten. */
    appointmentDays: [2, 3, 4, 5, 6] as readonly number[],
  },

  /** Ausschließlich verwendete Pflegeserie laut eigener Website. */
  partnerBrand: {
    name: "Maria Galland Paris",
    note: "Wir arbeiten mit den Pflege- und Behandlungslinien von Maria Galland Paris.",
  },

  /** Zusatzleistungen laut Seite „Services“. */
  studioServices: [
    "Kaffee oder gekühltes Wasser",
    "Flexible Terminabsprache nach Vereinbarung",
    "Hautanalyse vor jeder Behandlung",
    "Alle Behandlungen auch als Gutschein",
  ],

  legal: {
    /** Wortlaut wie im bestehenden Impressum veröffentlicht. */
    vatIdLabel: "Umsatzsteuer-Identifikationsnummer",
    vatId: "83 701 962 246",
  },
} as const;

export const googleProfile = {
  /** Eindeutig verifiziert über Name, Anschrift, Telefon und Website. */
  placeId: "ChIJDdAbwT7bl0cRjmigG0GuyfE",
  cid: "17422648228119079054",
  rating: 4.7,
  /** Die Gesamtzahl der Rezensionen konnte nicht geprüft werden und wird nicht gezeigt. */
  reviewCount: null,
  checkedOn: "2026-08-29",
  profileUrl: "https://www.google.com/maps/place/?q=place_id:ChIJDdAbwT7bl0cRjmigG0GuyfE",
  reviewsUrl: "https://search.google.com/local/reviews?placeid=ChIJDdAbwT7bl0cRjmigG0GuyfE",
  writeReviewUrl: "https://search.google.com/local/writereview?placeid=ChIJDdAbwT7bl0cRjmigG0GuyfE",
  directionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=Kosmetik+am+Marktplatz%2C+Hauptstra%C3%9Fe+122%2C+69469+Weinheim&destination_place_id=ChIJDdAbwT7bl0cRjmigG0GuyfE",
} as const;

export const addressLine = `${business.address.street}, ${business.address.postalCode} ${business.address.city}`;
