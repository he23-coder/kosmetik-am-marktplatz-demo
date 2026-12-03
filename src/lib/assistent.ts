/**
 * Termin-Assistent.
 *
 * Drei Schritte, ein mitlaufendes Ticket und eine Zusammenfassung, die sich
 * beim Tippen mitschreibt. Preise und Dauern stammen ausschließlich aus den
 * eingebetteten Stammdaten – hier steht kein Betrag noch einmal von Hand.
 *
 * Die Übertragung liegt bewusst in `anfrageSenden()`. Diese Funktion lässt sich
 * gegen einen anderen Transportweg tauschen, ohne die Oberfläche anzufassen.
 */
import { formatPrice } from "./preis";

interface Variante { label: string; price: number; minutes: number | null }
interface Behandlung {
  slug: string; name: string; kategorie: string; kategorieName: string;
  aufAnfrage: boolean; varianten: Variante[];
}
interface Zusatz { id: string; name: string; price: number }
interface Stammdaten { behandlungen: Behandlung[]; zusatz: Zusatz[]; telefon: string }

export interface Anfrage {
  behandlung: string;
  behandlungSlug: string;
  bereich: string;
  ausfuehrung: string | null;
  dauer: string;
  preis: string;
  zusatz: string[];
  gesamt: string;
  wunschDatum: string;
  wunschZeit: string;
  altDatum: string;
  altZeit: string;
  name: string;
  email: string;
  telefon: string;
  kontaktweg: string;
  nachricht: string;
}

const WOCHENTAGE_OFFEN = [2, 3, 4, 5, 6];

const datumLang = (iso: string): string => {
  if (!iso) return "";
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("de-DE", {
    weekday: "long", day: "2-digit", month: "long", year: "numeric",
  }).format(d);
};

const wochentagVon = (iso: string): number => {
  const d = new Date(`${iso}T12:00:00`);
  return ((d.getDay() + 6) % 7) + 1;
};

export function assistentStarten(wurzel: HTMLElement): void {
  const datenKnoten = document.querySelector<HTMLScriptElement>("[data-assistent-daten]");
  const form = wurzel.querySelector<HTMLFormElement>("[data-form]");
  if (!datenKnoten || !form) return;

  const stamm: Stammdaten = JSON.parse(datenKnoten.textContent || "{}");
  const behandlungVon = new Map(stamm.behandlungen.map((b) => [b.slug, b]));
  const zusatzVon = new Map(stamm.zusatz.map((z) => [z.id, z]));

  const schritte = Array.from(form.querySelectorAll<HTMLFieldSetElement>("[data-schritt]"));
  const punkte = Array.from(wurzel.querySelectorAll<HTMLLIElement>("[data-schritt-punkt]"));
  const behandlungFelder = Array.from(form.querySelectorAll<HTMLInputElement>("[data-behandlung]"));
  const zusatzFelder = Array.from(form.querySelectorAll<HTMLInputElement>("[data-zusatz]"));
  const variantenBlock = form.querySelector<HTMLElement>("[data-variantenblock]")!;
  const variantenFeld = form.querySelector<HTMLElement>("[data-varianten]")!;
  const regel = form.querySelector<HTMLElement>("[data-regel]")!;
  const regelText = regel.querySelector("span")!;

  const ticket = wurzel.querySelector<HTMLElement>("[data-ticket]")!;
  const ticketKategorie = wurzel.querySelector<HTMLElement>("[data-ticket-kategorie]")!;
  const ticketName = wurzel.querySelector<HTMLElement>("[data-ticket-name]")!;
  const ticketDauer = wurzel.querySelector<HTMLElement>("[data-ticket-dauer]")!;
  const ticketPreis = wurzel.querySelector<HTMLElement>("[data-ticket-preis]")!;
  const aendern = wurzel.querySelector<HTMLButtonElement>("[data-aendern]")!;

  const zurueck = wurzel.querySelector<HTMLButtonElement>("[data-zurueck]")!;
  const weiter = wurzel.querySelector<HTMLButtonElement>("[data-weiter]")!;
  const senden = wurzel.querySelector<HTMLButtonElement>("[data-senden]")!;
  const schrittfehler = wurzel.querySelector<HTMLElement>("[data-schrittfehler]")!;
  const zusammenfassung = wurzel.querySelector<HTMLElement>("[data-zusammenfassung]")!;

  const erfolg = wurzel.querySelector<HTMLElement>("[data-erfolg]")!;
  const erfolgText = wurzel.querySelector<HTMLElement>("[data-erfolg-text]")!;
  const vorgang = wurzel.querySelector<HTMLElement>("[data-vorgang]")!;
  const panne = wurzel.querySelector<HTMLElement>("[data-panne]")!;
  const panneTitel = wurzel.querySelector<HTMLElement>("[data-panne-titel]")!;
  const panneText = wurzel.querySelector<HTMLElement>("[data-panne-text]")!;

  let aktuell = 1;
  let variantenIndex = 0;

  // ---------------------------------------------------------------- Helfer
  const feld = <T extends HTMLElement>(name: string) =>
    form.querySelector<T>(`[name="${name}"]`);

  const fehlerZeigen = (name: string, text: string) => {
    const p = form.querySelector<HTMLElement>(`[data-fehler="${name}"]`);
    const eingabe = feld<HTMLInputElement>(name);
    if (p) { p.textContent = text; p.hidden = false; }
    eingabe?.setAttribute("aria-invalid", "true");
  };

  const fehlerLoeschen = (name?: string) => {
    const auswahl = name ? `[data-fehler="${name}"]` : "[data-fehler]";
    form.querySelectorAll<HTMLElement>(auswahl).forEach((p) => { p.hidden = true; p.textContent = ""; });
    const felder = name ? [feld<HTMLInputElement>(name)] : Array.from(form.querySelectorAll<HTMLInputElement>("[aria-invalid]"));
    felder.forEach((f) => f?.removeAttribute("aria-invalid"));
    schrittfehler.hidden = true;
  };

  const aktuelleBehandlung = (): Behandlung | undefined => {
    const gewaehlt = behandlungFelder.find((f) => f.checked);
    return gewaehlt ? behandlungVon.get(gewaehlt.value) : undefined;
  };

  const aktuelleVariante = (b: Behandlung | undefined): Variante | undefined =>
    b && b.varianten.length > 0 ? (b.varianten[variantenIndex] ?? b.varianten[0]) : undefined;

  const gewaehlteZusaetze = (): Zusatz[] =>
    zusatzFelder.filter((f) => f.checked).map((f) => zusatzVon.get(f.value)!).filter(Boolean);

  const gesamtPreis = (): number | null => {
    const b = aktuelleBehandlung();
    if (!b) return null;
    const v = aktuelleVariante(b);
    const basis = v?.price ?? null;
    const zus = gewaehlteZusaetze().reduce((s, z) => s + z.price, 0);
    if (basis === null) return zus > 0 ? zus : null;
    return basis + zus;
  };

  // ------------------------------------------------------------- Zeichnung
  const variantenZeichnen = (b: Behandlung | undefined) => {
    if (!b || b.varianten.length < 2) {
      variantenBlock.hidden = true;
      variantenFeld.replaceChildren();
      variantenIndex = 0;
      return;
    }
    variantenBlock.hidden = false;
    variantenFeld.replaceChildren(
      ...b.varianten.map((v, i) => {
        const label = document.createElement("label");
        const input = document.createElement("input");
        input.type = "radio";
        input.name = "variante";
        input.value = String(i);
        input.checked = i === variantenIndex;
        input.addEventListener("change", () => { variantenIndex = i; alles(); });
        const span = document.createElement("span");
        span.textContent = `${v.label} · ${formatPrice(v.price)}`;
        label.append(input, span);
        return label;
      }),
    );
  };

  const ticketZeichnen = () => {
    const b = aktuelleBehandlung();
    if (!b) { ticket.hidden = true; return; }
    const v = aktuelleVariante(b);
    const zus = gewaehlteZusaetze();
    const gesamt = gesamtPreis();

    ticket.hidden = aktuell === 1;
    ticketKategorie.textContent = b.kategorieName;
    ticketName.textContent = zus.length
      ? `${b.name} + ${zus.length} ${zus.length === 1 ? "Zusatz" : "Zusätze"}`
      : b.name;
    ticketDauer.textContent = v?.minutes ? `${v.minutes} Minuten` : "Dauer nach Absprache";
    ticketPreis.textContent = gesamt === null ? "Preis auf Anfrage" : formatPrice(gesamt);
  };

  const zusammenfassungZeichnen = () => {
    const b = aktuelleBehandlung();
    const v = aktuelleVariante(b);
    const zus = gewaehlteZusaetze();
    const gesamt = gesamtPreis();

    const wert = (s: string | undefined | null, offen = "noch offen") =>
      s && s.trim() ? { text: s, offen: false } : { text: offen, offen: true };

    const wunschDatum = (feld<HTMLInputElement>("wunschDatum")?.value) || "";
    const wunschZeit = (feld<HTMLInputElement>("wunschZeit")?.value) || "";
    const altDatum = (feld<HTMLInputElement>("altDatum")?.value) || "";
    const altZeit = (feld<HTMLInputElement>("altZeit")?.value) || "";
    const kontaktweg = (feld<HTMLSelectElement>("kontaktweg")?.value) || "telefon";

    const zeilen: Array<[string, { text: string; offen: boolean }]> = [
      ["Bereich", wert(b?.kategorieName)],
      ["Behandlung", wert(b?.name)],
    ];
    if (b && b.varianten.length > 1) zeilen.push(["Ausführung", wert(v?.label)]);
    zeilen.push(["Dauer", wert(v?.minutes ? `${v.minutes} Minuten` : "nach Absprache")]);
    if (zus.length) zeilen.push(["Zusatz", wert(zus.map((z) => z.name).join(", "))]);
    zeilen.push(["Preis", wert(gesamt === null ? "auf Anfrage" : formatPrice(gesamt))]);
    zeilen.push(["Wunschtermin", wert(datumLang(wunschDatum))]);
    zeilen.push(["Uhrzeit", wert(wunschZeit ? `${wunschZeit} Uhr` : "")]);
    if (altDatum || altZeit) {
      zeilen.push(["Alternative", wert([datumLang(altDatum), altZeit ? `${altZeit} Uhr` : ""].filter(Boolean).join(", "))]);
    }
    zeilen.push(["Name", wert(feld<HTMLInputElement>("name")?.value)]);
    zeilen.push(["E-Mail", wert(feld<HTMLInputElement>("email")?.value)]);
    const tel = feld<HTMLInputElement>("telefon")?.value;
    if (tel) zeilen.push(["Telefon", wert(tel)]);
    zeilen.push(["Antwort per", wert(kontaktweg === "email" ? "E-Mail" : "Telefon")]);
    const notiz = feld<HTMLTextAreaElement>("nachricht")?.value;
    if (notiz) zeilen.push(["Anmerkungen", wert(notiz)]);

    zusammenfassung.replaceChildren(
      ...zeilen.map(([k, v2]) => {
        const div = document.createElement("div");
        const dt = document.createElement("dt");
        dt.textContent = k;
        const dd = document.createElement("dd");
        dd.textContent = v2.text;
        if (v2.offen) dd.setAttribute("data-offen", "");
        div.append(dt, dd);
        return div;
      }),
    );
  };

  const zusatzFreigeben = () => {
    const frei = Boolean(aktuelleBehandlung());
    zusatzFelder.forEach((f) => {
      f.disabled = !frei;
      if (!frei) f.checked = false;
    });
    regel.dataset.frei = frei ? "ja" : "nein";
    regelText.textContent = frei
      ? "Sie können jetzt Zusatzbehandlungen zu Ihrer Gesichtsbehandlung hinzufügen."
      : "Zusatzbehandlungen buchen wir ausschließlich gemeinsam mit einer Gesichtsbehandlung. Wählen Sie zuerst eine Behandlung.";
  };

  const schrittZeichnen = () => {
    schritte.forEach((s) => { s.hidden = Number(s.dataset.schritt) !== aktuell; });
    punkte.forEach((p) => {
      const n = Number(p.dataset.schrittPunkt);
      if (n === aktuell) p.setAttribute("aria-current", "step");
      else p.removeAttribute("aria-current");
      if (n < aktuell) p.setAttribute("data-erledigt", "");
      else p.removeAttribute("data-erledigt");
    });
    zurueck.hidden = aktuell === 1;
    weiter.hidden = aktuell === 3;
    senden.hidden = aktuell !== 3;
    ticketZeichnen();
  };

  const alles = () => {
    zusatzFreigeben();
    ticketZeichnen();
    zusammenfassungZeichnen();
  };

  // ------------------------------------------------------------- Prüfungen
  const schrittPruefen = (nr: number): boolean => {
    fehlerLoeschen();
    if (nr === 1) {
      if (!aktuelleBehandlung()) {
        fehlerZeigen("behandlung", "Bitte wählen Sie eine Behandlung aus.");
        behandlungFelder[0]?.focus();
        return false;
      }
      return true;
    }

    if (nr === 2) {
      const datum = feld<HTMLInputElement>("wunschDatum")!;
      const zeit = feld<HTMLInputElement>("wunschZeit")!;
      let gut = true;

      if (!datum.value) {
        fehlerZeigen("wunschDatum", "Bitte wählen Sie ein Wunschdatum.");
        gut = false;
      } else if (!WOCHENTAGE_OFFEN.includes(wochentagVon(datum.value))) {
        fehlerZeigen("wunschDatum", "An diesem Tag vergeben wir keine Termine. Wir sind Dienstag bis Samstag für Sie da.");
        gut = false;
      } else if (datum.value < (datum.min || "")) {
        fehlerZeigen("wunschDatum", "Bitte wählen Sie ein Datum in der Zukunft.");
        gut = false;
      }

      if (!zeit.value) {
        fehlerZeigen("wunschZeit", "Bitte geben Sie eine Uhrzeit an.");
        gut = false;
      }

      const alt = feld<HTMLInputElement>("altDatum")!;
      if (alt.value && !WOCHENTAGE_OFFEN.includes(wochentagVon(alt.value))) {
        fehlerZeigen("altDatum", "Auch der Alternativtermin sollte zwischen Dienstag und Samstag liegen.");
        gut = false;
      }

      if (!gut) form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return gut;
    }

    // Schritt 3
    let gut = true;
    const name = feld<HTMLInputElement>("name")!;
    const mail = feld<HTMLInputElement>("email")!;
    const tel = feld<HTMLInputElement>("telefon")!;
    const weg = feld<HTMLSelectElement>("kontaktweg")!;
    const ok = feld<HTMLInputElement>("zustimmung")!;

    if (name.value.trim().length < 2) { fehlerZeigen("name", "Bitte nennen Sie uns Ihren Namen."); gut = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail.value.trim())) {
      fehlerZeigen("email", "Bitte prüfen Sie Ihre E-Mail-Adresse."); gut = false;
    }
    if (weg.value === "telefon" && tel.value.trim().length < 6) {
      fehlerZeigen("telefon", "Für eine Antwort per Telefon brauchen wir Ihre Nummer."); gut = false;
    }
    if (!ok.checked) { fehlerZeigen("zustimmung", "Bitte stimmen Sie der Verarbeitung Ihrer Angaben zu."); gut = false; }

    if (!gut) form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    return gut;
  };

  const zuSchritt = (nr: number) => {
    aktuell = Math.min(3, Math.max(1, nr));
    fehlerLoeschen();
    schrittZeichnen();
    zusammenfassungZeichnen();
    const kopf = wurzel.querySelector<HTMLElement>(".assistent__kopf") ?? wurzel;
    const y = kopf.getBoundingClientRect().top + window.scrollY - (parseInt(getComputedStyle(document.documentElement).getPropertyValue("--kopf-hoehe")) || 68) - 16;
    window.scrollTo({ top: Math.max(0, y), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    schritte.find((s) => Number(s.dataset.schritt) === aktuell)
      ?.querySelector<HTMLElement>("h3")?.setAttribute("tabindex", "-1");
  };

  // -------------------------------------------------------------- Ereignisse
  behandlungFelder.forEach((f) =>
    f.addEventListener("change", () => {
      variantenIndex = 0;
      variantenZeichnen(behandlungVon.get(f.value));
      fehlerLoeschen("behandlung");
      alles();
    }),
  );
  zusatzFelder.forEach((f) => f.addEventListener("change", alles));
  form.querySelectorAll<HTMLElement>("[data-live], [data-datum], [data-zeit], [data-alt-datum], [data-alt-zeit]")
    .forEach((f) => {
      f.addEventListener("input", zusammenfassungZeichnen);
      f.addEventListener("change", zusammenfassungZeichnen);
    });

  aendern.addEventListener("click", () => zuSchritt(1));
  zurueck.addEventListener("click", () => zuSchritt(aktuell - 1));
  weiter.addEventListener("click", () => { if (schrittPruefen(aktuell)) zuSchritt(aktuell + 1); });

  // --------------------------------------------------------------- Absenden
  const anfrageLesen = (): Anfrage => {
    const b = aktuelleBehandlung()!;
    const v = aktuelleVariante(b);
    const zus = gewaehlteZusaetze();
    const gesamt = gesamtPreis();
    const l = (n: string) => (feld<HTMLInputElement>(n)?.value ?? "").trim();
    return {
      behandlung: b.name,
      behandlungSlug: b.slug,
      bereich: b.kategorieName,
      ausfuehrung: b.varianten.length > 1 ? (v?.label ?? null) : null,
      dauer: v?.minutes ? `${v.minutes} Minuten` : "nach Absprache",
      preis: v ? formatPrice(v.price) : "auf Anfrage",
      zusatz: zus.map((z) => `${z.name} (${formatPrice(z.price)})`),
      gesamt: gesamt === null ? "auf Anfrage" : formatPrice(gesamt),
      wunschDatum: datumLang(l("wunschDatum")),
      wunschZeit: l("wunschZeit"),
      altDatum: datumLang(l("altDatum")),
      altZeit: l("altZeit"),
      name: l("name"),
      email: l("email"),
      telefon: l("telefon"),
      kontaktweg: (feld<HTMLSelectElement>("kontaktweg")?.value === "email") ? "E-Mail" : "Telefon",
      nachricht: (feld<HTMLTextAreaElement>("nachricht")?.value ?? "").trim(),
    };
  };

  const alsText = (a: Anfrage): string =>
    [
      `Terminanfrage`,
      `Bereich: ${a.bereich}`,
      `Behandlung: ${a.behandlung}${a.ausfuehrung ? ` (${a.ausfuehrung})` : ""}`,
      `Dauer: ${a.dauer}`,
      a.zusatz.length ? `Zusatz: ${a.zusatz.join(", ")}` : "",
      `Preis gesamt: ${a.gesamt}`,
      `Wunschtermin: ${a.wunschDatum}, ${a.wunschZeit} Uhr`,
      a.altDatum || a.altZeit ? `Alternative: ${a.altDatum} ${a.altZeit}` : "",
      `Name: ${a.name}`,
      `E-Mail: ${a.email}`,
      a.telefon ? `Telefon: ${a.telefon}` : "",
      `Antwort per: ${a.kontaktweg}`,
      a.nachricht ? `Anmerkungen: ${a.nachricht}` : "",
    ].filter(Boolean).join("\n");

  /** Einziger Berührungspunkt zum Transport. */
  const anfrageSenden = async (a: Anfrage): Promise<Response> =>
    fetch("/api/termin", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(a),
    });

  let letzte: Anfrage | null = null;

  const absenden = async () => {
    if (!schrittPruefen(3)) return;
    letzte = anfrageLesen();

    senden.disabled = true;
    const alterText = senden.innerHTML;
    senden.textContent = "Wird gesendet …";
    erfolg.hidden = true;
    panne.hidden = true;

    try {
      const antwort = await anfrageSenden(letzte);
      const inhalt = await antwort.json().catch(() => ({}) as Record<string, unknown>);

      if (antwort.ok) {
        form.hidden = true;
        ticket.hidden = true;
        wurzel.querySelector<HTMLElement>("[data-fortschritt]")!.hidden = true;
        erfolgText.textContent = String(
          inhalt.nachricht ??
            "Wir melden uns bei Ihnen, um den Termin zu bestätigen.",
        );
        vorgang.textContent = String(inhalt.vorgang ?? "—");
        erfolg.hidden = false;
        erfolg.querySelector<HTMLElement>("h3")?.focus();
      } else {
        panneTitel.textContent = "Die Anfrage konnte nicht übermittelt werden";
        panneText.textContent = String(
          inhalt.nachricht ??
            `Bitte rufen Sie uns kurz an — wir vergeben den Termin dann direkt am Telefon.`,
        );
        panne.hidden = false;
      }
    } catch {
      panneTitel.textContent = "Keine Verbindung zu unserem Server";
      panneText.textContent =
        "Bitte prüfen Sie Ihre Internetverbindung oder rufen Sie uns an — wir vergeben den Termin dann direkt am Telefon.";
      panne.hidden = false;
    } finally {
      senden.disabled = false;
      senden.innerHTML = alterText;
    }
  };

  form.addEventListener("submit", (e) => { e.preventDefault(); void absenden(); });

  wurzel.querySelector<HTMLButtonElement>("[data-erneut]")?.addEventListener("click", () => {
    panne.hidden = true;
    void absenden();
  });

  wurzel.querySelector<HTMLButtonElement>("[data-kopieren]")?.addEventListener("click", async (e) => {
    if (!letzte) return;
    const knopf = e.currentTarget as HTMLButtonElement;
    try {
      await navigator.clipboard.writeText(alsText(letzte));
      knopf.textContent = "Angaben kopiert";
    } catch {
      knopf.textContent = "Kopieren nicht möglich";
    }
    window.setTimeout(() => { knopf.textContent = "Angaben kopieren"; }, 2600);
  });

  wurzel.querySelector<HTMLButtonElement>("[data-neu]")?.addEventListener("click", () => {
    form.reset();
    form.hidden = false;
    erfolg.hidden = true;
    wurzel.querySelector<HTMLElement>("[data-fortschritt]")!.hidden = false;
    variantenIndex = 0;
    variantenZeichnen(undefined);
    zuSchritt(1);
    alles();
  });

  // ----------------------------------------------------- Vorauswahl / Deeplink
  const parameter = new URLSearchParams(window.location.search);
  const gewuenscht = wurzel.dataset.vorauswahl || parameter.get("behandlung") || "";

  if (gewuenscht && behandlungVon.has(gewuenscht)) {
    const treffer = behandlungFelder.find((f) => f.value === gewuenscht);
    if (treffer) {
      treffer.checked = true;
      const b = behandlungVon.get(gewuenscht)!;
      const vIndex = Number(parameter.get("variante") ?? "0");
      variantenIndex = Number.isInteger(vIndex) && vIndex >= 0 && vIndex < b.varianten.length ? vIndex : 0;
      variantenZeichnen(b);
      zusatzFreigeben();
      (parameter.get("zusatz") ?? "").split(",").filter(Boolean).forEach((id) => {
        const z = zusatzFelder.find((f) => f.value === id);
        if (z) z.checked = true;
      });
    }
  }

  variantenZeichnen(aktuelleBehandlung());
  schrittZeichnen();
  alles();
}
