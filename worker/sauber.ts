/**
 * Eingaben bereinigen, bevor sie in eine E-Mail gelangen.
 * Steuerzeichen werden durch Leerzeichen ersetzt, damit sich keine
 * zusätzlichen Kopfzeilen in die Nachricht schmuggeln lassen.
 */
export function sauber(wert: unknown, maxLaenge = 400): string {
  if (typeof wert !== "string") return "";
  let text = "";
  for (const zeichen of wert) {
    const code = zeichen.codePointAt(0) ?? 0;
    text += code < 32 || code === 127 ? " " : zeichen;
  }
  return text.trim().slice(0, maxLaenge);
}
