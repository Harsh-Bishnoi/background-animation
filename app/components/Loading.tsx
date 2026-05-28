"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

interface LoadingProps {
  onDone: () => void;
}

const Loading = ({ onDone }: LoadingProps) => {
  const dataRef = useRef<HTMLSpanElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (headingRef.current) {
      const split = new SplitText(headingRef.current, { type: "lines" });
      gsap.from(split.lines, {
        rotationX: -100,
        transformOrigin: "50% 50% -160px",
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.25,
      });
    }
  }, []);

  useEffect(() => {
    let current = 0;       // displayed value
    let target  = 0;       // real progress target
    let rafId: number;
    let done    = false;

    // ── Update display by smoothly lerping current → target ──────────────────
    const tick = () => {
      if (done) return;
      // Lerp toward target — feels smooth but never overshoots
      current += (target - current) * 0.07;
      const display = Math.min(99, Math.round(current));
      if (dataRef.current) dataRef.current.textContent = display.toString();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    // ── Advance target based on real load signals ─────────────────────────────
    const setTarget = (v: number) => {
      target = Math.max(target, v); // never go backwards
    };

    // Phase 1 — DOM ready → 30 %
    setTarget(30);

    // Phase 2 — resources loading via PerformanceObserver
    let resourcesDone = false;
    const checkResources = () => {
      if (resourcesDone) return;
      const entries = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
      const total   = entries.length;
      if (total === 0) { setTarget(50); return; }
      const loaded  = entries.filter((e) => e.responseEnd > 0).length;
      const pct     = 30 + Math.round((loaded / total) * 45); // 30 → 75
      setTarget(pct);
    };

    let observer: PerformanceObserver | null = null;
    if (typeof PerformanceObserver !== "undefined") {
      observer = new PerformanceObserver(() => checkResources());
      observer.observe({ type: "resource", buffered: true });
    }
    checkResources();

    // Phase 3 — window load → 90 %
    const onLoad = () => setTarget(90);
    if (document.readyState === "complete") {
      onLoad();
    } else {
      window.addEventListener("load", onLoad, { once: true });
    }

    // Phase 4 — first paint / fonts → 100 %
    // Use requestIdleCallback if available, else short timeout
    const finish = () => {
      if (done) return;
      setTarget(100);
      // Wait until display actually reaches ~99 before calling onDone
      const waitForDisplay = () => {
        if (current >= 98) {
          done = true;
          cancelAnimationFrame(rafId);
          if (dataRef.current) dataRef.current.textContent = "100";
          setCompleted(true);
          setTimeout(() => onDone(), 800);
        } else {
          rafId = requestAnimationFrame(waitForDisplay);
        }
      };
      rafId = requestAnimationFrame(waitForDisplay);
    };

    if (typeof (window as any).requestIdleCallback !== "undefined") {
      (window as any).requestIdleCallback(finish, { timeout: 3000 });
    } else {
      // Fallback: fire after load + small buffer
      const onLoadFinish = () => setTimeout(finish, 200);
      if (document.readyState === "complete") {
        onLoadFinish();
      } else {
        window.addEventListener("load", onLoadFinish, { once: true });
      }
    }

    return () => {
      done = true;
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener("load", onLoad);
    };
  }, [onDone]);

  return (
    <div className="min-h-screen bg-black flex justify-center items-center relative">
      <div className="max-w-285 mx-auto w-full flex flex-col items-center justify-center">
        <div className="loading-square w-20 h-20 flex flex-col justify-between mb-15 rotate-45">
          <div className="flex justify-between w-full">
            <div className="h-3 w-3 bg-white"></div>
            <div className="h-3 w-3 bg-white"></div>
          </div>
          <div className="flex justify-between w-full">
            <div className="h-3 w-3 bg-white"></div>
            <div className="h-3 w-3 bg-white"></div>
          </div>
        </div>
        <h2
          ref={headingRef}
          className="text-5xl text-white max-w-180 text-center"
          style={{ perspective: 800 }}
        >
          Your workplace has the answer. Ask Dala to find it.
        </h2>
      </div>
      <div className="absolute overflow-hidden bottom-10 left-20 items-center text-2xl text-white flex">
        <div className="">
          <span>{completed ? "Completed" : "Loading"}</span>
          {!completed && <span className="loading-dots"></span>}
        </div>
      </div>
      <div className="absolute overflow-hidden bottom-10 right-20">
        <div className="">
          <span ref={dataRef} className="text-2xl text-white">
            0
          </span>
        </div>
      </div>
    </div>
  );
};

export default Loading;
