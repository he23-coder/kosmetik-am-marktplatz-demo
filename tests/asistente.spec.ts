import { test, expect } from "@playwright/test";

test.describe("Termin-Assistent", () => {
  test("tiene exactamente tres pasos y ningún cuarto paso de revisión", async ({ page }) => {
    await page.goto("/termin");
    await expect(page.locator("[data-schritt-punkt]")).toHaveCount(3);
    await expect(page.locator("[data-schritt]")).toHaveCount(3);
    await expect(page.locator("[data-schritt-punkt='3']")).toContainText("Kontakt & Prüfen");
  });

  test("no deja continuar sin elegir tratamiento y explica el motivo", async ({ page }) => {
    await page.goto("/termin");
    await page.locator("[data-weiter]").click();
    await expect(page.locator("[data-fehler='behandlung']")).toBeVisible();
    await expect(page.locator("[data-schritt='1']")).toBeVisible();
  });

  test("las Zusatzbehandlungen están bloqueadas hasta elegir una base", async ({ page }) => {
    await page.goto("/termin");
    const zusatz = page.locator("[data-zusatz]").first();
    await expect(zusatz).toBeDisabled();
    await expect(page.locator("[data-regel]")).toContainText("ausschließlich gemeinsam");

    await page.locator("[data-behandlung][value='klassische-gesichtsbehandlung']").check({ force: true });
    await expect(zusatz).toBeEnabled();
    await expect(page.locator("[data-regel]")).toHaveAttribute("data-frei", "ja");
  });

  test("el flujo completo conserva tratamiento, duración y precio", async ({ page }) => {
    await page.goto("/termin");
    await page.locator("[data-behandlung][value='klassische-gesichtsbehandlung']").check({ force: true });

    // Variante de 90 minutos
    await page.locator("[data-varianten] input[value='1']").check({ force: true });
    await page.locator("[data-zusatz][value='wimpern-faerben']").check({ force: true });

    await page.locator("[data-weiter]").click();

    // El contexto se mantiene visible
    const ticket = page.locator("[data-ticket]");
    await expect(ticket).toBeVisible();
    await expect(ticket).toContainText("Klassische Gesichtsbehandlung");
    await expect(ticket).toContainText("90 Minuten");
    await expect(ticket).toContainText("88,00 €"); // 74 + 14
    await expect(page.locator("[data-aendern]")).toBeVisible();

    // Fecha y hora exactas
    await expect(page.locator("input[name='wunschDatum']")).toHaveAttribute("type", "date");
    await expect(page.locator("input[name='wunschZeit']")).toHaveAttribute("type", "time");

    await page.fill("input[name='wunschDatum']", "2026-09-15"); // martes
    await page.fill("input[name='wunschZeit']", "14:30");
    await page.locator("[data-weiter]").click();

    // Resumen vivo con todos los datos exigidos
    const resumen = page.locator("[data-zusammenfassung]");
    await expect(resumen).toContainText("Klassische Gesichtsbehandlung");
    await expect(resumen).toContainText("90 Minuten");
    await expect(resumen).toContainText("88,00 €");
    await expect(resumen).toContainText("15. September 2026");
    await expect(resumen).toContainText("14:30");
    await expect(resumen).toContainText("Wimpern färben");

    // El resumen se actualiza al escribir, sin pulsar otro botón
    await page.fill("input[name='name']", "Anna Beispiel");
    await expect(resumen).toContainText("Anna Beispiel");
  });

  test("rechaza el lunes porque el estudio está cerrado", async ({ page }) => {
    await page.goto("/termin");
    await page.locator("[data-behandlung][value='tiefenreinigung']").check({ force: true });
    await page.locator("[data-weiter]").click();
    await page.fill("input[name='wunschDatum']", "2026-09-14"); // lunes
    await page.fill("input[name='wunschZeit']", "10:00");
    await page.locator("[data-weiter]").click();
    await expect(page.locator("[data-fehler='wunschDatum']")).toBeVisible();
    await expect(page.locator("[data-fehler='wunschDatum']")).toContainText("Dienstag bis Samstag");
  });

  test("valida el contacto y devuelve el foco al campo con error", async ({ page }) => {
    await page.goto("/termin");
    await page.locator("[data-behandlung][value='luxusbehandlung']").check({ force: true });
    await page.locator("[data-weiter]").click();
    await page.fill("input[name='wunschDatum']", "2026-09-16");
    await page.fill("input[name='wunschZeit']", "11:00");
    await page.locator("[data-weiter]").click();

    await page.locator("[data-senden]").click();
    await expect(page.locator("[data-fehler='name']")).toBeVisible();
    await expect(page.locator("input[name='name']")).toBeFocused();
    await expect(page.locator("input[name='name']")).toHaveAttribute("aria-invalid", "true");
  });

  test("exige el consentimiento antes de enviar", async ({ page }) => {
    await page.goto("/termin");
    await page.locator("[data-behandlung][value='mesoporation']").check({ force: true });
    await page.locator("[data-weiter]").click();
    await page.fill("input[name='wunschDatum']", "2026-09-16");
    await page.fill("input[name='wunschZeit']", "11:00");
    await page.locator("[data-weiter]").click();
    await page.fill("input[name='name']", "Anna Beispiel");
    await page.fill("input[name='email']", "anna@example.com");
    await page.fill("input[name='telefon']", "062011234567");
    await page.locator("[data-senden]").click();
    await expect(page.locator("[data-fehler='zustimmung']")).toBeVisible();
  });

  test("no muestra un envío satisfactorio falso cuando el transporte no está activo", async ({ page }) => {
    await page.goto("/termin");
    await page.locator("[data-behandlung][value='thalasso-behandlung']").check({ force: true });
    await page.locator("[data-weiter]").click();
    await page.fill("input[name='wunschDatum']", "2026-09-16");
    await page.fill("input[name='wunschZeit']", "11:00");
    await page.locator("[data-weiter]").click();
    await page.fill("input[name='name']", "Anna Beispiel");
    await page.fill("input[name='email']", "anna@example.com");
    await page.fill("input[name='telefon']", "062011234567");
    await page.locator("[data-zustimmung]").check({ force: true });
    await page.locator("[data-senden]").click();

    await expect(page.locator("[data-panne]")).toBeVisible();
    await expect(page.locator("[data-erfolg]")).toBeHidden();
    await expect(page.locator("[data-panne]")).toContainText("+49 6201 878890");
    await expect(page.locator("[data-kopieren]")).toBeVisible();
  });

  test("la API responde honestamente sin fingir un envío", async ({ request }) => {
    const r = await request.post("/api/termin", {
      data: { name: "Anna", email: "anna@example.com", behandlung: "Tiefenreinigung" },
    });
    expect(r.status()).toBe(503);
    const cuerpo = await r.json();
    expect(cuerpo.nachricht).toMatch(/rufen Sie uns/i);
    expect(cuerpo.vorgang).toBeUndefined();
  });

  test("la API rechaza datos incompletos", async ({ request }) => {
    const r = await request.post("/api/termin", { data: { name: "", email: "roto", behandlung: "" } });
    expect(r.status()).toBe(400);
  });
});

test.describe("Deep-linking contextual", () => {
  test("desde una subpágina el tratamiento llega preseleccionado y sin salir de la página", async ({ page }) => {
    await page.goto("/behandlungen/thalasso-behandlung");
    const cta = page.getByRole("link", { name: /Termin für Thalasso Behandlung anfragen/ });
    await expect(cta).toHaveAttribute("href", "#assistent");
    await cta.click();

    // Permanece en la subpágina
    expect(page.url()).toContain("/behandlungen/thalasso-behandlung");
    await expect(page.locator("[data-behandlung][value='thalasso-behandlung']")).toBeChecked();
    await expect(page.locator("[data-ticket]")).toBeHidden(); // paso 1 aún
    await expect(page.locator("[data-schritt='1']")).toBeVisible();
  });

  test("el asistente de la subpágina ya muestra precio y duración en el paso 2", async ({ page }) => {
    await page.goto("/behandlungen/klassische-gesichtsbehandlung");
    await expect(page.locator("[data-behandlung][value='klassische-gesichtsbehandlung']")).toBeChecked();
    await page.locator("[data-weiter]").click();
    const ticket = page.locator("[data-ticket]");
    await expect(ticket).toBeVisible();
    await expect(ticket).toContainText("60 Minuten");
    await expect(ticket).toContainText("60,00 €");
  });

  test("el configurador transfiere la selección completa al asistente", async ({ page }) => {
    await page.goto("/");
    // En la portada conviven el configurador y el asistente: acotamos al configurador.
    const rechner = page.locator(".rechner");
    await rechner.locator("[data-basis][value='tiefenreinigung']").check({ force: true });
    await rechner.locator("[data-zusatz][value='augenbrauen-faerben']").check({ force: true });

    await expect(rechner.locator("[data-betrag]")).toContainText("65,00 €"); // 55 + 10

    const enlace = rechner.locator("[data-weiter]");
    const href = await enlace.getAttribute("href");
    expect(href).toContain("behandlung=tiefenreinigung");
    expect(href).toContain("zusatz=augenbrauen-faerben");
    expect(href).toContain("#assistent");

    await enlace.click();
    await page.waitForURL(/\/termin/);
    await expect(page.locator("[data-behandlung][value='tiefenreinigung']")).toBeChecked();
    await expect(page.locator("[data-zusatz][value='augenbrauen-faerben']")).toBeChecked();
  });
});
