/*
THESIS: A career search becomes a living radar desk, refusing the category’s static hero-plus-feature-grid routine.
OWN-WORLD: Paper white, ink black, and meaningful radar green; crisp work surfaces with scan lines and signal geometry.
STORY: See the agent, understand its work, explore the tools, compare support levels, resolve questions, and join the preview.
FIRST VIEWPORT: Floating navigation above a compressed three-line promise, with the interactive Spline agent occupying its center.
FORM: Reference-led asymmetric product demonstration, selected from the supplied composition; no seed roll because the user pinned the world.
*/

import { useEffect, useRef } from "react";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { StoryIntro } from "./components/StoryIntro";
import { Features } from "./components/Features";
import { Pricing } from "./components/Pricing";
import { ReferralBanner } from "./components/ReferralBanner";
import { FaqStories } from "./components/FaqStories";
import { Closing } from "./components/Closing";
import { ConfirmationPage } from "./pages/ConfirmationPage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { UnsubscribePage } from "./pages/UnsubscribePage";

function AmbientPointer() {
  const lightRef = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return undefined;

    const light = lightRef.current;
    if (!light) return undefined;
    let animationFrame = 0;
    let x = -400;
    let y = -400;

    function render() {
      light.style.transform = `translate3d(${x - 180}px, ${y - 180}px, 0)`;
      animationFrame = 0;
    }

    function handlePointer(event) {
      x = event.clientX;
      y = event.clientY;
      if (!animationFrame) animationFrame = requestAnimationFrame(render);
    }

    window.addEventListener("pointermove", handlePointer, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointer);
      if (animationFrame) cancelAnimationFrame(animationFrame);
    };
  }, []);

  return <div className="ambient-pointer" ref={lightRef} aria-hidden="true" />;
}

function ScrollProgress() {
  return (
    <div className="scroll-progress" aria-hidden="true">
      <span />
    </div>
  );
}

export default function App() {
  if (window.location.pathname === "/confirm") return <ConfirmationPage />;
  if (window.location.pathname === "/privacy") return <PrivacyPage />;
  if (window.location.pathname === "/unsubscribe") return <UnsubscribePage />;

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <AmbientPointer />
      <ScrollProgress />
      <div className="site-shell">
        <Header />
        <main id="main-content">
          <Hero />
          <StoryIntro />
          <Features />
          <Pricing />
          <ReferralBanner />
          <FaqStories />
        </main>
        <Closing />
      </div>
    </>
  );
}
