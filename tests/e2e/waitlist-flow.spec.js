import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const artifactPath = (name) => path.join(projectRoot, "artifacts", "waitlist-flow", name);
const syntheticEmail = "founding-waitlist-e2e@example.com";

async function mockWaitlistProviders(page, captured) {
  await page.route("**/api/waitlist", async (route) => {
    captured.waitlist = route.request().postDataJSON();
    await route.fulfill({
      status: 202,
      contentType: "application/json",
      body: JSON.stringify({ ok: true, message: "If eligible, confirmation instructions will arrive shortly." }),
    });
  });
  await page.route("**/api/session", (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ ok: true, referralCode: "RADARTEST1", surveyCompletedAt: null }),
  }));
  await page.route("**/api/survey", async (route) => {
    captured.survey = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true, referralCode: "RADARTEST1", surveyCompletedAt: "2026-08-13T12:01:00.000Z" }),
    });
  });
}

test.describe("founding waitlist funnel", () => {
  test.beforeEach(async ({ page }) => {
    await page.route(/us\.i\.posthog\.com|eu\.i\.posthog\.com/, (route) => route.abort());
  });

  test("validates, submits, confirms, surveys, and refers without leaking PII", async ({ page, context }, testInfo) => {
    const captured = {};
    await mockWaitlistProviders(page, captured);
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/?utm_source=linkedin&utm_medium=paid-social&utm_campaign=founding-wave&ref=RADAR42", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1, name: "Your job search, running under your rules." })).toBeVisible();
    const heroForm = page.getByTestId("waitlist-form-hero");
    await expect(heroForm).toBeVisible();
    await expect(page.locator(".hero-word").first()).toHaveCSS("opacity", "1");
    await expect(page.locator(".hero-copy")).toHaveCSS("opacity", "1");
    await page.evaluate(() => window.scrollTo(0, 0));
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    const formBox = await heroForm.boundingBox();
    expect(formBox.y).toBeLessThan(900);
    expect(formBox.y + formBox.height).toBeLessThanOrEqual(testInfo.project.name === "desktop-chromium" ? 900 : 915);

    if (process.env.UPDATE_FLOW_SCREENSHOTS === "1" && testInfo.project.name === "desktop-chromium") {
      await page.screenshot({ path: artifactPath("01-landing-desktop.png") });
    } else if (process.env.UPDATE_FLOW_SCREENSHOTS === "1") {
      await page.screenshot({ path: artifactPath("05-landing-mobile.png") });
    }

    for (const heading of [
      "Tools that work as hard as you do.",
      "Automation should earn your trust.",
      "Questions are part of the search.",
      "Put your job search under your rules.",
    ]) {
      const sectionHeading = page.getByRole("heading", { name: heading });
      await sectionHeading.scrollIntoViewIfNeeded();
      await expect(sectionHeading).toBeVisible();
    }

    const email = heroForm.getByLabel("Email address");
    await email.fill("invalid-email");
    await heroForm.getByLabel(/Email me about Job Radar/).check();
    await heroForm.getByRole("button", { name: "Join the founding waitlist" }).click();
    expect(await email.evaluate((element) => element.validationMessage)).toBeTruthy();
    expect(captured.waitlist).toBeUndefined();

    await email.fill(syntheticEmail);
    await heroForm.getByRole("button", { name: "Join the founding waitlist" }).click();
    await expect(page.getByTestId("waitlist-success-hero")).toContainText("Check your inbox");
    expect(captured.waitlist).toMatchObject({
      email: syntheticEmail,
      consent: true,
      website: "",
      attribution: {
        source: "linkedin",
        medium: "paid-social",
        campaign: "founding-wave",
        referrerCode: "RADAR42",
      },
    });

    await page.goto("/confirm?status=confirmed", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1, name: "You’re on the founding waitlist." })).toBeVisible();
    if (process.env.UPDATE_FLOW_SCREENSHOTS === "1" && testInfo.project.name === "desktop-chromium") {
      await page.screenshot({ path: artifactPath("02-email-confirmed.png"), fullPage: true });
    }

    await page.getByRole("button", { name: "Personalize my early access" }).click();
    await page.getByLabel("Current or most recent role").fill("Synthetic Product Designer");
    await page.getByLabel("Years of experience").selectOption("5-7");
    await page.getByLabel("Employment status").selectOption("employed");
    await page.getByLabel("Target role or role family").fill("Synthetic Design Lead");
    await page.getByLabel("Country of residence").selectOption("US");
    await page.locator("fieldset").getByLabel("United States").check();
    await page.getByLabel("Approximate applications per week").selectOption("5-14");
    await page.getByLabel("Hours spent job searching per week").selectOption("3-5");
    await page.getByLabel("Biggest application bottleneck").selectOption("tailoring_documents");
    await page.getByLabel("Preferred mode").selectOption("approval");
    await page.getByLabel("Job-search urgency").selectOption("30_60_days");
    await page.getByLabel("Preferred language").selectOption("en");
    await page.getByLabel(/willing to join a 20-minute/).check();
    if (process.env.UPDATE_FLOW_SCREENSHOTS === "1" && testInfo.project.name === "desktop-chromium") {
      await page.screenshot({ path: artifactPath("03-persona-survey.png"), fullPage: true });
    }

    await page.getByRole("button", { name: "Save my early-access profile" }).click();
    await expect(page.getByRole("heading", { name: "Profile saved." })).toBeVisible();
    expect(captured.survey).toMatchObject({
      currentRole: "Synthetic Product Designer",
      targetRole: "Synthetic Design Lead",
      preferredMode: "approval",
      researchInterviewOptIn: true,
    });
    if (process.env.UPDATE_FLOW_SCREENSHOTS === "1" && testInfo.project.name === "desktop-chromium") {
      await page.screenshot({ path: artifactPath("04-profile-saved.png"), fullPage: true });
    }

    await page.getByRole("button", { name: "Copy my referral link" }).click();
    await expect(page.getByRole("button", { name: "Referral link copied" })).toBeVisible();

    if (!process.env.PLAYWRIGHT_BASE_URL) {
      const events = await page.evaluate(() => window.__JR_ANALYTICS_EVENTS__ || []);
      expect(events.map(({ event }) => event)).toEqual(expect.arrayContaining([
        "waitlist_confirmed",
        "persona_survey_started",
        "persona_survey_completed",
        "research_interview_opted_in",
        "referral_link_copied",
      ]));
      const serializedEvents = JSON.stringify(events);
      expect(serializedEvents).not.toContain(syntheticEmail);
      expect(serializedEvents).not.toContain("Synthetic Product Designer");
      expect(serializedEvents).not.toContain("Synthetic Design Lead");
      expect(serializedEvents).not.toContain("RADARTEST1");
    }
  });

  test("has no automatically detectable serious accessibility violations", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const results = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
    expect(results.violations.filter((violation) => ["critical", "serious"].includes(violation.impact))).toEqual([]);
  });
});
