import { test, expect } from "@playwright/test";

test.describe("Compra de Gutschein", () => {
  test("tiene tres pasos y una vista previa viva", async ({ page }) => {
    await page.goto("/gutschein");
    await expect(page.locator("[data-kauf-punkt]")).toHaveCount(3);
    await expect(page.locator(".schein")).toBeVisible();
  });

  test("no ofrece Zusatzbehandlungen sueltas como regalo", async ({ page }) => {
    await page.goto("/gutschein");
    const opciones = await page.locator("[data-art][value^='behandlung:']").evaluateAll(
      (n) => n.map((e) => (e as HTMLInputElement).value),
    );
    expect(opciones).not.toContain("behandlung:augen-und-brauen");
    expect(opciones.length).toBeGreaterThan(4);
  });

  test("la vista previa refleja lo que se elige", async ({ page }) => {
    await page.goto("/gutschein");
    await page.locator("[data-art][value='behandlung:luxusbehandlung']").check({ force: true });
    await expect(page.locator("[data-schein-wert]")).toContainText("116,00 €");
    await expect(page.locator("[data-schein-was]")).toContainText("Luxusbehandlung");
    await expect(page.locator("[data-b-gesamt]")).toContainText("116,00 €");
  });

  test("un importe libre sustituye al importe fijo", async ({ page }) => {
    await page.goto("/gutschein");
    await page.locator("[data-art][value='betrag:60']").check({ force: true });
    await expect(page.locator("[data-schein-wert]")).toContainText("60,00 €");
    await page.fill("[data-frei-betrag]", "85");
    await expect(page.locator("[data-schein-wert]")).toContainText("85,00 €");
    await expect(page.locator("[data-art][value='betrag:60']")).not.toBeChecked();
  });

  test("rechaza importes fuera del rango permitido", async ({ page }) => {
    await page.goto("/gutschein");
    await page.fill("[data-frei-betrag]", "5");
    await page.locator("[data-kauf-weiter]").click();
    await expect(page.locator("[data-kfehler='betrag']")).toBeVisible();
  });

  test("el recorrido completo llega hasta el pago con resumen correcto", async ({ page }) => {
    await page.goto("/gutschein");

    // Paso 1
    await page.locator("[data-art][value='behandlung:thalasso-behandlung']").check({ force: true });
    await page.locator("[data-kauf-weiter]").click();

    // Paso 2
    await expect(page.locator("[data-kauf-schritt='2']")).toBeVisible();
    await page.fill("input[name='an']", "Maria");
    await page.fill("input[name='von']", "Klara");
    await page.locator("input[name='anlass'][value='danke']").check({ force: true });
    await page.fill("textarea[name='widmung']", "Für einen ruhigen Nachmittag.");

    await expect(page.locator("[data-schein-an]")).toContainText("Maria");
    await expect(page.locator("[data-schein-von]")).toContainText("Klara");
    await expect(page.locator("[data-schein-gruss]")).toContainText("Danke");
    await expect(page.locator("[data-schein-widmung]")).toContainText("ruhigen Nachmittag");

    await page.locator("[data-kauf-weiter]").click();

    // Paso 3 — pago
    await expect(page.locator("[data-kauf-schritt='3']")).toBeVisible();
    await expect(page.locator("[data-zahlbetrag]")).toContainText("100,00 €");
    await expect(page.locator("[data-kartenfelder]")).toBeVisible();

    await page.fill("input[name='kaeuferMail']", "klara@example.com");
    await page.fill("input[name='kartennummer']", "4242424242424242");
    await expect(page.locator("input[name='kartennummer']")).toHaveValue("4242 4242 4242 4242");
    await page.fill("input[name='gueltig']", "1229");
    await expect(page.locator("input[name='gueltig']")).toHaveValue("12 / 29");
    await page.fill("input[name='cvc']", "123");
    await page.fill("input[name='inhaber']", "Klara Beispiel");
    await page.locator("[data-agb]").check({ force: true });

    await page.locator("[data-kauf-zahlen]").click();

    // Nunca se finge un cobro
    const cierre = page.locator("[data-kauf-panne]");
    await expect(cierre).toBeVisible();
    await expect(cierre).toContainText("noch nicht freigeschaltet");
    await expect(cierre).toContainText("+49 6201 878890");
    const texto = (await cierre.innerText()).toLowerCase();
    expect(texto).not.toContain("bezahlt");
    expect(texto).not.toContain("erfolgreich");
  });

  test("validación del pago: rechaza tarjeta y consentimiento incorrectos", async ({ page }) => {
    await page.goto("/gutschein");
    await page.locator("[data-art][value='behandlung:tiefenreinigung']").check({ force: true });
    await page.locator("[data-kauf-weiter]").click();
    await page.fill("input[name='an']", "Maria");
    await page.fill("input[name='von']", "Klara");
    await page.locator("[data-kauf-weiter]").click();

    await page.fill("input[name='kaeuferMail']", "no-es-un-correo");
    await page.fill("input[name='kartennummer']", "1234");
    await page.locator("[data-kauf-zahlen]").click();

    await expect(page.locator("[data-kfehler='kaeuferMail']")).toBeVisible();
    await expect(page.locator("[data-kfehler='kartennummer']")).toBeVisible();
    await expect(page.locator("[data-kfehler='agb']")).toBeVisible();
    await expect(page.locator("[data-kauf-panne]")).toBeHidden();
  });

  test("al elegir PayPal desaparecen los campos de tarjeta y se explica el siguiente paso", async ({ page }) => {
    await page.goto("/gutschein");
    await page.locator("[data-art][value='betrag:100']").check({ force: true });
    await page.locator("[data-kauf-weiter]").click();
    await page.fill("input[name='an']", "Maria");
    await page.fill("input[name='von']", "Klara");
    await page.locator("[data-kauf-weiter]").click();

    await page.locator("[data-zahlart][value='paypal']").check({ force: true });
    await expect(page.locator("[data-kartenfelder]")).toBeHidden();
    await expect(page.locator("[data-zahlhinweis]")).toBeVisible();
    await expect(page.locator("[data-zahlhinweis]")).toContainText("PayPal");
  });

  test("la API de gutscheines no finge un cobro", async ({ request }) => {
    const r = await request.post("/api/gutschein", { data: { wert: 100, mail: "a@b.de" } });
    expect(r.status()).toBe(503);
    const cuerpo = await r.json();
    expect(cuerpo.nachricht).toContain("noch nicht freigeschaltet");
  });
});
