import {
  createEntryId,
  createOpaqueToken,
  deriveToken,
  hmacHex,
  sha256Hex,
} from "./crypto.js";
import {
  cleanAttribution,
  normalizeEmail,
  surveySchema,
  tokenSchema,
  waitlistSignupSchema,
} from "./validation.js";

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;
const WEEK_IN_MILLISECONDS = 7 * DAY_IN_MILLISECONDS;

export function createWaitlistService(dependencies) {
  const {
    repository,
    emailSender,
    config,
    clock = () => new Date(),
    entryIdFactory = createEntryId,
    sessionTokenFactory = createOpaqueToken,
  } = dependencies;

  return {
    async submit(rawPayload, context) {
      const parsed = waitlistSignupSchema.safeParse(rawPayload);
      if (!parsed.success) {
        return { status: 400, body: { ok: false, message: "Enter a valid email and accept the email consent." } };
      }

      if (parsed.data.website) {
        return { status: 202, body: { ok: true, message: "If eligible, confirmation instructions will arrive shortly." } };
      }

      const email = normalizeEmail(parsed.data.email);
      const existing = await repository.findByEmail(email);
      const entryId = existing?.id || entryIdFactory();
      const currentVersion = existing?.confirmation_token_version || 1;
      const tokenVersion = existing?.confirmation_sent_at ? currentVersion + 1 : currentVersion;
      const confirmationToken = deriveToken(config.tokenSecret, "confirm", entryId, tokenVersion);
      const unsubscribeToken = deriveToken(config.tokenSecret, "unsubscribe", entryId);
      const now = clock();
      const attribution = cleanAttribution(parsed.data.attribution);
      const countryFunnel = context.country !== "unknown" ? context.country : attribution.countryFunnel;

      const registration = await repository.registerSignup({
        entryId,
        email,
        consentVersion: config.consentVersion,
        confirmationTokenHash: sha256Hex(confirmationToken),
        confirmationTokenVersion: tokenVersion,
        confirmationTokenExpiresAt: new Date(now.getTime() + DAY_IN_MILLISECONDS).toISOString(),
        unsubscribeTokenHash: sha256Hex(unsubscribeToken),
        ipRateKey: hmacHex(config.rateLimitSecret, "ip:" + context.ip),
        emailRateKey: hmacHex(config.rateLimitSecret, "email:" + email),
        attribution,
        metadata: { country_funnel: countryFunnel },
      });

      if (registration.outcome === "rate_limited") {
        return { status: 429, body: { ok: false, message: "Please wait before trying again." } };
      }

      if (registration.should_send) {
        const confirmedToken = deriveToken(
          config.tokenSecret,
          "confirm",
          registration.waitlist_id,
          registration.token_version,
        );
        const confirmedUnsubscribeToken = deriveToken(
          config.tokenSecret,
          "unsubscribe",
          registration.waitlist_id,
        );

        try {
          const delivery = await emailSender.sendConfirmation({
            email,
            waitlistId: registration.waitlist_id,
            tokenVersion: registration.token_version,
            confirmationToken: confirmedToken,
            unsubscribeToken: confirmedUnsubscribeToken,
          });
          await repository.recordConfirmationDelivery({
            waitlistId: registration.waitlist_id,
            tokenVersion: registration.token_version,
            succeeded: true,
            providerMessageId: delivery.id,
          });
        } catch (error) {
          try {
            await repository.recordConfirmationDelivery({
              waitlistId: registration.waitlist_id,
              tokenVersion: registration.token_version,
              succeeded: false,
              errorCode: error.code || "email_delivery_failed",
            });
          } catch {
            // Preserve the enumeration-safe response. Provider idempotency protects a retry.
          }
        }
      }

      return { status: 202, body: { ok: true, message: "If eligible, confirmation instructions will arrive shortly." } };
    },

    async confirm(rawToken) {
      const parsed = tokenSchema.safeParse(rawToken);
      if (!parsed.success) return { outcome: "invalid" };
      const sessionToken = sessionTokenFactory();
      const now = clock();
      const result = await repository.confirmToken({
        tokenHash: sha256Hex(parsed.data),
        sessionTokenHash: sha256Hex(sessionToken),
        sessionExpiresAt: new Date(now.getTime() + WEEK_IN_MILLISECONDS).toISOString(),
      });
      if (result?.outcome === "confirmed" || result?.outcome === "already_confirmed") {
        return { ...result, sessionToken };
      }
      return result || { outcome: "invalid" };
    },

    async unsubscribe(rawToken) {
      const parsed = tokenSchema.safeParse(rawToken);
      if (!parsed.success) return { outcome: "accepted" };
      return repository.unsubscribeToken(sha256Hex(parsed.data));
    },

    async getSession(rawSessionToken) {
      const parsed = tokenSchema.safeParse(rawSessionToken);
      if (!parsed.success) return null;
      return repository.getSession(sha256Hex(parsed.data));
    },

    async completeSurvey(rawSessionToken, rawSurvey) {
      const token = tokenSchema.safeParse(rawSessionToken);
      const survey = surveySchema.safeParse(rawSurvey);
      if (!token.success || !survey.success) {
        return { status: 400, body: { ok: false, message: "Review the highlighted survey fields and try again." } };
      }
      const result = await repository.completeSurvey(sha256Hex(token.data), survey.data);
      if (!result || result.outcome === "invalid_session") {
        return { status: 401, body: { ok: false, message: "Your survey link expired. Confirm your email again to continue." } };
      }
      return {
        status: 200,
        body: {
          ok: true,
          referralCode: result.referral_code,
          surveyCompletedAt: result.survey_completed_at,
        },
      };
    },
  };
}
