import { CheckCircle2 } from "lucide-react";
import { Brand } from "../components/Brand";

export function UnsubscribePage() {
  const status = new URLSearchParams(window.location.search).get("status");
  return (
    <div className="flow-page">
      <header className="flow-header"><Brand /></header>
      <main className="flow-card compact-flow-card">
        <CheckCircle2 className="flow-status-icon" aria-hidden="true" />
        <h1>{status === "success" ? "You’re unsubscribed." : "Your request was received."}</h1>
        <p>Job Radar will not send further waitlist or launch updates to this address. You can join again later with a new consent request.</p>
        <a className="button button-primary" href="/">Return to Job Radar</a>
      </main>
    </div>
  );
}
