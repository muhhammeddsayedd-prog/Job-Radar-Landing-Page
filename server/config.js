const MINIMUM_SECRET_LENGTH = 32;

function requireValue(env, name, fallbackName) {
  const value = env[name] || (fallbackName ? env[fallbackName] : "");
  if (!value) {
    throw new Error("Missing required server configuration: " + name);
  }
  return value;
}

function requireSecret(env, name) {
  const value = requireValue(env, name);
  if (value.length < MINIMUM_SECRET_LENGTH) {
    throw new Error(name + " must be at least " + MINIMUM_SECRET_LENGTH + " characters");
  }
  return value;
}

function resolveSiteUrl(env) {
  const candidate = env.PUBLIC_SITE_URL
    || (env.VERCEL_URL ? "https://" + env.VERCEL_URL : "http://127.0.0.1:5173");
  const url = new URL(candidate);
  if (url.protocol !== "https:" && url.hostname !== "127.0.0.1" && url.hostname !== "localhost") {
    throw new Error("PUBLIC_SITE_URL must use HTTPS outside local development");
  }
  return url.origin;
}

export function getServerConfig(env = process.env) {
  return {
    supabaseUrl: requireValue(env, "SUPABASE_URL"),
    supabaseSecretKey: requireValue(env, "SUPABASE_SECRET_KEY", "SUPABASE_SERVICE_ROLE_KEY"),
    resendApiKey: requireValue(env, "RESEND_API_KEY"),
    resendFromEmail: requireValue(env, "RESEND_FROM_EMAIL"),
    resendReplyTo: env.RESEND_REPLY_TO || undefined,
    tokenSecret: requireSecret(env, "WAITLIST_TOKEN_SECRET"),
    rateLimitSecret: requireSecret(env, "RATE_LIMIT_HMAC_SECRET"),
    siteUrl: resolveSiteUrl(env),
    consentVersion: env.WAITLIST_CONSENT_VERSION || "2026-08-13",
    secureCookies: env.VERCEL_ENV !== undefined,
  };
}
