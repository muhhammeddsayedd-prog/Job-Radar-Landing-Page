import { useEffect, useRef } from "react";

export function Reveal({ as: Tag = "div", className = "", delay = 0, children, ...props }) {
  const elementRef = useRef(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    element.dataset.revealState = "waiting";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.dataset.revealState = "visible";
        observer.unobserve(element);
      },
      { threshold: 0.16, rootMargin: "0px 0px -6% 0px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={elementRef}
      className={`reveal ${className}`.trim()}
      style={{ "--reveal-delay": `${delay}ms` }}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function TiltSurface({ as: Tag = "article", className = "", children, ...props }) {
  const surfaceRef = useRef(null);

  function handlePointerMove(event) {
    if (event.pointerType === "touch") return;
    const surface = surfaceRef.current;
    if (!surface) return;
    const bounds = surface.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    surface.style.transitionDuration = "0ms";
    surface.style.transform = `perspective(900px) rotateX(${y * -2.2}deg) rotateY(${x * 2.2}deg) translateY(-3px)`;
  }

  function resetTilt() {
    const surface = surfaceRef.current;
    if (!surface) return;
    surface.style.transitionDuration = "";
    surface.style.transform = "";
  }

  return (
    <Tag
      ref={surfaceRef}
      className={`tilt-surface ${className}`.trim()}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function AnimationIsland({ as: Tag = "div", className = "", children, ...props }) {
  const islandRef = useRef(null);

  useEffect(() => {
    const island = islandRef.current;
    if (!island) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      island.dataset.paused = entry.isIntersecting ? "false" : "true";
    });
    observer.observe(island);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={islandRef} className={className} data-paused="false" {...props}>
      {children}
    </Tag>
  );
}
