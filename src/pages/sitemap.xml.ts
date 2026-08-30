import type { APIRoute } from "astro";
import { treatments } from "@/data/services";

/** Statische Sitemap – hält die Adressliste an einer Stelle. */
const seiten = [
  "/", "/behandlungen", "/preise", "/studio", "/gutschein",
  "/termin", "/kontakt", "/impressum", "/datenschutz",
  ...treatments.map((t) => `/behandlungen/${t.slug}`),
];

export const GET: APIRoute = ({ site }) => {
  const basis = (site?.href ?? "https://example.invalid/").replace(/\/$/, "");
  const eintraege = seiten
    .map((p) => `  <url><loc>${basis}${p === "/" ? "" : p}</loc></url>`)
    .join("\n");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${eintraege}\n</urlset>\n`,
    { headers: { "content-type": "application/xml; charset=utf-8" } },
  );
};
