export const ANALYTICS_EVENTS = Object.freeze([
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
]);

const EVENT_SET = new Set(ANALYTICS_EVENTS);
const REQUIRED_ATTRIBUTION_KEYS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "landing_variant",
  "initial_referrer",
  "locale",
  "country_funnel",
]);
const SAFE_EVENT_KEYS = new Set([
  "placement",
  "preferred_mode",
  "job_search_urgency",
  "applications_per_week",
  "years_experience",
]);
const FORBIDDEN_KEY_PATTERN = /(email|name|role|resume|cv|answer|free.?text|phone|address|token|referral.?code)/i;

export function sanitizeAnalyticsProperties(event, properties = {}) {
  if (!EVENT_SET.has(event)) return null;
  return Object.entries(properties).reduce((safe, [key, value]) => {
    if (FORBIDDEN_KEY_PATTERN.test(key)) return safe;
    if (!REQUIRED_ATTRIBUTION_KEYS.has(key) && !SAFE_EVENT_KEYS.has(key)) return safe;
    if (typeof value !== "string" && typeof value !== "number" && typeof value !== "boolean") return safe;
    safe[key] = typeof value === "string" ? value.slice(0, 160) : value;
    return safe;
  }, {});
}
