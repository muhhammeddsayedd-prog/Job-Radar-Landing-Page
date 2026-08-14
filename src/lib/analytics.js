import posthog from "posthog-js";
import { getAttribution } from "./attribution";
import { sanitizeAnalyticsProperties } from "./analytics-schema";

let initialized = false;

function attributionProperties() {
  const attribution = getAttribution();
  return {
    utm_source: attribution.source || "",
    utm_medium: attribution.medium || "",
    utm_campaign: attribution.campaign || "",
    utm_content: attribution.content || "",
    utm_term: attribution.term || "",
    landing_variant: attribution.landingVariant || "founding_waitlist_v1",
    initial_referrer: attribution.initialReferrer || "",
    locale: attribution.locale || "",
    country_funnel: attribution.countryFunnel || "unknown",
  };
}

export function initializeAnalytics() {
  const key = import.meta.env.VITE_PUBLIC_POSTHOG_KEY;
  if (!key || initialized) return;
  posthog.init(key, {
    api_host: import.meta.env.VITE_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: false,
    person_profiles: "identified_only",
    respect_dnt: true,
    session_recording: {
      maskAllInputs: true,
      maskTextSelector: ".ph-sensitive",
      maskCapturedNetworkRequestFn(request) {
        if (request?.name) {
          try {
            const url = new URL(request.name, window.location.origin);
            request.name = url.origin + url.pathname;
          } catch {
            request.name = String(request.name).split("?")[0].split("#")[0];
          }
        }
        return request;
      },
    },
  });
  initialized = true;
}

export function track(event, properties = {}) {
  const safeProperties = sanitizeAnalyticsProperties(event, {
    ...attributionProperties(),
    ...properties,
  });
  if (!safeProperties) return;
  if (initialized) posthog.capture(event, safeProperties);
  if (import.meta.env.DEV) {
    window.__JR_ANALYTICS_EVENTS__ = window.__JR_ANALYTICS_EVENTS__ || [];
    window.__JR_ANALYTICS_EVENTS__.push({ event, properties: safeProperties });
  }
}
