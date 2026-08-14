import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { plans } from "../content";
import { Reveal, TiltSurface } from "./MotionPrimitives";

export function Pricing() {
  return (
    <section className="pricing section-pad" id="plans" aria-labelledby="plans-title">
      <Reveal className="section-heading pricing-heading">
        <span className="section-kicker">
          <ShieldCheck aria-hidden="true" />
          Controlled access
        </span>
        <h2 id="plans-title">Automation should earn your trust.</h2>
        <p>
          Founding access will open in waves. Approval comes first. Autopilot
          follows only where the workflow and user controls are ready.
        </p>
      </Reveal>

      <div className="plans-grid">
        {plans.map((plan, index) => (
          <Reveal key={plan.name} delay={index * 90}>
            <TiltSurface className={`plan-card${plan.featured ? " plan-featured" : ""}`}>
              <div className="plan-glow" aria-hidden="true" />
              <div className="plan-topline">
                <h3>{plan.name}</h3>
                <span>{plan.badge}</span>
              </div>
              <span className="access-status">
                <span className="live-dot" aria-hidden="true" />
                Planned capability
              </span>
              <p className="plan-description">{plan.description}</p>
              <a
                className={`button ${plan.featured ? "button-light" : "button-primary"}`}
                href="#early-access"
              >
                Join the founding waitlist
                <ArrowRight aria-hidden="true" />
              </a>
              <ul className="plan-features">
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <span className="plan-check">
                      <Check aria-hidden="true" />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            </TiltSurface>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
