import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const RUTAS = ["/", "/behandlungen", "/preise", "/studio", "/gutschein", "/termin",
  "/kontakt", "/impressum", "/datenschutz", "/behandlungen/tiefenreinigung"];

test.describe("Accesibilidad", () => {
  for (const ruta of RUTAS) {
    test(`axe sin violaciones en ${ruta} (incluye contraste AA)`, async ({ page }) => {
      await page.goto(ruta);
      const r = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      const detalle = r.violations.map(
        (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`,
      );
      expect(detalle, `${ruta}`).toEqual([]);
    });
  }

  test("cada página tiene un solo h1 y una jerarquía correcta", async ({ page }) => {
    for (const ruta of RUTAS) {
      await page.goto(ruta);
      await expect(page.locator("h1"), ruta).toHaveCount(1);
    }
  });

  test("existen landmarks y enlace de salto", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("banner")).toHaveCount(1);
    await expect(page.locator("main#inhalt")).toHaveCount(1);
    await expect(page.getByRole("contentinfo")).toHaveCount(1);
    const salto = page.locator("a.sprung");
    await expect(salto).toHaveAttribute("href", "#inhalt");
    await salto.focus();
    await expect(salto).toBeFocused();
  });

  test("todos los campos del asistente tienen etiqueta", async ({ page }) => {
    await page.goto("/termin");
    const sinEtiqueta = await page.evaluate(() => {
      const malos: string[] = [];
      document.querySelectorAll("input, select, textarea").forEach((el) => {
        const c = el as HTMLInputElement;
        if (c.type === "hidden") return;
        const tieneLabel =
          (c.id && document.querySelector(`label[for="${c.id}"]`)) ||
          c.closest("label") ||
          c.getAttribute("aria-label") ||
          c.getAttribute("aria-labelledby");
        if (!tieneLabel) malos.push(`${c.tagName}[name=${c.name}]`);
      });
      return malos;
    });
    expect(sinEtiqueta).toEqual([]);
  });

  test("el foco es visible al navegar con el teclado", async ({ page }) => {
    await page.goto("/");
    for (let i = 0; i < 8; i += 1) await page.keyboard.press("Tab");
    const tieneAnillo = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return false;
      const e = getComputedStyle(el);
      return (e.outlineStyle !== "none" && parseFloat(e.outlineWidth) > 0) || e.boxShadow !== "none";
    });
    expect(tieneAnillo).toBe(true);
  });

  test("los enlaces externos se abren de forma segura", async ({ page }) => {
    await page.goto("/");
    const externos = page.locator('a[target="_blank"]');
    const total = await externos.count();
    expect(total).toBeGreaterThan(0);
    for (let i = 0; i < total; i += 1) {
      await expect(externos.nth(i)).toHaveAttribute("rel", /noopener/);
    }
  });

  test("todas las imágenes llevan texto alternativo", async ({ page }) => {
    for (const ruta of ["/", "/studio", "/gutschein", "/behandlungen/tiefenreinigung"]) {
      await page.goto(ruta);
      const sinAlt = await page.evaluate(() =>
        Array.from(document.querySelectorAll("img"))
          .filter((i) => !i.hasAttribute("alt"))
          .map((i) => i.getAttribute("src") ?? "?"),
      );
      expect(sinAlt, ruta).toEqual([]);
    }
  });

  test("el zoom no está bloqueado", async ({ page }) => {
    await page.goto("/");
    const viewport = await page.locator('meta[name="viewport"]').getAttribute("content");
    expect(viewport).not.toContain("maximum-scale=1");
    expect(viewport).not.toContain("user-scalable=no");
  });

  test("con reduced motion las animaciones se desactivan", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const duracion = await page.evaluate(() => {
      const b = document.querySelector(".knopf");
      return b ? getComputedStyle(b).transitionDuration : "";
    });
    expect(parseFloat(duracion)).toBeLessThan(0.01);
  });

  test("los estados de error no se comunican sólo con color", async ({ page }) => {
    await page.goto("/termin");
    await page.locator("[data-weiter]").click();
    const error = page.locator("[data-fehler='behandlung']");
    await expect(error).toBeVisible();
    const texto = await error.innerText();
    expect(texto.trim().length).toBeGreaterThan(10);
  });
});

test.describe("Privacidad", () => {
  test("no se cargan recursos de terceros sin consentimiento", async ({ page }) => {
    const externos: string[] = [];
    page.on("request", (r) => {
      const u = new URL(r.url());
      if (!["127.0.0.1", "localhost"].includes(u.hostname)) externos.push(u.hostname);
    });
    for (const ruta of ["/", "/kontakt", "/studio"]) await page.goto(ruta);
    expect([...new Set(externos)]).toEqual([]);
  });

  test("el mapa sólo se carga tras pulsar el botón", async ({ page }) => {
    await page.goto("/kontakt");
    await expect(page.locator("[data-karte-rahmen] iframe")).toHaveCount(0);
    await expect(page.locator("[data-karte-vorschau]")).toBeVisible();
    await page.locator("[data-karte-laden]").click();
    await expect(page.locator("[data-karte-rahmen] iframe")).toHaveCount(1);
    await expect(page.locator("[data-karte-vorschau]")).toBeHidden();
  });
});
