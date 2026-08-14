import { z } from "zod";

const optionalCampaignValue = z.string().trim().max(160).optional().default("");
const optionalCode = z.string().trim().max(80).regex(/^[a-zA-Z0-9._~-]*$/).optional().default("");

export const waitlistSignupSchema = z.object({
  email: z.string().trim().min(3).max(254).email(),
  consent: z.literal(true),
  website: z.string().max(200).optional().default(""),
  attribution: z.object({
    source: optionalCampaignValue,
    medium: optionalCampaignValue,
    campaign: optionalCampaignValue,
    content: optionalCampaignValue,
    term: optionalCampaignValue,
    landingVariant: optionalCode,
    referrerCode: optionalCode,
    initialReferrer: z.string().trim().max(2048).optional().default(""),
    locale: z.string().trim().max(35).optional().default(""),
    countryFunnel: z.string().trim().max(8).optional().default("unknown"),
  }).optional().default({}),
}).strict();

export const surveySchema = z.object({
  currentRole: z.string().trim().min(2).max(120),
  yearsExperience: z.enum(["0-1", "2-4", "5-7", "8-10", "10+"]),
  employmentStatus: z.enum(["employed", "unemployed", "freelance", "student", "other"]),
  targetRole: z.string().trim().min(2).max(120),
  countryOfResidence: z.enum(["US", "DE", "AE", "OTHER"]),
  targetCountries: z.array(z.enum(["US", "DE", "AE", "OTHER"])).min(1).max(4),
  applicationsPerWeek: z.enum(["0-4", "5-14", "15-24", "25-49", "50+"]),
  hoursJobSearchingPerWeek: z.enum(["0-2", "3-5", "6-10", "11-20", "20+"]),
  biggestApplicationBottleneck: z.enum([
    "finding_roles",
    "tailoring_documents",
    "application_forms",
    "tracking_follow_up",
    "interview_preparation",
    "other",
  ]),
  preferredMode: z.enum(["discover", "prepare", "approval", "autopilot"]),
  jobSearchUrgency: z.enum(["within_30_days", "30_60_days", "60_90_days", "exploring"]),
  preferredLanguage: z.enum(["en", "de", "ar", "other"]),
  researchInterviewOptIn: z.boolean(),
}).strict();

export const tokenSchema = z.string().min(40).max(128).regex(/^[A-Za-z0-9_-]+$/);

export function normalizeEmail(value) {
  return value.normalize("NFKC").trim().toLowerCase();
}

export function cleanAttribution(attribution = {}) {
  const referrer = attribution.initialReferrer;
  let safeReferrer = null;
  if (referrer) {
    try {
      const url = new URL(referrer);
      safeReferrer = url.protocol === "https:" || url.protocol === "http:" ? url.origin : null;
    } catch {
      safeReferrer = null;
    }
  }

  return {
    source: attribution.source || null,
    medium: attribution.medium || null,
    campaign: attribution.campaign || null,
    content: attribution.content || null,
    term: attribution.term || null,
    landingVariant: attribution.landingVariant || "founding_waitlist_v1",
    referrerCode: attribution.referrerCode || null,
    initialReferrer: safeReferrer,
    locale: attribution.locale || null,
    countryFunnel: attribution.countryFunnel || "unknown",
  };
}
