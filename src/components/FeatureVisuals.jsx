import { Check, FileText, Github, Linkedin, Send, Sparkles } from "lucide-react";
import { AnimationIsland } from "./MotionPrimitives";
import { platformIcons } from "../content";

export function MatchVisual() {
  return (
    <AnimationIsland className="match-visual">
      <div className="match-scan" aria-hidden="true" />
      <div className="job-card job-card-back" aria-hidden="true">
        <span className="company-mark">N</span>
        <span>Product Designer</span>
      </div>
      <div className="job-card job-card-front">
        <div className="job-card-top">
          <span className="company-mark">A</span>
          <span className="match-pill">
            <span className="live-dot" aria-hidden="true" />
            92% fit
          </span>
        </div>
        <strong>Senior Product Designer</strong>
        <small>Remote · Full-time</small>
        <div className="job-card-actions">
          <span>View details</span>
          <span className="apply-chip">
            <Sparkles aria-hidden="true" />
            Prepare with AI
          </span>
        </div>
      </div>
    </AnimationIsland>
  );
}

export function DocumentsVisual() {
  return (
    <AnimationIsland className="documents-visual" aria-hidden="true">
      {["CV", "NOTE", "ROLE"].map((label, index) => (
        <div className={`document-sheet document-sheet-${index + 1}`} key={label}>
          <FileText />
          <span>{label}</span>
          <i />
          <i />
          <i />
        </div>
      ))}
    </AnimationIsland>
  );
}

export function PlatformVisual() {
  return (
    <AnimationIsland className="platform-visual">
      <span className="platform-line" aria-hidden="true" />
      {platformIcons.map((Icon, index) => (
        <span className={`platform-node platform-node-${index + 1}`} key={index}>
          <Icon aria-hidden="true" />
        </span>
      ))}
      <span className="platform-center">
        <Check aria-hidden="true" />
      </span>
    </AnimationIsland>
  );
}

export function PreferenceVisual() {
  return (
    <AnimationIsland className="preference-visual" aria-hidden="true">
      <span className="preference-ring preference-ring-one" />
      <span className="preference-ring preference-ring-two" />
      <span className="preference-sweep" />
      <span className="preference-avatar">YOU</span>
      <span className="preference-blip blip-one" />
      <span className="preference-blip blip-two" />
      <span className="preference-blip blip-three" />
    </AnimationIsland>
  );
}

export function AdviceVisual() {
  return (
    <AnimationIsland className="advice-visual">
      <div className="chat-bubble chat-question">
        <span>Which skill unlocks the most relevant roles?</span>
      </div>
      <div className="chat-bubble chat-answer">
        <span className="mini-agent" aria-hidden="true">
          <Sparkles />
        </span>
        <span>
          <strong>Prioritize systems thinking.</strong>
          It appears across 63% of your closest-fit role patterns.
        </span>
      </div>
      <div className="chat-compose" aria-hidden="true">
        <span>Ask your career agent</span>
        <Send />
      </div>
    </AnimationIsland>
  );
}
