# Kosmetik am Marktplatz — Website

Neue Website für **Kosmetik am Marktplatz**, Nadja Gambino, Hauptstraße 122, 69469 Weinheim.

Source: https://www.kosmetik-am-marktplatz.de/

## Technik

- **Astro** (statische Ausgabe) + **TypeScript**
- **Cloudflare Workers** mit Assets-Binding (`worker/index.ts`)
- **Playwright** für die automatisierten Prüfungen
- Selbst gehostete Schriften (Marcellus, Jost) — keine Anfragen an Dritte

## Befehle

```bash
npm install
npm run dev          # Entwicklungsserver
npm run build        # astro check + Worker-Typprüfung + Build
npm run test         # Playwright (baut und startet wrangler dev selbst)
npm run deploy       # Build und Veröffentlichung auf Cloudflare Workers
```

## Aufbau

```
src/data/       Alle geprüften Geschäftsdaten (Preise, Zeiten, Team, Google)
src/lib/        Logik: Karussell, Termin-Assistent, Gutschein, Öffnungszeiten
src/components/ Bausteine der Oberfläche
src/pages/      Seiten, inkl. einer Unterseite je Behandlung
worker/         Cloudflare Worker: Kopfzeilen und die beiden API-Endpunkte
docs/           Quellen-Audit und Abschlussaudit
tests/          Playwright-Prüfungen
```

## Datenpflege

Sämtliche Geschäftsdaten liegen ausschließlich in `src/data/`. Preise, Dauern,
Öffnungszeiten und Google-Angaben werden nirgendwo sonst wiederholt.

Rezensionen: `src/data/reviews.ts` ist bewusst leer. Sobald geprüfte
Google-Rezensionen vorliegen, genügt das Eintragen dort — das Karussell
erscheint dann automatisch.

## Terminanfragen per E-Mail freischalten

Der Worker verschickt Terminanfragen über Resend, sobald diese Secrets gesetzt sind:

```bash
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put TERMIN_EMPFAENGER
npx wrangler secret put TERMIN_ABSENDER
```

Ohne diese Werte meldet die API ehrlich 503 und verweist auf die Telefonnummer;
es wird **kein** erfolgreicher Versand vorgetäuscht.

## Prüfstand

Die Seite `/pruefstand/karussell` entsteht ausschließlich bei
`PRUEFSTAND=1 npm run build` und dient nur den automatisierten Prüfungen des
Karussells. Im Produktions-Build existiert sie nicht.
