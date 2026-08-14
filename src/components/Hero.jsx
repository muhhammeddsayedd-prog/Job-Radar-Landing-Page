import { useEffect, useRef, useState } from "react";
import { Check, MousePointer2, Play } from "lucide-react";
import { AnimationIsland } from "./MotionPrimitives";
import { capabilities, outcomes, tickerItems } from "../content";
import { WaitlistForm } from "./WaitlistForm";
import { track } from "../lib/analytics";

const WHEEL_STEP_MS = 2400;
const WHEEL_MOVE_MS = 520;

function getWheelOffset(index, activeIndex, itemCount) {
  const wrapPoint = Math.ceil(itemCount / 2);
  let offset = (index - activeIndex + itemCount) % itemCount;
  if (offset >= wrapPoint) offset -= itemCount;
  return offset;
}

function CapabilityRail({ items, side }) {
  const initialIndex = side === "left" ? Math.min(4, items.length - 1) : 0;
  const railRef = useRef(null);
  const settleTimerRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [isAnimating, setIsAnimating] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotionPreference = () => setPrefersReducedMotion(motionQuery.matches);

    syncMotionPreference();
    motionQuery.addEventListener("change", syncMotionPreference);
    return () => motionQuery.removeEventListener("change", syncMotionPreference);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    const rail = railRef.current;
    if (!rail) return undefined;

    let isVisible = true;
    let intervalTimer;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (!isVisible) setIsAnimating(false);
      },
      { threshold: 0.2 },
    );

    const advanceWheel = () => {
      if (!isVisible || document.hidden) return;

      setIsAnimating(true);
      setActiveIndex((currentIndex) => (currentIndex + 1) % items.length);
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = window.setTimeout(
        () => setIsAnimating(false),
        WHEEL_MOVE_MS,
      );
    };

    observer.observe(rail);
    const startTimer = window.setTimeout(
      () => {
        advanceWheel();
        intervalTimer = window.setInterval(advanceWheel, WHEEL_STEP_MS);
      },
      side === "left" ? 1800 : 2120,
    );

    return () => {
      observer.disconnect();
      window.clearTimeout(startTimer);
      window.clearInterval(intervalTimer);
      window.clearTimeout(settleTimerRef.current);
    };
  }, [items.length, prefersReducedMotion, side]);

  const maximumForwardOffset = Math.ceil(items.length / 2) - 1;

  return (
    <ul
      ref={railRef}
      className={`capability-rail capability-rail-${side}`}
      data-animating={isAnimating ? "true" : "false"}
      aria-label={`${side} capability list`}
    >
      {items.map((item, index) => {
        const offset = getWheelOffset(index, activeIndex, items.length);
        const distance = Math.min(Math.abs(offset), 3);
        const isActive = offset === 0;

        return (
          <li
            key={item}
            className={isActive ? "active" : ""}
            data-wrapping={offset === maximumForwardOffset ? "true" : "false"}
            aria-current={isActive ? "true" : undefined}
            style={{
              "--rail-y": `${offset * 40}px`,
              "--rail-depth": `${distance * -24}px`,
              "--rail-tilt": `${offset * -14}deg`,
              "--rail-scale": Math.max(0.85, 1 - distance * 0.05),
              "--rail-opacity": Math.max(0.26, 1 - distance * 0.31),
            }}
          >
            <span className="capability-indicator" aria-hidden="true" />
            <span className="capability-label">{item}</span>
          </li>
        );
      })}
    </ul>
  );
}

function HeroTitle() {
  const lines = [
    ["Your", "job search,"],
    ["running", "under"],
    ["your", "rules."],
  ];

  return (
    <h1 className="hero-title" id="hero-title">
      {lines.map((line, lineIndex) => (
        <span className="hero-title-line" key={line.join("-")}>
          {line.map((word, wordIndex) => (
            <span
              className="hero-word"
              key={word}
              style={{ "--word-index": lineIndex * 2 + wordIndex }}
            >
              {word}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}

function LiveTicker() {
  const repeatedItems = [...tickerItems, ...tickerItems];
  return (
    <AnimationIsland className="signal-ticker" aria-label="Illustrative live opportunity signals">
      <div className="ticker-status">
        <span className="live-dot" aria-hidden="true" />
        Live opportunity signals
      </div>
      <div className="ticker-window">
        <div className="ticker-track">
          {repeatedItems.map((item, index) => (
            <div className="ticker-item" key={`${item.label}-${index}`} aria-hidden={index >= tickerItems.length}>
              <span className="ticker-role">{item.label}</span>
              <span>{item.meta}</span>
              <span className="ticker-item-status">
                <Check aria-hidden="true" />
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </AnimationIsland>
  );
}

export function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <CapabilityRail items={capabilities} side="left" />
      <CapabilityRail items={outcomes} side="right" />

      <div className="hero-stage">
        <div className="hero-title-wrap">
          <span className="hero-category">AI Career Agent · Founding waitlist</span>
          <HeroTitle />
        </div>

        <AnimationIsland className="spline-stage">
          <spline-viewer
            url="https://prod.spline.design/nRk-sQTDv99dLxiZ/scene.splinecode?v=20260727-latest-2"
            loading-anim-type="spinner-small-dark"
            aria-label="Interactive Job Radar AI agent"
          />
          <div className="interaction-note">
            <MousePointer2 aria-hidden="true" />
            Move around me
          </div>
        </AnimationIsland>

        <div className="hero-copy">
          <p>
            Job Radar is being prepared to find fresh, high-fit roles, create
            truthful tailored applications, apply through supported ATS
            workflows under your rules, and record every action.
          </p>
          <WaitlistForm placement="hero" />
          <div className="hero-actions hero-secondary-action">
            <a
              className="button button-text"
              href="#how-it-works"
              onClick={() => {
                window.sessionStorage.setItem("jr_demo_started", "true");
                track("demo_started");
              }}
            >
              <Play aria-hidden="true" />
              See how it works
            </a>
          </div>
        </div>
      </div>

      <LiveTicker />
    </section>
  );
}
