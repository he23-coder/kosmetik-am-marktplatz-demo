/**
 * Karussell-Logik.
 *
 * Regel: Nur die ausdrückliche Pause-Taste hält den automatischen Wechsel
 * dauerhaft an. Pfeile, Punkte, Wischen und Hover unterbrechen ihn nur so
 * lange, wie es die Bedienung erfordert — danach läuft er von selbst weiter.
 */
export function karussellStarten(wurzel: HTMLElement): void {
  const lauf = wurzel.querySelector<HTMLElement>("[data-lauf]");
  const folien = Array.from(wurzel.querySelectorAll<HTMLElement>("[data-folie]"));
  const punkte = Array.from(wurzel.querySelectorAll<HTMLButtonElement>("[data-punkt]"));
  const zurueck = wurzel.querySelector<HTMLButtonElement>("[data-zurueck]");
  const weiter = wurzel.querySelector<HTMLButtonElement>("[data-weiter]");
  const halt = wurzel.querySelector<HTMLButtonElement>("[data-halt]");
  const haltAn = wurzel.querySelector<HTMLElement>("[data-halt-an]");
  const haltAus = wurzel.querySelector<HTMLElement>("[data-halt-aus]");
  const haltText = wurzel.querySelector<HTMLElement>("[data-halt-text]");

  if (!lauf || folien.length === 0) return;

  const intervall = Number(wurzel.dataset.intervall || 9000);
  const ruhig = window.matchMedia("(prefers-reduced-motion: reduce)");

  let index = 0;
  /** Nur durch die Pause-Taste gesetzt. */
  let dauerhaftAngehalten = false;
  let uhr: number | undefined;
  let wiederaufnahme: number | undefined;

  const hoeheAnpassen = () => {
    const aktiv = folien[index];
    if (aktiv) lauf.style.setProperty("--folienhoehe", `${aktiv.offsetHeight}px`);
  };

  const zeichnen = () => {
    folien.forEach((f, i) => {
      const ist = i === index;
      f.toggleAttribute("data-aktiv", ist);
      if (ist) f.removeAttribute("aria-hidden");
      else f.setAttribute("aria-hidden", "true");
      f.querySelectorAll<HTMLAnchorElement>("a").forEach((a) => {
        if (ist) a.removeAttribute("tabindex");
        else a.setAttribute("tabindex", "-1");
      });
    });
    punkte.forEach((p, i) => p.setAttribute("aria-selected", String(i === index)));
    hoeheAnpassen();
  };

  const gehe = (ziel: number) => {
    index = (ziel + folien.length) % folien.length;
    zeichnen();
  };

  // --- Automatischer Lauf --------------------------------------------------
  const uhrStoppen = () => {
    if (uhr !== undefined) { window.clearInterval(uhr); uhr = undefined; }
  };

  const uhrStarten = () => {
    uhrStoppen();
    if (dauerhaftAngehalten || folien.length < 2) return;
    uhr = window.setInterval(() => gehe(index + 1), intervall);
  };

  /**
   * Kurze Unterbrechung nach einer Bedienung. Danach läuft das Karussell
   * garantiert wieder an — außer die Pause-Taste ist gedrückt.
   */
  const kurzAussetzen = (pause = 1200) => {
    uhrStoppen();
    if (wiederaufnahme !== undefined) window.clearTimeout(wiederaufnahme);
    if (dauerhaftAngehalten) return;
    wiederaufnahme = window.setTimeout(() => {
      wiederaufnahme = undefined;
      if (!dauerhaftAngehalten) uhrStarten();
    }, pause);
  };

  const haltSetzen = (an: boolean) => {
    dauerhaftAngehalten = an;
    halt?.setAttribute("aria-pressed", String(an));
    if (haltAn) haltAn.hidden = an;
    if (haltAus) haltAus.hidden = !an;
    if (haltText) {
      haltText.textContent = an
        ? "Automatischen Wechsel fortsetzen"
        : "Automatischen Wechsel anhalten";
    }
    lauf.setAttribute("aria-live", an ? "polite" : "off");
    if (an) { uhrStoppen(); if (wiederaufnahme !== undefined) window.clearTimeout(wiederaufnahme); }
    else uhrStarten();
  };

  // --- Bedienung -----------------------------------------------------------
  zurueck?.addEventListener("click", () => { gehe(index - 1); kurzAussetzen(); });
  weiter?.addEventListener("click", () => { gehe(index + 1); kurzAussetzen(); });
  punkte.forEach((p) =>
    p.addEventListener("click", () => { gehe(Number(p.dataset.ziel)); kurzAussetzen(); }),
  );
  halt?.addEventListener("click", () => haltSetzen(!dauerhaftAngehalten));

  // Hover hält nur, solange der Zeiger wirklich darüber steht.
  wurzel.addEventListener("mouseenter", () => { if (!dauerhaftAngehalten) uhrStoppen(); });
  wurzel.addEventListener("mouseleave", () => { if (!dauerhaftAngehalten) uhrStarten(); });

  // Tastatur
  lauf.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); gehe(index + 1); kurzAussetzen(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); gehe(index - 1); kurzAussetzen(); }
  });

  // Wischen
  let startX = 0;
  let startY = 0;
  let zieht = false;
  lauf.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    startX = e.clientX; startY = e.clientY; zieht = true;
    if (!dauerhaftAngehalten) uhrStoppen();
  });
  lauf.addEventListener("pointerup", (e) => {
    if (!zieht) return;
    zieht = false;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) gehe(index + (dx < 0 ? 1 : -1));
    kurzAussetzen();
  });
  lauf.addEventListener("pointercancel", () => { zieht = false; kurzAussetzen(); });

  // Im Hintergrund keine Rechenarbeit.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) uhrStoppen();
    else if (!dauerhaftAngehalten) uhrStarten();
  });

  // Höhe bei Textumbruch nachführen.
  if ("ResizeObserver" in window) {
    const beobachter = new ResizeObserver(() => hoeheAnpassen());
    folien.forEach((f) => beobachter.observe(f));
  }
  window.addEventListener("resize", hoeheAnpassen, { passive: true });

  zeichnen();
  requestAnimationFrame(hoeheAnpassen);

  /* Bei reduzierter Bewegung startet das Karussell angehalten – alle
     Bedienelemente bleiben nutzbar. */
  if (ruhig.matches) haltSetzen(true);
  else { lauf.setAttribute("aria-live", "off"); uhrStarten(); }

  ruhig.addEventListener("change", (e) => haltSetzen(e.matches));
}
