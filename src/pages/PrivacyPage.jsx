import { Brand } from "../components/Brand";

export function PrivacyPage() {
  return (
    <div className="flow-page legal-page">
      <header className="flow-header"><Brand /></header>
      <main className="flow-card">
        <span className="flow-kicker">Privacy notice · August 13, 2026</span>
        <h1>Your waitlist data stays focused on early access.</h1>
        <section>
          <h2>What we collect</h2>
          <p>We collect your email address, consent record, first-touch campaign attribution, confirmation status, and any optional early-access survey answers you submit. We also store security records such as rate-limit hashes and delivery status. Raw IP addresses are not stored in the waitlist database.</p>
        </section>
        <section>
          <h2>How we use it</h2>
          <p>We use this information to confirm your waitlist request, plan controlled access waves, understand who Job Radar should serve first, prevent abuse, and send the updates you explicitly requested.</p>
        </section>
        <section>
          <h2>Service providers</h2>
          <p>Preview infrastructure is designed to use Supabase for storage, Resend for email delivery, Vercel for hosting, and PostHog for privacy-limited product analytics. Sensitive form inputs are masked or excluded from session recordings, and analytics events never include email addresses or survey free text.</p>
        </section>
        <section>
          <h2>Your choices</h2>
          <p>You can unsubscribe at any time using the link in a Job Radar email. You may also request access to or deletion of your waitlist data by emailing <a href="mailto:privacy@jobradar.ai">privacy@jobradar.ai</a>.</p>
        </section>
        <a className="button button-primary" href="/">Return to Job Radar</a>
      </main>
    </div>
  );
}
