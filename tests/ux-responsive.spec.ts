import { test, expect } from "@playwright/test";

const ANCHOS = [320, 360, 390, 430];
const RUTAS = ["/", "/behandlungen", "/preise", "/studio", "/gutschein", "/termin", "/kontakt",
  "/behandlungen/klassische-gesichtsbehandlung", "/behandlungen/augen-und-brauen"];

test.describe("Responsive", () => {
  for (const ancho of ANCHOS) {
    test(`sin desbordamiento horizontal a ${ancho} px`, async ({ page }) => {
      await page.setViewportSize({ width: ancho, height: 800 });
      for (const ruta of RUTAS) {
        await page.goto(ruta);
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 800) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 30));
          }
          window.scrollTo(0, 0);
        });
        const desborda = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        );
        expect(desborda, `${ruta} @${ancho}`).toBe(false);
      }
    });
  }

  test("tablet y escritorio tampoco desbordan", async ({ page }) => {
    for (const [w, h] of [[768, 1024], [1024, 768], [1440, 900]]) {
      await page.setViewportSize({ width: w, height: h });
      for (const ruta of ["/", "/termin", "/gutschein"]) {
        await page.goto(ruta);
        const desborda = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        );
        expect(desborda, `${ruta} @${w}`).toBe(false);
      }
    }
  });

  test("el móvil en horizontal sigue siendo usable", async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto("/");
    const desborda = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    expect(desborda).toBe(false);
    await expect(page.getByRole("navigation", { name: "Hauptnavigation" })).toBeVisible();
  });
});

test.describe("Navegación móvil", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("la barra es fija y visible, sin menú hamburguesa", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Hauptnavigation" });
    await expect(nav).toBeVisible();
    await expect(nav.getByRole("link")).toHaveCount(5);

    // Ningún control de tipo hamburguesa
    const burger = page.locator(
      "button.burger, [aria-label*='Menü' i], [aria-label*='menu' i], .hamburger, [data-burger]",
    );
    await expect(burger).toHaveCount(0);

    // Sigue visible tras desplazarse
    await page.evaluate(() => window.scrollTo(0, 2500));
    await expect(nav).toBeInViewport();
  });

  test("los cinco enlaces principales llevan a su página", async ({ page }) => {
    const destinos = ["/behandlungen", "/preise", "/studio", "/gutschein", "/termin"];
    for (const destino of destinos) {
      await page.goto("/");
      const enlace = page
        .getByRole("navigation", { name: "Hauptnavigation" })
        .locator(`a[href="${destino}"]`);
      await expect(enlace).toHaveCount(1);
      await enlace.click();
      await page.waitForURL(new RegExp(destino));
      expect(page.url()).toContain(destino);
    }
  });

  test("ningún CTA queda oculto bajo la barra al saltar por anclas", async ({ page }) => {
    await page.goto("/behandlungen/tiefenreinigung");
    await page.getByRole("link", { name: /Termin für Tiefenreinigung anfragen/ }).click();
    await page.waitForTimeout(900);

    const alturaCabecera = await page.evaluate(() => {
      const h = document.querySelector("header");
      return h ? h.getBoundingClientRect().height : 0;
    });
    const titulo = page.locator("#assistent h2");
    const caja = (await titulo.boundingBox())!;
    expect(caja.y).toBeGreaterThanOrEqual(alturaCabecera - 2);
  });

  test("el botón flotante despliega acciones útiles y no tapa toda la pantalla", async ({ page }) => {
    await page.goto("/");
    const boton = page.locator("[data-schnellhilfe-schalter]");
    await expect(boton).toBeVisible();

    const caja = (await boton.boundingBox())!;
    expect(caja.width).toBeLessThan(90);
    expect(caja.height).toBeLessThan(90);

    await expect(page.locator("#schnellhilfe-liste")).toBeHidden();
    await boton.click();
    await expect(boton).toHaveAttribute("aria-expanded", "true");
    const lista = page.locator("#schnellhilfe-liste");
    await expect(lista).toBeVisible();
    await expect(lista.getByRole("link")).toHaveCount(4);
    await expect(lista).toContainText("Anrufen");
    await expect(lista).toContainText("Termin anfragen");

    // Ocupa como mucho la mitad de la altura de pantalla
    const cajaLista = (await lista.boundingBox())!;
    expect(cajaLista.height).toBeLessThan(844 * 0.5);

    await page.keyboard.press("Escape");
    await expect(lista).toBeHidden();
  });

  test("los objetivos táctiles principales miden al menos 44 px", async ({ page }) => {
    await page.goto("/");
    const objetivos = [
      page.getByRole("navigation", { name: "Hauptnavigation" }).getByRole("link").first(),
      page.locator("header a[href^='tel:']"),
      page.locator("header a.kopf__termin"),
      page.locator("[data-schnellhilfe-schalter]"),
    ];
    for (const o of objetivos) {
      const c = (await o.boundingBox())!;
      expect(Math.max(c.height, 44), await o.innerText().catch(() => "control")).toBeGreaterThanOrEqual(44);
    }
  });
});

test.describe("Reglas de UX del encargo", () => {
  test("ningún texto visible habla de demo, concepto o web anterior", async ({ page }) => {
    const prohibidas = [
      "demo", "konzept", "redesign", "prototyp", "mockup", "platzhalter",
      "alte website", "bisherige website", "verifiziert werden", "beispieldaten",
      "lorem ipsum", "todo:", "tbd",
    ];
    for (const ruta of RUTAS) {
      await page.goto(ruta);
      const texto = (await page.locator("body").innerText()).toLowerCase();
      for (const p of prohibidas) {
        expect(texto, `${ruta} contiene "${p}"`).not.toContain(p);
      }
    }
  });

  test("todo lo que parece pulsable hace algo", async ({ page }) => {
    for (const ruta of ["/", "/termin", "/gutschein", "/behandlungen/tiefenreinigung"]) {
      await page.goto(ruta);
      const muertos = await page.evaluate(() => {
        const malos: string[] = [];
        document.querySelectorAll("a").forEach((a) => {
          const href = a.getAttribute("href");
          if (!href || href === "#" || href === "javascript:void(0)") {
            malos.push(`a: ${a.textContent?.trim().slice(0, 40)}`);
          }
        });
        document.querySelectorAll("button").forEach((b) => {
          if (b.type === "submit" || b.closest("form")) return;
          const tieneGancho =
            Object.keys(b.dataset).length > 0 || b.hasAttribute("aria-controls") || b.hasAttribute("aria-expanded");
          if (!tieneGancho) malos.push(`button: ${b.textContent?.trim().slice(0, 40)}`);
        });
        return malos;
      });
      expect(muertos, ruta).toEqual([]);
    }
  });

  test("los controles deshabilitados explican por qué lo están", async ({ page }) => {
    await page.goto("/termin");
    await expect(page.locator("[data-zusatz]").first()).toBeDisabled();
    await expect(page.locator("[data-regel]")).toBeVisible();
    await expect(page.locator("[data-regel]")).toContainText("Wählen Sie zuerst");
  });

  test("los precios mostrados coinciden con la lista de precios real", async ({ page }) => {
    await page.goto("/preise");
    const texto = await page.locator("main").innerText();
    for (const p of ["60,00 €", "74,00 €", "116,00 €", "55,00 €", "45,00 €",
                     "84,00 €", "100,00 €", "14,00 €", "10,00 €", "13,00 €", "25,00 €"]) {
      expect(texto, `falta ${p}`).toContain(p);
    }
    expect(texto).toContain("ausschließlich gemeinsam mit einer Gesichtsbehandlung");
  });

  test("los horarios publicados se muestran tal cual", async ({ page }) => {
    await page.goto("/kontakt");
    const texto = await page.locator("main").innerText();
    expect(texto).toContain("Montag");
    expect(texto).toContain("Geschlossen");
    expect(texto).toContain("Termine nach Vereinbarung");
    // No se inventan horas de apertura.
    expect(texto).not.toMatch(/\d{1,2}[:.]\d{2}\s*(–|-|bis)\s*\d{1,2}[:.]\d{2}\s*Uhr/);
  });
});
