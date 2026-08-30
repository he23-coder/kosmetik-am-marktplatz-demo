/**
 * Cloudflare Worker für kosmetik-am-marktplatz.
 *
 * Aufgaben:
 *  1. Statische Dateien ausliefern.
 *  2. Sicherheits- und Robots-Kopfzeilen setzen.
 *  3. Terminanfragen und Gutscheinbestellungen entgegennehmen.
 *
 * Wichtig: Es wird niemals ein erfolgreicher Versand gemeldet, wenn kein
 * Transportweg eingerichtet ist. In diesem Fall antwortet der Worker mit 503
 * und einem verständlichen Hinweis, den die Oberfläche unverändert anzeigt.
 */

import { sauber } from "./sauber";

export interface Env {
  ASSETS: Fetcher;
  /** Wird erst gesetzt, wenn der E-Mail-Versand freigeschaltet ist. */
  RESEND_API_KEY?: string;
  TERMIN_EMPFAENGER?: string;
  TERMIN_ABSENDER?: string;
}

const SICHERHEIT: Record<string, string> = {
  // Vorgabe für diese Vorschau: nicht indexieren.
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "SAMEORIGIN",
  "Permissions-Policy": "geolocation=(), microphone=(), camera=(), payment=()",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "Content-Security-Policy": [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "script-src 'self' 'unsafe-inline'",
    "connect-src 'self'",
    // Die Karte lädt ausschließlich nach ausdrücklicher Zustimmung.
    "frame-src https://www.openstreetmap.org",
    "object-src 'none'",
  ].join("; "),
};

const json = (daten: unknown, status = 200): Response =>
  new Response(JSON.stringify(daten), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...SICHERHEIT },
  });

const vorgangsnummer = (): string => {
  const jetzt = new Date();
  const tag =
    `${jetzt.getUTCFullYear()}`.slice(2) +
    `${jetzt.getUTCMonth() + 1}`.padStart(2, "0") +
    `${jetzt.getUTCDate()}`.padStart(2, "0");
  const zufall = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `KAM-${tag}-${zufall}`;
};

async function terminAnnehmen(request: Request, env: Env): Promise<Response> {
  let inhalt: Record<string, unknown>;
  try {
    inhalt = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ nachricht: "Die Anfrage konnte nicht gelesen werden." }, 400);
  }

  const name = sauber(inhalt.name, 120);
  const email = sauber(inhalt.email, 160);
  const behandlung = sauber(inhalt.behandlung, 120);

  if (!name || !email || !behandlung || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return json({ nachricht: "Bitte prüfen Sie Name, E-Mail-Adresse und Behandlung." }, 400);
  }

  const empfaenger = env.TERMIN_EMPFAENGER;
  const absender = env.TERMIN_ABSENDER;

  // Ohne eingerichteten Versandweg wird kein Erfolg vorgetäuscht.
  if (!env.RESEND_API_KEY || !empfaenger || !absender) {
    return json(
      {
        nachricht:
          "Wir können Ihre Anfrage gerade nicht elektronisch entgegennehmen. " +
          "Bitte rufen Sie uns kurz an — wir vergeben den Termin dann direkt am Telefon.",
      },
      503,
    );
  }

  const vorgang = vorgangsnummer();
  const zusatz = Array.isArray(inhalt.zusatz) ? inhalt.zusatz : [];
  const zeilen = [
    `Vorgang: ${vorgang}`,
    `Bereich: ${sauber(inhalt.bereich, 80)}`,
    `Behandlung: ${behandlung}${inhalt.ausfuehrung ? ` (${sauber(inhalt.ausfuehrung, 80)})` : ""}`,
    `Dauer: ${sauber(inhalt.dauer, 60)}`,
    zusatz.length ? `Zusatz: ${zusatz.map((z) => sauber(z, 80)).join(", ")}` : "",
    `Preis gesamt: ${sauber(inhalt.gesamt, 40)}`,
    "",
    `Wunschtermin: ${sauber(inhalt.wunschDatum, 80)}, ${sauber(inhalt.wunschZeit, 20)} Uhr`,
    inhalt.altDatum || inhalt.altZeit
      ? `Alternative: ${sauber(inhalt.altDatum, 80)} ${sauber(inhalt.altZeit, 20)}`
      : "",
    "",
    `Name: ${name}`,
    `E-Mail: ${email}`,
    inhalt.telefon ? `Telefon: ${sauber(inhalt.telefon, 60)}` : "",
    `Antwort per: ${sauber(inhalt.kontaktweg, 30)}`,
    inhalt.nachricht ? `\nAnmerkungen:\n${sauber(inhalt.nachricht, 1200)}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const antwort = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from: absender,
      to: [empfaenger],
      reply_to: email,
      subject: `Terminanfrage ${vorgang} — ${behandlung}`,
      text: zeilen,
    }),
  });

  if (!antwort.ok) {
    return json(
      {
        nachricht:
          "Die Übermittlung hat leider nicht geklappt. Bitte rufen Sie uns an — " +
          "wir vergeben den Termin dann direkt am Telefon.",
      },
      502,
    );
  }

  return json({
    vorgang,
    nachricht: "Wir haben Ihre Anfrage erhalten und melden uns, um den Termin zu bestätigen.",
  });
}

/**
 * Gutscheinbestellung.
 * Solange kein Zahlungsdienst eingerichtet ist, wird kein Kauf abgeschlossen.
 */
async function gutscheinAnnehmen(request: Request): Promise<Response> {
  try {
    await request.json();
  } catch {
    return json({ nachricht: "Die Bestellung konnte nicht gelesen werden." }, 400);
  }
  return json(
    {
      nachricht:
        "Die Online-Zahlung ist auf dieser Seite noch nicht freigeschaltet. " +
        "Ihren Gutschein stellen wir Ihnen gerne telefonisch oder im Studio aus.",
    },
    503,
  );
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/termin") {
      if (request.method !== "POST") return json({ nachricht: "Methode nicht erlaubt." }, 405);
      return terminAnnehmen(request, env);
    }

    if (url.pathname === "/api/gutschein") {
      if (request.method !== "POST") return json({ nachricht: "Methode nicht erlaubt." }, 405);
      return gutscheinAnnehmen(request);
    }

    const antwort = await env.ASSETS.fetch(request);
    const kopf = new Headers(antwort.headers);
    for (const [name, wert] of Object.entries(SICHERHEIT)) kopf.set(name, wert);

    return new Response(antwort.body, {
      status: antwort.status,
      statusText: antwort.statusText,
      headers: kopf,
    });
  },
};
