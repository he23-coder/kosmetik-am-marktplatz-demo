import { business } from "@/data/business";

/** Wochentag (1 = Montag … 7 = Sonntag) in der Zeitzone des Studios. */
export function heutigerTag(jetzt: Date = new Date()): number {
  const name = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Berlin",
    weekday: "short",
  }).format(jetzt);
  const tage: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
  return tage[name] ?? 1;
}

export interface Tagesstatus {
  readonly terminTag: boolean;
  readonly text: string;
}

/**
 * Aussage zum heutigen Tag – ausschließlich auf Grundlage der veröffentlichten
 * Zeiten. Es werden keine Uhrzeiten behauptet, weil das Studio keine veröffentlicht.
 */
export function tagesstatus(jetzt: Date = new Date()): Tagesstatus {
  const tag = heutigerTag(jetzt);
  if (business.opening.appointmentDays.includes(tag)) {
    return { terminTag: true, text: "Heute Termine nach Vereinbarung" };
  }
  if (tag === 1) return { terminTag: false, text: "Heute geschlossen — montags ist Ruhetag" };
  return { terminTag: false, text: "Heute keine Termine — wir sind Dienstag wieder da" };
}

/** Nächster wählbarer Termintag ab einem Datum, als YYYY-MM-DD. */
export function naechsterTermintag(ab: Date = new Date()): string {
  const d = new Date(ab);
  d.setDate(d.getDate() + 1);
  for (let i = 0; i < 14; i += 1) {
    const iso = d.toISOString().slice(0, 10);
    const wochentag = ((d.getUTCDay() + 6) % 7) + 1;
    if (business.opening.appointmentDays.includes(wochentag)) return iso;
    d.setDate(d.getDate() + 1);
  }
  return d.toISOString().slice(0, 10);
}
