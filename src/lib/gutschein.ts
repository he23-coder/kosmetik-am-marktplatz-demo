/**
 * Gutschein-Kauf.
 *
 * Drei Schritte mit lebender Vorschau des Gutscheins. Die Zahlung läuft über
 * `zahlungStarten()` — diese Funktion ist der einzige Berührungspunkt zum
 * Zahlungsdienstleister und lässt sich austauschen, ohne die Oberfläche zu ändern.
 *
 * Solange kein Zahlungsdienst eingerichtet ist, wird **kein** erfolgreicher Kauf
 * vorgetäuscht: Der Abschluss nennt den tatsächlichen Stand und den Weg, auf dem
 * der Gutschein sofort erhältlich ist.
 */
import { formatPrice } from "./preis";

interface KaufDaten {
  behandlungen: Array<{ slug: string; name: string; price: number }>;
  anlaesse: Array<{ id: string; label: string; greeting: string }>;
  zustellung: Array<{ id: string; label: string; price: number }>;
  telefon: string;
}

interface Bestellung {
  wert: number | null;
  was: string;
  anlass: string;
  gruss: string;
  an: string;
  von: string;
  widmung: string;
  zustellung: string;
  zustellPreis: number;
  gesamt: number | null;
  zahlart: string;
  mail: string;
}

export function gutscheinKaufStarten(wurzel: HTMLElement): void {
  const knoten = document.querySelector<HTMLScriptElement>("[data-kauf-daten]");
  const form = wurzel.querySelector<HTMLFormElement>("[data-kauf-form]");
  if (!knoten || !form) return;

  const daten: KaufDaten = JSON.parse(knoten.textContent || "{}");
  const behandlungVon = new Map(daten.behandlungen.map((b) => [b.slug, b]));
  const anlassVon = new Map(daten.anlaesse.map((a) => [a.id, a]));
  const zustellVon = new Map(daten.zustellung.map((z) => [z.id, z]));

  const schritte = Array.from(form.querySelectorAll<HTMLFieldSetElement>("[data-kauf-schritt]"));
  const punkte = Array.from(wurzel.querySelectorAll<HTMLLIElement>("[data-kauf-punkt]"));
  const artFelder = Array.from(form.querySelectorAll<HTMLInputElement>("[data-art]"));
  const freiBetrag = form.querySelector<HTMLInputElement>("[data-frei-betrag]")!;
  const kartenfelder = form.querySelector<HTMLElement>("[data-kartenfelder]")!;
  const zahlhinweis = form.querySelector<HTMLElement>("[data-zahlhinweis]")!;
  const zahlhinweisText = form.querySelector<HTMLElement>("[data-zahlhinweis-text]")!;

  const zurueck = wurzel.querySelector<HTMLButtonElement>("[data-kauf-zurueck]")!;
  const weiter = wurzel.querySelector<HTMLButtonElement>("[data-kauf-weiter]")!;
  const zahlen = wurzel.querySelector<HTMLButtonElement>("[data-kauf-zahlen]")!;
  const zahlbetrag = wurzel.querySelector<HTMLElement>("[data-zahlbetrag]")!;
  const panne = wurzel.querySelector<HTMLElement>("[data-kauf-panne]")!;
  const schrittfehler = wurzel.querySelector<HTMLElement>("[data-kauf-schrittfehler]")!;

  const sGruss = wurzel.querySelector<HTMLElement>("[data-schein-gruss]")!;
  const sWert = wurzel.querySelector<HTMLElement>("[data-schein-wert]")!;
  const sWas = wurzel.querySelector<HTMLElement>("[data-schein-was]")!;
  const sWidmung = wurzel.querySelector<HTMLElement>("[data-schein-widmung]")!;
  const sAn = wurzel.querySelector<HTMLElement>("[data-schein-an]")!;
  const sVon = wurzel.querySelector<HTMLElement>("[data-schein-von]")!;
  const bWert = wurzel.querySelector<HTMLElement>("[data-b-wert]")!;
  const bZustellung = wurzel.querySelector<HTMLElement>("[data-b-zustellung]")!;
  const bGesamt = wurzel.querySelector<HTMLElement>("[data-b-gesamt]")!;
  const rest = wurzel.querySelector<HTMLElement>("[data-rest]")!;

  let aktuell = 1;

  const feld = <T extends HTMLElement>(n: string) => form.querySelector<T>(`[name="${n}"]`);

  const fehlerZeigen = (name: string, text: string) => {
    const p = form.querySelector<HTMLElement>(`[data-kfehler="${name}"]`);
    if (p) { p.textContent = text; p.hidden = false; }
    feld<HTMLInputElement>(name)?.setAttribute("aria-invalid", "true");
  };
  const fehlerLoeschen = () => {
    form.querySelectorAll<HTMLElement>("[data-kfehler]").forEach((p) => { p.hidden = true; p.textContent = ""; });
    form.querySelectorAll<HTMLElement>("[aria-invalid]").forEach((f) => f.removeAttribute("aria-invalid"));
    schrittfehler.hidden = true;
  };

  // -------------------------------------------------------------- Bestellung
  const lesen = (): Bestellung => {
    const art = artFelder.find((f) => f.checked)?.value ?? "";
    let wert: number | null = null;
    let was = "";

    if (art.startsWith("behandlung:")) {
      const b = behandlungVon.get(art.slice("behandlung:".length));
      if (b) { wert = b.price; was = b.name; }
    } else if (art.startsWith("betrag:")) {
      wert = Number(art.slice("betrag:".length));
      was = "Gutschein zum frei wählbaren Einlösen";
    } else if (freiBetrag.value) {
      const n = Number(freiBetrag.value);
      if (Number.isFinite(n) && n > 0) { wert = n; was = "Gutschein zum frei wählbaren Einlösen"; }
    }

    const anlassId = (feld<HTMLInputElement>("anlass") as HTMLInputElement | null)
      ? (form.querySelector<HTMLInputElement>('[name="anlass"]:checked')?.value ?? "ohne")
      : "ohne";
    const anlass = anlassVon.get(anlassId);

    const zustellId = form.querySelector<HTMLInputElement>('[name="zustellung"]:checked')?.value ?? "pdf";
    const zustell = zustellVon.get(zustellId);

    const zustellPreis = zustell?.price ?? 0;

    return {
      wert,
      was,
      anlass: anlass?.label ?? "",
      gruss: anlass?.greeting ?? "",
      an: (feld<HTMLInputElement>("an")?.value ?? "").trim(),
      von: (feld<HTMLInputElement>("von")?.value ?? "").trim(),
      widmung: (feld<HTMLTextAreaElement>("widmung")?.value ?? "").trim(),
      zustellung: zustell?.label ?? "",
      zustellPreis,
      gesamt: wert === null ? null : wert + zustellPreis,
      zahlart: form.querySelector<HTMLInputElement>('[name="zahlart"]:checked')?.value ?? "karte",
      mail: (feld<HTMLInputElement>("kaeuferMail")?.value ?? "").trim(),
    };
  };

  const zeichnen = () => {
    const b = lesen();
    sGruss.textContent = b.gruss || "Zeit für Sie";
    sWert.textContent = b.wert === null ? "—" : formatPrice(b.wert);
    sWas.textContent = b.was || "Wählen Sie eine Behandlung oder einen Betrag";
    sAn.textContent = b.an || "—";
    sVon.textContent = b.von || "—";
    sWidmung.hidden = b.widmung.length === 0;
    sWidmung.textContent = b.widmung;

    bWert.textContent = b.wert === null ? "—" : formatPrice(b.wert);
    bZustellung.textContent = b.zustellung
      ? `${b.zustellung}${b.zustellPreis > 0 ? ` · ${formatPrice(b.zustellPreis)}` : ""}`
      : "—";
    bGesamt.textContent = b.gesamt === null ? "—" : formatPrice(b.gesamt);
    zahlbetrag.textContent = b.gesamt === null ? "—" : formatPrice(b.gesamt);

    const widmung = feld<HTMLTextAreaElement>("widmung");
    if (widmung) rest.textContent = String(180 - widmung.value.length);

    // Kartenfelder nur bei Kartenzahlung – sonst wäre es ein totes Bedienelement.
    const karte = b.zahlart === "karte";
    kartenfelder.hidden = !karte;
    zahlhinweis.hidden = karte;
    if (!karte) {
      zahlhinweisText.textContent =
        b.zahlart === "paypal"
          ? "Nach dem Klick auf „Jetzt bezahlen“ werden Sie zu PayPal weitergeleitet und kehren danach hierher zurück."
          : "Nach dem Klick auf „Jetzt bezahlen“ bestätigen Sie den Betrag direkt auf Ihrem Gerät.";
    }
  };

  const schrittZeichnen = () => {
    schritte.forEach((s) => { s.hidden = Number(s.dataset.kaufSchritt) !== aktuell; });
    punkte.forEach((p) => {
      const n = Number(p.dataset.kaufPunkt);
      if (n === aktuell) p.setAttribute("aria-current", "step");
      else p.removeAttribute("aria-current");
      if (n < aktuell) p.setAttribute("data-erledigt", "");
      else p.removeAttribute("data-erledigt");
    });
    zurueck.hidden = aktuell === 1;
    weiter.hidden = aktuell === 3;
    zahlen.hidden = aktuell !== 3;
  };

  const pruefen = (nr: number): boolean => {
    fehlerLoeschen();
    const b = lesen();

    if (nr === 1) {
      if (b.wert === null) {
        fehlerZeigen("gutscheinart", "Bitte wählen Sie eine Behandlung oder einen Betrag.");
        return false;
      }
      if (b.wert < 20 || b.wert > 500) {
        fehlerZeigen("betrag", "Bitte wählen Sie einen Betrag zwischen 20 € und 500 €.");
        freiBetrag.focus();
        return false;
      }
      return true;
    }

    if (nr === 2) {
      let gut = true;
      if (b.an.length < 2) { fehlerZeigen("an", "Bitte tragen Sie ein, für wen der Gutschein ist."); gut = false; }
      if (b.von.length < 2) { fehlerZeigen("von", "Bitte tragen Sie ein, von wem der Gutschein kommt."); gut = false; }
      if (!gut) form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return gut;
    }

    let gut = true;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(b.mail)) {
      fehlerZeigen("kaeuferMail", "Bitte prüfen Sie Ihre E-Mail-Adresse."); gut = false;
    }
    if (b.zahlart === "karte") {
      const nr2 = (feld<HTMLInputElement>("kartennummer")?.value ?? "").replace(/\s/g, "");
      const gueltig = feld<HTMLInputElement>("gueltig")?.value ?? "";
      const cvc = feld<HTMLInputElement>("cvc")?.value ?? "";
      const inhaber = (feld<HTMLInputElement>("inhaber")?.value ?? "").trim();
      if (!/^\d{13,19}$/.test(nr2)) { fehlerZeigen("kartennummer", "Bitte geben Sie eine gültige Kartennummer ein."); gut = false; }
      if (!/^(0[1-9]|1[0-2])\s?\/?\s?\d{2}$/.test(gueltig.replace(/\s/g, ""))) {
        fehlerZeigen("gueltig", "Bitte im Format MM / JJ angeben."); gut = false;
      }
      if (!/^\d{3,4}$/.test(cvc)) { fehlerZeigen("cvc", "Die Prüfnummer hat 3 oder 4 Ziffern."); gut = false; }
      if (inhaber.length < 2) { fehlerZeigen("inhaber", "Bitte geben Sie den Namen auf der Karte an."); gut = false; }
    }
    if (!(feld<HTMLInputElement>("agb")?.checked)) {
      fehlerZeigen("agb", "Bitte stimmen Sie der Verarbeitung Ihrer Angaben zu."); gut = false;
    }
    if (!gut) form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    return gut;
  };

  const zuSchritt = (nr: number) => {
    aktuell = Math.min(3, Math.max(1, nr));
    fehlerLoeschen();
    schrittZeichnen();
    zeichnen();
    const kopfHoehe = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--kopf-hoehe")) || 68;
    const y = wurzel.getBoundingClientRect().top + window.scrollY - kopfHoehe - 16;
    window.scrollTo({
      top: Math.max(0, y),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  // ----------------------------------------------------------- Eingabehilfen
  const kartennummer = form.querySelector<HTMLInputElement>("[data-kartennummer]");
  kartennummer?.addEventListener("input", () => {
    const ziffern = kartennummer.value.replace(/\D/g, "").slice(0, 19);
    kartennummer.value = ziffern.replace(/(.{4})/g, "$1 ").trim();
  });

  const gueltig = form.querySelector<HTMLInputElement>("[data-gueltig]");
  gueltig?.addEventListener("input", () => {
    const z = gueltig.value.replace(/\D/g, "").slice(0, 4);
    gueltig.value = z.length > 2 ? `${z.slice(0, 2)} / ${z.slice(2)}` : z;
  });

  const cvc = form.querySelector<HTMLInputElement>("[data-cvc]");
  cvc?.addEventListener("input", () => { cvc.value = cvc.value.replace(/\D/g, "").slice(0, 4); });

  // Freier Betrag und feste Beträge schließen sich gegenseitig aus.
  freiBetrag.addEventListener("input", () => {
    if (freiBetrag.value) artFelder.forEach((f) => { f.checked = false; });
    zeichnen();
  });
  artFelder.forEach((f) =>
    f.addEventListener("change", () => { freiBetrag.value = ""; zeichnen(); }),
  );

  form.querySelectorAll<HTMLElement>("[data-klive], [data-zahlart]").forEach((f) => {
    f.addEventListener("input", zeichnen);
    f.addEventListener("change", zeichnen);
  });

  zurueck.addEventListener("click", () => zuSchritt(aktuell - 1));
  weiter.addEventListener("click", () => { if (pruefen(aktuell)) zuSchritt(aktuell + 1); });

  // ------------------------------------------------------------- Bezahlen
  /** Einziger Berührungspunkt zum Zahlungsdienstleister. */
  const zahlungStarten = async (b: Bestellung): Promise<Response> =>
    fetch("/api/gutschein", {
      method: "POST",
      headers: { "content-type": "application/json" },
      // Kartendaten werden bewusst nicht mitgesendet: Sie gehören direkt zum
      // Zahlungsdienstleister und nie auf unseren eigenen Server.
      body: JSON.stringify({
        wert: b.wert, was: b.was, anlass: b.anlass, an: b.an, von: b.von,
        widmung: b.widmung, zustellung: b.zustellung, gesamt: b.gesamt,
        zahlart: b.zahlart, mail: b.mail,
      }),
    });

  let letzte: Bestellung | null = null;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!pruefen(3)) return;
    letzte = lesen();

    zahlen.disabled = true;
    const alt = zahlen.innerHTML;
    zahlen.textContent = "Zahlung wird geprüft …";
    panne.hidden = true;

    try {
      await zahlungStarten(letzte);
    } catch {
      /* Auch ohne erreichbaren Server bleibt die Aussage unten dieselbe. */
    } finally {
      zahlen.disabled = false;
      zahlen.innerHTML = alt;
      form.hidden = true;
      wurzel.querySelector<HTMLElement>("[data-kauf-fortschritt]")!.hidden = true;
      panne.hidden = false;
      panne.querySelector<HTMLElement>("h3")?.scrollIntoView({
        block: "center",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    }
  });

  wurzel.querySelector<HTMLButtonElement>("[data-kauf-weiterbearbeiten]")?.addEventListener("click", () => {
    panne.hidden = true;
    form.hidden = false;
    wurzel.querySelector<HTMLElement>("[data-kauf-fortschritt]")!.hidden = false;
    zuSchritt(1);
  });

  wurzel.querySelector<HTMLButtonElement>("[data-kauf-kopieren]")?.addEventListener("click", async (e) => {
    if (!letzte) return;
    const knopf = e.currentTarget as HTMLButtonElement;
    const text = [
      "Gutschein",
      `Wert: ${letzte.wert === null ? "—" : formatPrice(letzte.wert)}`,
      `Inhalt: ${letzte.was}`,
      `Anlass: ${letzte.anlass}`,
      `Für: ${letzte.an}`,
      `Von: ${letzte.von}`,
      letzte.widmung ? `Widmung: ${letzte.widmung}` : "",
      `Zustellung: ${letzte.zustellung}`,
      `Gesamt: ${letzte.gesamt === null ? "—" : formatPrice(letzte.gesamt)}`,
    ].filter(Boolean).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      knopf.textContent = "Zusammenstellung kopiert";
    } catch {
      knopf.textContent = "Kopieren nicht möglich";
    }
    window.setTimeout(() => { knopf.textContent = "Zusammenstellung kopieren"; }, 2600);
  });

  schrittZeichnen();
  zeichnen();
}
