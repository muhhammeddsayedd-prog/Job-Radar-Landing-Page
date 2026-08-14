import { ArrowDown, Sparkles } from "lucide-react";
import { Reveal } from "./MotionPrimitives";

export function StoryIntro() {
  return (
    <section className="story-intro" id="how-it-works">
      <Reveal className="founder-signal" delay={40}>
        <div className="avatar avatar-founder" aria-hidden="true">
          <span>JR</span>
        </div>
        <div>
          <span className="founder-label">Built around ambitious job seekers</span>
          <span className="founder-meta">Your goals remain the source of truth</span>
        </div>
      </Reveal>

      <Reveal className="story-statement" delay={100}>
        <p>
          Job search should not feel like a second full-time job. Your agent
          is being built to watch the market, connect the signals, and prepare
          the work. Your rules remain the final authority.
        </p>
      </Reveal>

      <Reveal className="early-access-stamp" delay={160}>
        <span className="stamp-icon">
          <Sparkles aria-hidden="true" />
        </span>
        <span>
          <strong>Early-access preview</strong>
          <small>Shape the agent with us</small>
        </span>
        <ArrowDown className="stamp-arrow" aria-hidden="true" />
      </Reveal>
    </section>
  );
}
