/** Hauptnavigation: bewusst kurz, damit sie auch mobil ohne Burger sichtbar bleibt. */
export interface NavItem {
  readonly href: string;
  readonly label: string;
  /** Kurzform für sehr schmale Displays. */
  readonly short: string;
}

export const mainNav: readonly NavItem[] = [
  { href: "/behandlungen", label: "Behandlungen", short: "Pflege" },
  { href: "/preise", label: "Preise", short: "Preise" },
  { href: "/studio", label: "Studio", short: "Studio" },
  { href: "/gutschein", label: "Gutschein", short: "Gutschein" },
  { href: "/termin", label: "Termin", short: "Termin" },
];

export const legalNav: readonly NavItem[] = [
  { href: "/impressum", label: "Impressum", short: "Impressum" },
  { href: "/datenschutz", label: "Datenschutz", short: "Datenschutz" },
];
