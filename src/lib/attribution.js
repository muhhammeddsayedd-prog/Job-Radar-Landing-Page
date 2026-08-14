const STORAGE_KEY = "jr_first_touch_v1";
const COUNTRY_KEY = "jr_country_funnel_v1";
const MAX_VALUE_LENGTH = 160;

function trimValue(value, maximum = MAX_VALUE_LENGTH) {
  return String(value || "").trim().slice(0, maximum);
}

function safeReferrer(referrer) {
  if (!referrer) return "";
  try {
    const url = new URL(referrer);
    return url.protocol === "https:" || url.protocol === "http:" ? url.origin : "";
  } catch {
    return "";
  }
}

export function captureFirstTouch(context = {}) {
  if (typeof window === "undefined") return {};
  const existing = window.localStorage.getItem(STORAGE_KEY);
  if (existing) {
    try {
      return JSON.parse(existing);
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }

  const search = context.search ?? window.location.search;
  const params = new URLSearchParams(search);
  const attribution = {
    source: trimValue(params.get("utm_source")),
    medium: trimValue(params.get("utm_medium")),
    campaign: trimValue(params.get("utm_campaign")),
    content: trimValue(params.get("utm_content")),
    term: trimValue(params.get("utm_term")),
    landingVariant: trimValue(params.get("landing_variant") || "founding_waitlist_v1", 80),
    referrerCode: trimValue(params.get("ref") || params.get("referrer_code"), 80),
    initialReferrer: safeReferrer(context.referrer ?? document.referrer),
    locale: trimValue(context.locale ?? navigator.language, 35),
    countryFunnel: window.localStorage.getItem(COUNTRY_KEY) || "unknown",
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(attribution));
  return attribution;
}

export function getAttribution() {
  return captureFirstTouch();
}

export function updateCountryFunnel(country) {
  if (typeof window === "undefined") return;
  const normalized = trimValue(country, 8) || "unknown";
  window.localStorage.setItem(COUNTRY_KEY, normalized);
  const attribution = captureFirstTouch();
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
    ...attribution,
    countryFunnel: normalized,
  }));
}
