import { Radar } from "lucide-react";
import { footerLinks } from "../content";
import { AnimationIsland, Reveal } from "./MotionPrimitives";
import { Brand } from "./Brand";
import { WaitlistForm } from "./WaitlistForm";

export function Closing() {
  return (
    <footer className="site-footer" id="early-access">
      <Reveal>
        <AnimationIsland className="closing-cta">
          <div className="closing-radar" aria-hidden="true">
            <span className="closing-ring closing-ring-one" />
            <span className="closing-ring closing-ring-two" />
            <span className="closing-ring closing-ring-three" />
            <span className="closing-sweep" />
          </div>
          <span className="closing-icon">
            <Radar aria-hidden="true" />
          </span>
          <h2>
            Put your job search
            <span>under your rules.</span>
          </h2>
          <p>
            Join the founding waitlist for controlled early access. No payment
            is required today.
          </p>
          <WaitlistForm placement="footer" />
        </AnimationIsland>
      </Reveal>

      <div className="footer-row">
        <Brand />
        <nav aria-label="Footer navigation">
          {footerLinks.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <p>© 2026 Job Radar. Founding access.</p>
      </div>
    </footer>
  );
}
