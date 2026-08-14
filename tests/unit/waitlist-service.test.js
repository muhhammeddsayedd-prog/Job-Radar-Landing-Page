import { describe, expect, it, vi } from "vitest";
import { sha256Hex } from "../../server/crypto.js";
import { createWaitlistService } from "../../server/waitlist-service.js";

const NOW = new Date("2026-08-13T12:00:00.000Z");
const GENERIC_SUCCESS = "If eligible, confirmation instructions will arrive shortly.";

function validSignup(overrides = {}) {
  return {
    email: " Founding.Member+test@Example.com ",
    consent: true,
    website: "",
    attribution: {
      source: "linkedin",
      medium: "paid-social",
      campaign: "founding-wave",
      content: "control-first",
      term: "ai-career-agent",
      landingVariant: "founding_waitlist_v1",
      referrerCode: "FOUNDER1",
      initialReferrer: "https://search.example/path?q=private",
      locale: "en-US",
      countryFunnel: "US",
    },
    ...overrides,
  };
}

function createHarness() {
  const state = {
    entriesByEmail: new Map(),
    entriesById: new Map(),
    sessions: new Map(),
    rateCounts: new Map(),
    registrationCalls: [],
    deliveryCalls: [],
    emailCalls: [],
  };

  const repository = {
    findByEmail: vi.fn(async (email) => state.entriesByEmail.get(email) || null),
    registerSignup: vi.fn(async (input) => {
      state.registrationCalls.push(input);
      for (const [key, maximum] of [[input.ipRateKey, 5], [input.emailRateKey, 3]]) {
        const count = state.rateCounts.get(key) || 0;
        if (count >= maximum) {
          return {
            outcome: "rate_limited",
            should_send: false,
            waitlist_id: input.entryId,
            token_version: input.confirmationTokenVersion,
          };
        }
      }
      state.rateCounts.set(input.ipRateKey, (state.rateCounts.get(input.ipRateKey) || 0) + 1);
      state.rateCounts.set(input.emailRateKey, (state.rateCounts.get(input.emailRateKey) || 0) + 1);

      const existing = state.entriesByEmail.get(input.email);
      if (existing) {
        return {
          outcome: existing.status === "pending" ? "already_pending" : "already_registered",
          should_send: existing.status === "pending" && !existing.confirmation_sent_at,
          waitlist_id: existing.id,
          token_version: existing.confirmation_token_version,
        };
      }

      const entry = {
        id: input.entryId,
        email_normalized: input.email,
        status: "pending",
        confirmation_token_hash: input.confirmationTokenHash,
        confirmation_token_version: input.confirmationTokenVersion,
        confirmation_token_expires_at: input.confirmationTokenExpiresAt,
        confirmation_sent_at: null,
        unsubscribe_token_hash: input.unsubscribeTokenHash,
        referral_code: "RADARTEST1",
        survey_completed_at: null,
      };
      state.entriesByEmail.set(input.email, entry);
      state.entriesById.set(entry.id, entry);
      return {
        outcome: "created",
        should_send: true,
        waitlist_id: entry.id,
        token_version: entry.confirmation_token_version,
      };
    }),
    recordConfirmationDelivery: vi.fn(async (input) => {
      state.deliveryCalls.push(input);
      const entry = state.entriesById.get(input.waitlistId);
      if (input.succeeded) entry.confirmation_sent_at = NOW.toISOString();
    }),
    confirmToken: vi.fn(async ({ tokenHash, sessionTokenHash, sessionExpiresAt }) => {
      const entry = [...state.entriesById.values()].find((candidate) => candidate.confirmation_token_hash === tokenHash);
      if (!entry) return { outcome: "invalid" };
      if (new Date(entry.confirmation_token_expires_at) < NOW) return { outcome: "expired" };
      const outcome = entry.status === "confirmed" ? "already_confirmed" : "confirmed";
      entry.status = "confirmed";
      state.sessions.set(sessionTokenHash, { entry, expiresAt: sessionExpiresAt });
      return { outcome, waitlist_id: entry.id, referral_code: entry.referral_code };
    }),
    unsubscribeToken: vi.fn(async (tokenHash) => {
      const entry = [...state.entriesById.values()].find((candidate) => candidate.unsubscribe_token_hash === tokenHash);
      if (entry) entry.status = "unsubscribed";
      return { outcome: "accepted" };
    }),
    getSession: vi.fn(async (sessionTokenHash) => {
      const session = state.sessions.get(sessionTokenHash);
      if (!session) return null;
      return {
        referral_code: session.entry.referral_code,
        survey_completed_at: session.entry.survey_completed_at,
      };
    }),
    completeSurvey: vi.fn(async (sessionTokenHash) => {
      const session = state.sessions.get(sessionTokenHash);
      if (!session) return { outcome: "invalid_session" };
      session.entry.survey_completed_at = NOW.toISOString();
      return {
        outcome: "saved",
        referral_code: session.entry.referral_code,
        survey_completed_at: session.entry.survey_completed_at,
      };
    }),
  };

  const emailSender = {
    sendConfirmation: vi.fn(async (input) => {
      state.emailCalls.push(input);
      return { id: "resend-test-message" };
    }),
  };
  const config = {
    tokenSecret: "token-secret-for-tests-is-at-least-32-characters",
    rateLimitSecret: "rate-limit-secret-for-tests-is-at-least-32-characters",
    consentVersion: "2026-08-13",
  };
  const service = createWaitlistService({
    repository,
    emailSender,
    config,
    clock: () => new Date(NOW),
    entryIdFactory: () => "11111111-1111-4111-8111-111111111111",
    sessionTokenFactory: () => "session_token_that_is_long_enough_for_validation_123456",
  });
  return { service, repository, emailSender, state };
}

describe("founding waitlist service", () => {
  it("accepts a valid signup, normalizes the email, and requests confirmation", async () => {
    const { service, state } = createHarness();
    const result = await service.submit(validSignup(), { ip: "192.0.2.10", country: "US" });

    expect(result).toEqual({ status: 202, body: { ok: true, message: GENERIC_SUCCESS } });
    expect(state.registrationCalls[0].email).toBe("founding.member+test@example.com");
    expect(state.registrationCalls[0].attribution.initialReferrer).toBe("https://search.example");
    expect(state.emailCalls).toHaveLength(1);
    expect(state.deliveryCalls[0]).toMatchObject({ succeeded: true, providerMessageId: "resend-test-message" });
  });

  it("rejects an invalid email before accessing storage", async () => {
    const { service, repository } = createHarness();
    const result = await service.submit(validSignup({ email: "not-an-email" }), { ip: "192.0.2.10", country: "US" });

    expect(result.status).toBe(400);
    expect(repository.findByEmail).not.toHaveBeenCalled();
  });

  it("keeps duplicate signup responses generic and idempotent", async () => {
    const { service, state } = createHarness();
    const first = await service.submit(validSignup(), { ip: "192.0.2.10", country: "US" });
    const duplicate = await service.submit(validSignup(), { ip: "192.0.2.10", country: "US" });

    expect(duplicate).toEqual(first);
    expect(state.entriesByEmail).toHaveLength(1);
    expect(state.emailCalls).toHaveLength(1);
  });

  it("rate limits repeated requests without exposing account state", async () => {
    const { service } = createHarness();
    const context = { ip: "192.0.2.10", country: "US" };
    await service.submit(validSignup(), context);
    await service.submit(validSignup(), context);
    await service.submit(validSignup(), context);
    const result = await service.submit(validSignup(), context);

    expect(result).toEqual({ status: 429, body: { ok: false, message: "Please wait before trying again." } });
  });

  it("silently accepts honeypot submissions without database or email work", async () => {
    const { service, repository, emailSender } = createHarness();
    const result = await service.submit(validSignup({ website: "bot-filled.example" }), { ip: "192.0.2.10", country: "US" });

    expect(result).toEqual({ status: 202, body: { ok: true, message: GENERIC_SUCCESS } });
    expect(repository.findByEmail).not.toHaveBeenCalled();
    expect(emailSender.sendConfirmation).not.toHaveBeenCalled();
  });

  it("confirms a valid token and creates an opaque survey session", async () => {
    const { service, state } = createHarness();
    await service.submit(validSignup(), { ip: "192.0.2.10", country: "US" });
    const result = await service.confirm(state.emailCalls[0].confirmationToken);

    expect(result.outcome).toBe("confirmed");
    expect(result.sessionToken).toMatch(/^session_token_/);
    expect(state.entriesByEmail.get("founding.member+test@example.com").status).toBe("confirmed");
  });

  it("rejects expired and invalid confirmation tokens", async () => {
    const { service, state } = createHarness();
    await service.submit(validSignup(), { ip: "192.0.2.10", country: "US" });
    const entry = state.entriesByEmail.get("founding.member+test@example.com");
    entry.confirmation_token_expires_at = "2026-08-12T12:00:00.000Z";

    await expect(service.confirm(state.emailCalls[0].confirmationToken)).resolves.toMatchObject({ outcome: "expired" });
    await expect(service.confirm("invalid_token_that_is_long_enough_but_not_registered_123")).resolves.toEqual({ outcome: "invalid" });
  });

  it("treats repeated confirmation as an idempotent success", async () => {
    const { service, state } = createHarness();
    await service.submit(validSignup(), { ip: "192.0.2.10", country: "US" });
    const token = state.emailCalls[0].confirmationToken;

    await expect(service.confirm(token)).resolves.toMatchObject({ outcome: "confirmed" });
    await expect(service.confirm(token)).resolves.toMatchObject({ outcome: "already_confirmed" });
  });

  it("unsubscribes idempotently without revealing whether a token exists", async () => {
    const { service, state } = createHarness();
    await service.submit(validSignup(), { ip: "192.0.2.10", country: "US" });
    const result = await service.unsubscribe(state.emailCalls[0].unsubscribeToken);
    const repeated = await service.unsubscribe(state.emailCalls[0].unsubscribeToken);

    expect(result).toEqual({ outcome: "accepted" });
    expect(repeated).toEqual({ outcome: "accepted" });
    expect(state.entriesByEmail.get("founding.member+test@example.com").status).toBe("unsubscribed");
  });

  it("never stores the raw confirmation token", async () => {
    const { service, state } = createHarness();
    await service.submit(validSignup(), { ip: "192.0.2.10", country: "US" });
    const entry = state.entriesByEmail.get("founding.member+test@example.com");

    expect(entry.confirmation_token_hash).toBe(sha256Hex(state.emailCalls[0].confirmationToken));
    expect(JSON.stringify(entry)).not.toContain(state.emailCalls[0].confirmationToken);
  });
});
