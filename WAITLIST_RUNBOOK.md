# Founding waitlist runbook

## Isolation

- Branch: `marketing/waitlist-funnel-20260813`
- Deploy target: Vercel Preview only
- Database target: a dedicated preview or staging Supabase project only
- Never point Preview variables at production Supabase or production n8n resources.

## Required configuration

Copy `.env.example` to an ignored local file for development. In Vercel, scope all backend secrets to Preview and, where available, restrict them to `marketing/waitlist-funnel-20260813`.

Use a Supabase `sb_secret_...` key in `SUPABASE_SECRET_KEY`. The legacy `service_role` key is supported only as a fallback. Both bypass RLS and must remain server-only.

Generate `WAITLIST_TOKEN_SECRET` and `RATE_LIMIT_HMAC_SECRET` as independent random values of at least 32 characters. Rotating the token secret invalidates outstanding confirmation, unsubscribe, and survey-session tokens.

`PUBLIC_SITE_URL` must be the reviewed Preview origin during testing and the final HTTPS origin after promotion. The Resend sending domain and link domain should align before launch.

## Database

Apply `supabase/migrations/20260813234648_founding_waitlist_funnel.sql` only to the isolated preview database. Then run:

1. `npx supabase db lint --linked`
2. `psql "$PREVIEW_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/waitlist_security.sql`
3. Supabase Security Advisor and the RLS Tester for `anon` and `authenticated`

The migration grants no waitlist table access to `anon` or `authenticated`. Server functions are `SECURITY INVOKER` and executable only by `service_role`.

## Email capacity

Resend's current free transactional plan allows 3,000 emails per month but only 100 per day. Its free marketing tier is limited to 1,000 contacts. A 2,000-person launch can exceed both practical limits, especially with confirmation retries.

Before the public campaign, use at least a paid transactional plan with no daily cap and a marketing contact allowance above 2,000, verify the sending domain, configure SPF/DKIM/DMARC, disable open/click tracking for confirmation mail, and warm a new domain gradually.

## Production promotion checklist

1. Review and approve the Preview screenshots, copy, privacy notice, and all automated test results.
2. Confirm `privacy@jobradar.ai` and the Resend reply-to mailbox are monitored.
3. Provision a production waitlist database that is isolated from jobs ingestion and authentication tables.
4. Back up that database, apply the migration, run the security SQL, and resolve all Supabase advisors.
5. Add production-scoped Vercel variables from `.env.example`; never copy preview or production values between scopes without review.
6. Verify the Resend domain, plan capacity, DNS authentication, suppression handling, and unsubscribe endpoint.
7. Verify the PostHog project has no PII capture, input masking remains enabled, and the required event schema is present.
8. Run the complete test suite against the immutable Preview URL with a Resend test address.
9. Promote the reviewed immutable deployment with `vercel promote <preview-url>`.
10. Re-run signup, confirmation, survey, unsubscribe, headers, logs, and analytics checks on the production domain.

Do not run step 9 until manual approval is recorded.
