import { afterEach, describe, expect, it } from "vitest";
import { ANALYTICS_EVENTS, sanitizeAnalyticsProperties } from "../../src/lib/analytics-schema.js";
import { captureFirstTouch } from "../../src/lib/attribution.js";

function memoryStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
  };
}

afterEach(() => {
  delete global.window;
});

describe("first-touch attribution", () => {
  it("persists the first campaign and strips referrer paths and queries", () => {
    global.window = { localStorage: memoryStorage(), location: { search: "" } };
    const first = captureFirstTouch({
      search: "?utm_source=linkedin&utm_campaign=founding&ref=RADAR42",
      referrer: "https://search.example/results?q=private-query",
      locale: "en-US",
    });
    const later = captureFirstTouch({
      search: "?utm_source=overwrite-attempt",
      referrer: "https://another.example/private",
      locale: "de-DE",
    });

    expect(first).toMatchObject({
      source: "linkedin",
      campaign: "founding",
      referrerCode: "RADAR42",
      initialReferrer: "https://search.example",
      locale: "en-US",
    });
    expect(later).toEqual(first);
  });
});

describe("analytics privacy schema", () => {
  it("includes every required funnel event", () => {
    expect(ANALYTICS_EVENTS).toEqual(expect.arrayContaining([
      "landing_page_viewed",
      "hero_cta_clicked",
      "waitlist_form_started",
      "waitlist_submitted",
      "confirmation_email_requested",
      "waitlist_confirmed",
      "persona_survey_started",
      "persona_survey_completed",
      "research_interview_opted_in",
      "demo_started",
      "demo_completed",
      "referral_link_copied",
    ]));
  });

  it("drops PII, free text, tokens, and unapproved properties", () => {
    const properties = sanitizeAnalyticsProperties("persona_survey_completed", {
      utm_source: "linkedin",
      landing_variant: "founding_waitlist_v1",
      locale: "en-US",
      preferred_mode: "approval",
      email: "founding.member@example.com",
      current_role: "Private role title",
      targetRole: "Private target",
      free_text_answer: "Private answer",
      confirmation_token: "private-token",
      referral_code: "RADAR42",
      arbitrary: "not allowlisted",
    });

    expect(properties).toEqual({
      utm_source: "linkedin",
      landing_variant: "founding_waitlist_v1",
      locale: "en-US",
      preferred_mode: "approval",
    });
    expect(JSON.stringify(properties)).not.toContain("founding.member@example.com");
    expect(sanitizeAnalyticsProperties("unknown_event", { utm_source: "x" })).toBeNull();
  });
});
