import { test, expect } from "@playwright/test";

const RUTAS = [
  "/", "/behandlungen", "/preise", "/studio", "/gutschein",
  "/termin", "/kontakt", "/impressum", "/datenschutz",
];

const TRATAMIENTOS = [
  "klassische-gesichtsbehandlung", "luxusbehandlung", "tiefenreinigung",
  "thalasso-behandlung", "modellage-maria-galland", "microdermabrasion",
  "mesoporation", "anti-age-behandlung", "aknebehandlung", "augen-und-brauen",
];

test.describe("Páginas y cabeceras", () => {
  for (const ruta of RUTAS) {
    test(`${ruta} responde 200 y trae las cabeceras exigidas`, async ({ request }) => {
      const r = await request.get(ruta);
      expect(r.status()).toBe(200);
      expect(r.headers()["x-robots-tag"]).toBe("noindex, nofollow, noarchive");
      expect(r.headers()["x-content-type-options"]).toBe("nosniff");
      expect(r.headers()["referrer-policy"]).toBe("strict-origin-when-cross-origin");
      expect(r.headers()["content-security-policy"]).toContain("default-src 'self'");
    });
  }

  test("cada tratamiento tiene su propia subpágina", async ({ request }) => {
    for (const slug of TRATAMIENTOS) {
      const r = await request.get(`/behandlungen/${slug}`);
      expect(r.status(), `/behandlungen/${slug}`).toBe(200);
    }
  });

  test("una ruta inexistente devuelve 404 con la página propia", async ({ page }) => {
    const r = await page.goto("/esta-ruta-no-existe");
    expect(r?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: /Diese Seite gibt es nicht/i })).toBeVisible();
  });

  test("los assets estáticos también llevan X-Robots-Tag", async ({ request }) => {
    for (const a of ["/fotos/marktplatz-weinheim.webp", "/marke.svg", "/robots.txt", "/sitemap.xml"]) {
      const r = await request.get(a);
      expect(r.status(), a).toBe(200);
      expect(r.headers()["x-robots-tag"], a).toBe("noindex, nofollow, noarchive");
    }
  });

  test("cada página tiene title, description, canonical y meta robots", async ({ page }) => {
    for (const ruta of RUTAS) {
      await page.goto(ruta);
      await expect(page).toHaveTitle(/.{15,}/);
      const desc = await page.locator('meta[name="description"]').getAttribute("content");
      expect(desc, ruta).toBeTruthy();
      expect(desc!.length, ruta).toBeGreaterThan(50);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow, noarchive");
    }
  });

  test("los datos estructurados del estudio son válidos y sin rating incompleto", async ({ page }) => {
    await page.goto("/");
    const bloques = await page.locator('script[type="application/ld+json"]').allTextContents();
    const estudio = bloques.map((b) => JSON.parse(b)).find((d) => d["@type"] === "BeautySalon");
    expect(estudio).toBeTruthy();
    expect(estudio.address.streetAddress).toBe("Hauptstraße 122");
    expect(estudio.address.postalCode).toBe("69469");
    expect(estudio.telephone).toBe("+49 6201 878890");
    // Sin reviewCount verificado no debe publicarse aggregateRating.
    expect(estudio.aggregateRating).toBeUndefined();
  });

  test("los datos reales del negocio aparecen en el pie", async ({ page }) => {
    await page.goto("/");
    const pie = page.locator("footer");
    await expect(pie).toContainText("Hauptstraße 122");
    await expect(pie).toContainText("69469 Weinheim");
    await expect(pie).toContainText("+49 6201 878890");
    await expect(pie).toContainText("Nadja Gambino");
  });

  test("el Impressum contiene los datos verificados", async ({ page }) => {
    await page.goto("/impressum");
    await expect(page.locator("main")).toContainText("Nadja Gambino");
    await expect(page.locator("main")).toContainText("Hauptstraße 122");
    await expect(page.locator("main")).toContainText("83 701 962 246");
    // El marcador de plantilla del sitio antiguo no debe reaparecer.
    await expect(page.locator("main")).not.toContainText("bitte eintragen");
  });

  test("existe una declaración de protección de datos (faltaba en la web original)", async ({ page }) => {
    await page.goto("/datenschutz");
    await expect(page.getByRole("heading", { name: "Datenschutzerklärung" })).toBeVisible();
    await expect(page.locator("main")).toContainText("DSGVO");
    await expect(page.locator("main")).toContainText("OpenStreetMap");
  });

  test("no queda ningún dato de la web antigua que sea falso", async ({ page }) => {
    for (const ruta of RUTAS) {
      await page.goto(ruta);
      const texto = (await page.locator("body").innerText()).toLowerCase();
      // Servicios que la web antigua anunciaba en sus metadatos sin ofrecerlos.
      expect(texto, `${ruta}: permanent make-up`).not.toContain("permanent make-up");
      expect(texto, `${ruta}: pediküre`).not.toContain("pediküre");
      expect(texto, `${ruta}: maniküre`).not.toContain("maniküre");
      // Nombre desactualizado de la titular.
      expect(texto, `${ruta}: nadja pilz`).not.toContain("nadja pilz");
    }
  });
});
