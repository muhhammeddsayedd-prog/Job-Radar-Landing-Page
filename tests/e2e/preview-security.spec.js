import { expect, test } from "@playwright/test";

test.describe("deployed Preview security", () => {
  test.skip(!process.env.PLAYWRIGHT_BASE_URL, "Runs only against a deployed Preview URL");

  test("serves strict security headers", async ({ page }) => {
    const response = await page.goto("/", { waitUntil: "domcontentloaded" });
    const headers = response.headers();

    expect(headers["content-security-policy"]).toBeTruthy();
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["strict-transport-security"]).toBeTruthy();
  });

  test("does not reflect or execute query-string script payloads", async ({ page }) => {
    let dialogOpened = false;
    page.on("dialog", async (dialog) => {
      dialogOpened = true;
      await dialog.dismiss();
    });
    const payload = '<img src=x onerror=alert("xss")>';
    await page.goto("/confirm?status=" + encodeURIComponent(payload), { waitUntil: "domcontentloaded" });

    expect(dialogOpened).toBe(false);
    expect(await page.content()).not.toContain(payload);
    await expect(page.getByRole("heading", { name: "This confirmation link is not valid." })).toBeVisible();
  });
});
