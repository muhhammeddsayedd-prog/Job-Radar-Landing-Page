import { createClient } from "@supabase/supabase-js";

function unwrapSingle(result, operation) {
  if (result.error) {
    const error = new Error("Supabase operation failed: " + operation);
    error.code = result.error.code;
    throw error;
  }
  return Array.isArray(result.data) ? result.data[0] : result.data;
}

export function createSupabaseRepository(config) {
  const client = createClient(config.supabaseUrl, config.supabaseSecretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  return {
    async findByEmail(email) {
      const result = await client
        .from("waitlist_entries")
        .select("id,status,confirmation_token_version,confirmation_sent_at")
        .eq("email_normalized", email)
        .maybeSingle();
      return unwrapSingle(result, "find waitlist entry");
    },

    async registerSignup(input) {
      const result = await client.rpc("register_waitlist_signup", {
        p_entry_id: input.entryId,
        p_email_normalized: input.email,
        p_consent_version: input.consentVersion,
        p_confirmation_token_hash: input.confirmationTokenHash,
        p_confirmation_token_version: input.confirmationTokenVersion,
        p_confirmation_token_expires_at: input.confirmationTokenExpiresAt,
        p_unsubscribe_token_hash: input.unsubscribeTokenHash,
        p_ip_rate_key: input.ipRateKey,
        p_email_rate_key: input.emailRateKey,
        p_source: input.attribution.source,
        p_medium: input.attribution.medium,
        p_campaign: input.attribution.campaign,
        p_content: input.attribution.content,
        p_term: input.attribution.term,
        p_landing_variant: input.attribution.landingVariant,
        p_referrer_code: input.attribution.referrerCode,
        p_initial_referrer: input.attribution.initialReferrer,
        p_preferred_locale: input.attribution.locale,
        p_metadata: input.metadata,
      });
      return unwrapSingle(result, "register waitlist signup");
    },

    async recordConfirmationDelivery(input) {
      const result = await client.rpc("record_waitlist_confirmation_delivery", {
        p_waitlist_id: input.waitlistId,
        p_token_version: input.tokenVersion,
        p_succeeded: input.succeeded,
        p_provider_message_id: input.providerMessageId || null,
        p_error_code: input.errorCode || null,
      });
      unwrapSingle(result, "record confirmation delivery");
    },

    async confirmToken(input) {
      const result = await client.rpc("confirm_waitlist_token", {
        p_token_hash: input.tokenHash,
        p_session_token_hash: input.sessionTokenHash,
        p_session_expires_at: input.sessionExpiresAt,
      });
      return unwrapSingle(result, "confirm waitlist token");
    },

    async unsubscribeToken(tokenHash) {
      const result = await client.rpc("unsubscribe_waitlist_token", {
        p_token_hash: tokenHash,
      });
      return unwrapSingle(result, "unsubscribe waitlist token");
    },

    async getSession(sessionTokenHash) {
      const result = await client.rpc("get_waitlist_session", {
        p_session_token_hash: sessionTokenHash,
      });
      return unwrapSingle(result, "get waitlist session");
    },

    async completeSurvey(sessionTokenHash, survey) {
      const result = await client.rpc("complete_waitlist_survey", {
        p_session_token_hash: sessionTokenHash,
        p_current_role: survey.currentRole,
        p_years_experience: survey.yearsExperience,
        p_employment_status: survey.employmentStatus,
        p_target_role: survey.targetRole,
        p_country_of_residence: survey.countryOfResidence,
        p_target_countries: survey.targetCountries,
        p_applications_per_week: survey.applicationsPerWeek,
        p_hours_job_searching_per_week: survey.hoursJobSearchingPerWeek,
        p_biggest_application_bottleneck: survey.biggestApplicationBottleneck,
        p_preferred_mode: survey.preferredMode,
        p_job_search_urgency: survey.jobSearchUrgency,
        p_preferred_language: survey.preferredLanguage,
        p_research_interview_opt_in: survey.researchInterviewOptIn,
      });
      return unwrapSingle(result, "complete waitlist survey");
    },
  };
}
