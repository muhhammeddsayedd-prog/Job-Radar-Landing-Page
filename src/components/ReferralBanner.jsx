import { ArrowUpRight, Gift, Orbit } from "lucide-react";
import { AnimationIsland, Reveal } from "./MotionPrimitives";

const members = [
  { initials: "MK", className: "member-one" },
  { initials: "SA", className: "member-two" },
  { initials: "JR", className: "member-three" },
];

export function ReferralBanner() {
  return (
    <section className="referral-wrap section-pad" id="for-you" aria-label="Referral preview">
      <Reveal>
        <AnimationIsland className="referral-banner">
          <div className="referral-rings" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="referral-copy">
            <span className="section-kicker section-kicker-dark">
              <Gift aria-hidden="true" />
              Founding access
            </span>
            <h2>
              Help set the rules.
              <span>Shape the first access waves.</span>
            </h2>
            <a className="button button-primary" href="#early-access">
              Join the waitlist
              <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
          <div className="member-stack" aria-label="Illustrative member cards">
            {members.map((member, index) => (
              <div className={`member-card ${member.className}`} key={member.initials}>
                <span className="member-avatar">{member.initials}</span>
                <span className="member-status">
                  <span className="live-dot" aria-hidden="true" />
                  {index === 2 ? "Research ready" : "Founding member"}
                </span>
              </div>
            ))}
            <span className="orbit-badge">
              <Orbit aria-hidden="true" />
            </span>
          </div>
        </AnimationIsland>
      </Reveal>
    </section>
  );
}
