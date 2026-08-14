import { useEffect } from "react";
import { ArrowUpRight, Radar } from "lucide-react";
import { featureCards } from "../content";
import { AnimationIsland, Reveal, TiltSurface } from "./MotionPrimitives";
import {
  AdviceVisual,
  DocumentsVisual,
  MatchVisual,
  PlatformVisual,
  PreferenceVisual,
} from "./FeatureVisuals";
import { track } from "../lib/analytics";

const visuals = {
  matches: MatchVisual,
  documents: DocumentsVisual,
  portfolio: PlatformVisual,
  preferences: PreferenceVisual,
  advice: AdviceVisual,
};

const flowSteps = ["Match", "Prepare", "Connect", "Refine", "Move"];

export function Features() {
  useEffect(() => {
    const section = document.getElementById("features");
    if (!section) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || window.sessionStorage.getItem("jr_demo_started") !== "true") return;
      window.sessionStorage.removeItem("jr_demo_started");
      track("demo_completed");
      observer.disconnect();
    }, { threshold: 0.45 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="features section-pad" id="features" aria-labelledby="features-title">
      <Reveal className="section-heading feature-heading">
        <span className="section-kicker">
          <Radar aria-hidden="true" />
          The agent at work
        </span>
        <h2 id="features-title">Tools that work as hard as you do.</h2>
        <p>
          The founding release is planned as one controlled system for finding,
          preparing, approving, and tracking applications.
        </p>
      </Reveal>

      <Reveal className="agent-flow-wrap" delay={80}>
        <AnimationIsland className="agent-flow" aria-label="The continuous Job Radar agent workflow">
          <span className="agent-flow-label">
            <span className="live-dot" aria-hidden="true" />
            Early-access workflow
          </span>
          <ol>
            {flowSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <span className="agent-flow-track" aria-hidden="true">
            <span />
          </span>
        </AnimationIsland>
      </Reveal>

      <div className="feature-grid">
        {featureCards.map((feature, index) => {
          const Visual = visuals[feature.id];
          const Icon = feature.icon;
          return (
            <Reveal key={feature.id} className={feature.className} delay={(index % 2) * 70}>
              <TiltSurface className="feature-card">
                <div className="feature-card-copy">
                  <span className="feature-icon">
                    <Icon aria-hidden="true" />
                  </span>
                  <span className="feature-kicker">{feature.kicker}</span>
                  <span className="availability-label">{feature.availability}</span>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                  <a href="#early-access" className="feature-link">
                    Join for this workflow
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </div>
                <Visual />
              </TiltSurface>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
