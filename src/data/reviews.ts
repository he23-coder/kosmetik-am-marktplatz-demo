/**
 * Google-Rezensionen.
 *
 * Das Unternehmensprofil ist eindeutig verifiziert (Name, Anschrift, Telefon und
 * Website stimmen überein) – siehe docs/source-audit.md. Der Wortlaut einzelner
 * Rezensionen liegt jedoch nicht in geprüfter Form vor.
 *
 * Deshalb ist diese Liste leer. Es wird keine Rezension erfunden, ergänzt,
 * gekürzt oder sinngemäß nachgebaut. Sobald geprüfte Rezensionen vorliegen,
 * genügt es, sie hier einzutragen: Das Karussell erscheint dann automatisch.
 */
export interface GoogleReview {
  readonly id: string;
  readonly author: string;
  readonly rating: number;
  readonly text: string;
  /** Angezeigtes Datum oder Alter, genau wie bei Google ausgewiesen. */
  readonly date: string;
  /** Direkter Permalink, falls vorhanden – sonst null (Fallback: Profilliste). */
  readonly permalink: string | null;
}

export const googleReviews: readonly GoogleReview[] = [];

/** Rotationsdauer je Rezension – lang genug, um in Ruhe zu lesen. */
export const reviewAutoplayMs = 9000;
