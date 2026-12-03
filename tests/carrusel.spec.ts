import { test, expect, type Page } from "@playwright/test";

/**
 * El carrusel se prueba en el banco de pruebas, que sólo existe cuando la
 * compilación se hace con PRUEFSTAND=1. La web pública nunca muestra
 * reseñas que no estén verificadas.
 */
const BANCO = "/pruefstand/karussell";

const indiceActivo = (page: Page) =>
  page.locator("[data-folie][data-aktiv]").first().getAttribute("data-index");

test.describe("Carrusel de reseñas", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BANCO);
    await expect(page.locator("[data-karussell]")).toBeVisible();
  });

  test("1. carga una reseña y muestra su contenido", async ({ page }) => {
    await expect(page.locator("[data-folie]")).toHaveCount(3);
    const activa = page.locator("[data-folie][data-aktiv]");
    await expect(activa).toHaveCount(1);
    await expect(activa).toContainText("Prüftext");
    await expect(activa.locator("[aria-label*='von 5 Sternen']")).toBeVisible();
  });

  test("2. avanza automáticamente", async ({ page }) => {
    const inicial = await indiceActivo(page);
    await expect.poll(() => indiceActivo(page), { timeout: 8000 }).not.toBe(inicial);
  });

  test("3. el botón siguiente funciona", async ({ page }) => {
    await page.locator("[data-halt]").click(); // pausa para aislar la acción
    const antes = Number(await indiceActivo(page));
    await page.locator("[data-weiter]").click();
    expect(Number(await indiceActivo(page))).toBe((antes + 1) % 3);
  });

  test("4. el botón anterior funciona", async ({ page }) => {
    await page.locator("[data-halt]").click();
    const antes = Number(await indiceActivo(page));
    await page.locator("[data-zurueck]").click();
    expect(Number(await indiceActivo(page))).toBe((antes + 2) % 3);
  });

  test("5. los indicadores funcionan", async ({ page }) => {
    await page.locator("[data-halt]").click();
    await page.locator("[data-punkt][data-ziel='2']").click();
    expect(await indiceActivo(page)).toBe("2");
    await expect(page.locator("[data-punkt][data-ziel='2']")).toHaveAttribute("aria-selected", "true");
  });

  test("6. tras usar una flecha vuelve a avanzar solo", async ({ page }) => {
    await page.locator("[data-weiter]").click();
    const trasFlecha = await indiceActivo(page);
    await expect.poll(() => indiceActivo(page), { timeout: 9000 }).not.toBe(trasFlecha);
  });

  test("7. tras usar un indicador vuelve a avanzar solo", async ({ page }) => {
    await page.locator("[data-punkt][data-ziel='0']").click();
    await expect.poll(() => indiceActivo(page), { timeout: 9000 }).not.toBe("0");
  });

  test("8. el hover no lo congela de forma permanente", async ({ page }) => {
    await page.locator("[data-karussell]").hover();
    const durante = await indiceActivo(page);
    await page.waitForTimeout(2500);
    // Mientras el puntero está encima puede permanecer quieto.
    expect(await indiceActivo(page)).toBe(durante);
    await page.mouse.move(5, 5); // salir del carrusel
    await expect.poll(() => indiceActivo(page), { timeout: 9000 }).not.toBe(durante);
  });

  test("9. el botón de pausa detiene el avance automático", async ({ page }) => {
    const halt = page.locator("[data-halt]");
    await halt.click();
    await expect(halt).toHaveAttribute("aria-pressed", "true");
    const parado = await indiceActivo(page);
    await page.waitForTimeout(3500);
    expect(await indiceActivo(page)).toBe(parado);
  });

  test("10. el botón de reproducción lo reactiva", async ({ page }) => {
    const halt = page.locator("[data-halt]");
    await halt.click();
    await expect(halt).toHaveAttribute("aria-pressed", "true");
    await halt.click();
    await expect(halt).toHaveAttribute("aria-pressed", "false");
    const antes = await indiceActivo(page);
    await expect.poll(() => indiceActivo(page), { timeout: 9000 }).not.toBe(antes);
  });

  test("11. la altura sigue a la reseña activa, no a la más larga", async ({ page }) => {
    await page.locator("[data-halt]").click();
    const pista = page.locator("[data-lauf]");

    await page.locator("[data-punkt][data-ziel='1']").click(); // la larga
    await page.waitForTimeout(900);
    const alturaLarga = (await pista.boundingBox())!.height;

    await page.locator("[data-punkt][data-ziel='0']").click(); // la corta
    await page.waitForTimeout(900);
    const alturaCorta = (await pista.boundingBox())!.height;

    expect(alturaLarga).toBeGreaterThan(alturaCorta + 40);
    // Y la tarjeta corta no queda dentro de un marco enorme y vacío.
    const tarjeta = page.locator("[data-folie][data-aktiv] .karte__blatt");
    const alturaTarjeta = (await tarjeta.boundingBox())!.height;
    expect(Math.abs(alturaTarjeta - alturaCorta)).toBeLessThan(24);
  });

  test("12. no genera desbordamiento horizontal", async ({ page }) => {
    const desborda = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    expect(desborda).toBe(false);
  });

  test("13. se puede manejar con el teclado", async ({ page }) => {
    await page.locator("[data-halt]").click();
    const pista = page.locator("[data-lauf]");
    await pista.focus();
    const antes = Number(await indiceActivo(page));
    await page.keyboard.press("ArrowRight");
    expect(Number(await indiceActivo(page))).toBe((antes + 1) % 3);
    await page.keyboard.press("ArrowLeft");
    expect(Number(await indiceActivo(page))).toBe(antes);
  });

  test("14. los enlaces hacia Google apuntan al perfil verificado", async ({ page }) => {
    const enlaces = page.locator("[data-folie] .karte__link");
    const total = await enlaces.count();
    expect(total).toBe(3);
    for (let i = 0; i < total; i += 1) {
      const href = await enlaces.nth(i).getAttribute("href");
      expect(href).toContain("ChIJDdAbwT7bl0cRjmigG0GuyfE");
      expect(href).toMatch(/^https:\/\/(search|www)\.google\.com\//);
      // Nunca una búsqueda genérica.
      expect(href).not.toContain("/search?q=");
    }
  });

  test("15. el ARIA del carrusel es correcto", async ({ page }) => {
    const pista = page.locator("[data-lauf]");
    await expect(pista).toHaveAttribute("aria-roledescription", "Karussell");
    await expect(pista).toHaveAttribute("aria-label", /Rezensionen/);
    await expect(page.locator("[data-halt]")).toHaveAttribute("aria-pressed", /true|false/);
    // Sólo la diapositiva activa queda expuesta al lector de pantalla.
    await expect(page.locator("[data-folie]:not([data-aktiv])").first()).toHaveAttribute("aria-hidden", "true");
    await expect(page.locator("[data-folie][data-aktiv]")).not.toHaveAttribute("aria-hidden", "true");
  });

  test("16. respeta prefers-reduced-motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(BANCO);
    const halt = page.locator("[data-halt]");
    await expect(halt).toHaveAttribute("aria-pressed", "true");
    const antes = await indiceActivo(page);
    await page.waitForTimeout(3000);
    expect(await indiceActivo(page)).toBe(antes);
    // Los controles siguen disponibles.
    await page.locator("[data-weiter]").click();
    expect(await indiceActivo(page)).not.toBe(antes);
  });
});

test.describe("Sección de reseñas publicada", () => {
  test("muestra sólo la valoración verificada y los enlaces oficiales", async ({ page }) => {
    await page.goto("/");
    const seccion = page.locator("#bewertungen");
    await expect(seccion).toContainText("4,7");
    await expect(seccion).toContainText("Google");

    const leer = seccion.getByRole("link", { name: /Bewertungen auf Google lesen/ });
    await expect(leer).toHaveAttribute(
      "href",
      "https://search.google.com/local/reviews?placeid=ChIJDdAbwT7bl0cRjmigG0GuyfE",
    );

    const escribir = seccion.getByRole("link", { name: /Bewertung schreiben/ });
    await expect(escribir).toHaveAttribute(
      "href",
      "https://search.google.com/local/writereview?placeid=ChIJDdAbwT7bl0cRjmigG0GuyfE",
    );
    await expect(escribir).toHaveAttribute("rel", /noopener/);
    await expect(escribir).toHaveAttribute("target", "_blank");
  });

  test("no inventa un número de reseñas", async ({ page }) => {
    await page.goto("/");
    const texto = await page.locator("#bewertungen").innerText();
    expect(texto).not.toMatch(/\d+\s*(Rezensionen|Bewertungen)\b/);
  });
});
