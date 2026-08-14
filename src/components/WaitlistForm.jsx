import { useId, useRef, useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { getAttribution } from "../lib/attribution";
import { track } from "../lib/analytics";

export function WaitlistForm({ placement = "hero" }) {
  const emailId = useId();
  const consentId = useId();
  const startedRef = useRef(false);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [state, setState] = useState({ status: "idle", message: "" });

  function handleStart() {
    if (startedRef.current) return;
    startedRef.current = true;
    track("waitlist_form_started", { placement });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (placement === "hero") track("hero_cta_clicked", { placement });
    setState({ status: "loading", message: "" });

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          consent,
          website,
          attribution: getAttribution(),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setState({
          status: "error",
          message: result.message || "The waitlist could not accept your request. Please try again.",
        });
        return;
      }

      setEmail("");
      setConsent(false);
      setState({
        status: "success",
        message: "Check your inbox for a confirmation link. It expires in 24 hours.",
      });
      track("waitlist_submitted", { placement });
      track("confirmation_email_requested", { placement });
    } catch {
      setState({
        status: "error",
        message: "The waitlist could not be reached. Check your connection and try again.",
      });
    }
  }

  if (state.status === "success") {
    return (
      <div className="signup-success" role="status" data-testid={"waitlist-success-" + placement}>
        <CheckCircle2 aria-hidden="true" />
        <span>
          <strong>Confirmation requested.</strong>
          {state.message}
        </span>
      </div>
    );
  }

  return (
    <form
      className={"signup-form waitlist-form waitlist-form-" + placement + " ph-no-capture"}
      onSubmit={handleSubmit}
      onFocusCapture={handleStart}
      data-testid={"waitlist-form-" + placement}
    >
      <div className="email-field">
        <label htmlFor={emailId}>Email address</label>
        <input
          id={emailId}
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          inputMode="email"
          aria-describedby={state.status === "error" ? emailId + "-error" : undefined}
          required
        />
      </div>
      <div className="honeypot-field" aria-hidden="true">
        <label htmlFor={emailId + "-website"}>Website</label>
        <input
          id={emailId + "-website"}
          name="website"
          type="text"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <button className="button button-accent" type="submit" disabled={state.status === "loading"}>
        Join the founding waitlist
        <ArrowRight aria-hidden="true" />
      </button>
      <label className="consent-control" htmlFor={consentId}>
        <input
          id={consentId}
          name="consent"
          type="checkbox"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
          required
        />
        <span>
          Email me about Job Radar early access, product updates, and launch news. I can unsubscribe at any time.
        </span>
      </label>
      <small>
        Free to join. No payment today. Early access opens in controlled waves.{" "}
        <a href="/privacy">Privacy notice</a>
      </small>
      {state.status === "error" ? (
        <p className="form-error" id={emailId + "-error"} role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
