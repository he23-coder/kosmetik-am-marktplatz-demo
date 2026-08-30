import { defineConfig } from "astro/config";

// Sitio estático: el Worker sirve los assets y añade cabeceras y la API de Terminanfragen.
export default defineConfig({
  site: "https://kosmetik-am-marktplatz.geraldhe21.workers.dev",
  output: "static",
  trailingSlash: "never",
  build: { format: "file", inlineStylesheets: "auto" },
  devToolbar: { enabled: false },
  compressHTML: true,
});
