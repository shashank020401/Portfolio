import { useOutlet, useLocation } from "react-router-dom";
import { useEffect, useRef, useState, lazy, Suspense } from "react";

import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useScroll,
  useInView,
  useReducedMotion,
} from "motion/react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const BackgroundScene = lazy(() => import("../three/BackgroundScene"));

/* =========================================
   INTERACTIVE CURSOR
========================================= */

const InteractiveCursor = () => {
  const prefersReducedMotion = useReducedMotion();

  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const ringX = useSpring(mouseX, {
    stiffness: 520,
    damping: 32,
    mass: 0.5,
  });

  const ringY = useSpring(mouseY, {
    stiffness: 520,
    damping: 32,
    mass: 0.5,
  });

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");

    const update = () => setEnabled(query.matches);

    update();

    query.addEventListener("change", update);

    return () => {
      query.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!enabled || prefersReducedMotion) return;

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch" ||
          (event.target instanceof Element &&
            event.target.closest("input, textarea, select, iframe, [contenteditable=true]"))) {
        hide();
        return;
      }
      if (mouseX.get() === -100) {
        ringX.jump(event.clientX);
        ringY.jump(event.clientY);
      }

      mouseX.set(event.clientX);
      mouseY.set(event.clientY);

      setVisible(true);

      const target = event.target;

      setHovering(
        target instanceof Element &&
          Boolean(
            target.closest(
              "a, button, input, textarea, select, [role='button'], [data-cursor='hover']",
            ),
          ),
      );
    };

    const hide = () => {
      setVisible(false);
      setPressed(false);
    };

    const down = () => setPressed(true);
    const up = () => setPressed(false);

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("blur", hide);

    document.documentElement.addEventListener("pointerleave", hide);

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("blur", hide);

      document.documentElement.removeEventListener("pointerleave", hide);
    };
  }, [enabled, prefersReducedMotion, mouseX, mouseY, ringX, ringY]);

  if (!enabled || prefersReducedMotion) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999]" aria-hidden="true">
      {/* Cursor Outer Ring */}

      <motion.div
        style={{
          x: ringX,
          y: ringY,
        }}
        className="absolute left-0 top-0"
      >
        <motion.svg
          viewBox="0 0 48 48"
          className="size-12 -translate-x-1/2 -translate-y-1/2 text-primary"
          animate={{
            opacity: visible ? 1 : 0,
            scale: pressed ? 0.55 : hovering ? 1.16 : 0.78,
            rotate: hovering ? 45 : 0,
          }}
          transition={{ type: "spring", stiffness: 440, damping: 25 }}
          fill="none"
          stroke="currentColor"
        >
          <circle cx="24" cy="24" r="19" strokeOpacity={hovering ? 0.85 : 0.4}
            fill="currentColor" fillOpacity={hovering ? 0.09 : 0.025} />
          <path d="M24 1v5 M24 42v5 M1 24h5 M42 24h5"
            strokeWidth="1.6" strokeLinecap="round" />
        </motion.svg>
      </motion.div>
    </div>
  );
};

/* =========================================
   FUTURISTIC VIEWPORT HUD
========================================= */

const ViewportHUD = () => {
  const reducedMotion = useReducedMotion();

  const coordinatesRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reducedMotion) return;

    const update = (event: PointerEvent) => {
      if (!coordinatesRef.current) return;

      const x = String(Math.round(event.clientX)).padStart(4, "0");

      const y = String(Math.round(event.clientY)).padStart(4, "0");

      coordinatesRef.current.textContent = `X:${x} / Y:${y}`;
    };

    window.addEventListener("pointermove", update);

    return () => {
      window.removeEventListener("pointermove", update);
    };
  }, [reducedMotion]);

  return (
    <div
      className="
        pointer-events-none fixed inset-0
        z-40 hidden lg:block
      "
      aria-hidden="true"
    >
      {/* Top Left Corner */}

      <div
        className="
          absolute left-5 top-5
          size-7 border-l border-t
          border-primary/35
        "
      />

      {/* Top Right Corner */}

      <div
        className="
          absolute right-5 top-5
          size-7 border-r border-t
          border-primary/35
        "
      />

      {/* Bottom Left Corner */}

      <div
        className="
          absolute bottom-5 left-5
          size-7 border-b border-l
          border-primary/35
        "
      />

      {/* Bottom Right Corner */}

      <div
        className="
          absolute bottom-5 right-5
          size-7 border-b border-r
          border-primary/35
        "
      />

      {/* Left Technical Indicator */}

      <div
        className="
          absolute left-5 top-1/2
          flex -translate-y-1/2
          flex-col items-center gap-3
        "
      >
        <div
          className="
            h-16 w-px bg-linear-to-b
            from-transparent to-primary/40
          "
        />

        <div className="size-1.5 rotate-45 bg-primary/70" />

        <div
          className="
            h-16 w-px bg-linear-to-b
            from-primary/40 to-transparent
          "
        />
      </div>

      {/* Right Technical Indicator */}

      <div
        className="
          absolute right-5 top-1/2
          flex -translate-y-1/2
          flex-col items-center gap-3
        "
      >
        <div
          className="
            h-16 w-px bg-linear-to-b
            from-transparent to-primary/40
          "
        />

        <motion.div
          animate={
            reducedMotion
              ? undefined
              : {
                  opacity: [0.3, 1, 0.3],
                }
          }
          transition={{
            duration: 3,
            repeat: Infinity,
          }}
          className="
            size-1.5 rounded-full bg-primary
            shadow-[0_0_12px_var(--color-primary)]
          "
        />

        <div
          className="
            h-16 w-px bg-linear-to-b
            from-primary/40 to-transparent
          "
        />
      </div>

      {/* Bottom Left Identity */}

      <div
        className="
          absolute bottom-6 left-12
          flex items-center gap-2
        "
      >
        <motion.span
          animate={
            reducedMotion
              ? undefined
              : {
                  opacity: [0.4, 1, 0.4],
                }
          }
          transition={{
            duration: 2.5,
            repeat: Infinity,
          }}
          className="
            size-1.5 rounded-full bg-primary
            shadow-[0_0_10px_var(--color-primary)]
          "
        />

        <span
          className="
            text-[9px] font-medium
            tracking-[0.25em] text-muted/60
          "
        >
          INTERACTIVE PORTFOLIO
        </span>
      </div>

      {/* Live Cursor Coordinates */}

      <div className="absolute bottom-6 right-12">
        <span
          ref={coordinatesRef}
          className="
            font-mono text-[9px]
            tracking-widest text-muted/50
          "
        >
          X:0000 / Y:0000
        </span>
      </div>
    </div>
  );
};

/* =========================================
   GLOBAL ATMOSPHERIC ENVIRONMENT
========================================= */

const AtmosphericEnvironment = () => {
  const reducedMotion = useReducedMotion();

  const mouseX = useMotionValue(-1000);
  const mouseY = useMotionValue(-1000);

  const springX = useSpring(mouseX, {
    stiffness: 80,
    damping: 25,
    mass: 0.8,
  });

  const springY = useSpring(mouseY, {
    stiffness: 80,
    damping: 25,
    mass: 0.8,
  });

  useEffect(() => {
    if (reducedMotion || !window.matchMedia("(pointer: fine)").matches) {
      return;
    }

    const move = (event: PointerEvent) => {
      mouseX.set(event.clientX);
      mouseY.set(event.clientY);
    };

    const reset = () => {
      mouseX.set(-1000);
      mouseY.set(-1000);
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("blur", reset);

    document.documentElement.addEventListener("pointerleave", reset);

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", reset);

      document.documentElement.removeEventListener("pointerleave", reset);
    };
  }, [mouseX, mouseY, reducedMotion]);

  return (
    <div
      className="
        pointer-events-none fixed inset-0
        z-0 overflow-hidden
      "
      aria-hidden="true"
    >
      {/* Atmospheric Base */}

      <div className="absolute inset-0 bg-background" />

      {/* Persistent Quantum 3D Background */}

      <Suspense fallback={null}>
        <BackgroundScene />
      </Suspense>

      {/* Subtle Interactive Spotlight */}

      {!reducedMotion && (
        <motion.div
          style={{ x: springX, y: springY, background: "radial-gradient(closest-side, var(--color-glow), transparent)" }}
          className="absolute -left-[338px] -top-[338px] size-[676px] opacity-10"
        />
      )}

      {/* Top Atmospheric Lighting */}

      <div
        className="
          absolute -top-48 left-1/4
          h-96 w-[50%] rounded-full
          bg-primary/3 blur-[150px]
        "
      />

      {/* Bottom Atmospheric Lighting */}

      <div
        className="
          absolute -bottom-60 -left-40
          size-[500px] rounded-full
          bg-primary/3 blur-[160px]
        "
      />

      {/* Architectural Perspective Floor */}

      <div
        className="
          absolute inset-x-0 bottom-0
          h-[30vh] overflow-hidden opacity-15
        "
        style={{
          perspective: "450px",
          maskImage: "linear-gradient(to top, black, transparent)",
        }}
      >
        <div
          className="
            absolute -inset-x-full bottom-0
            h-[200%]
          "
          style={{
            backgroundImage: `
              linear-gradient(
                var(--color-border) 1px,
                transparent 1px
              ),
              linear-gradient(
                90deg,
                var(--color-border) 1px,
                transparent 1px
              )
            `,
            backgroundSize: "70px 70px",
            transform: "rotateX(60deg)",
            transformOrigin: "center bottom",
          }}
        />
      </div>

      {/* Top Cinematic Fade */}

      <div
        className="
          absolute inset-x-0 top-0 h-24
          bg-linear-to-b
          from-background/60 to-transparent
        "
      />

      {/* Bottom Cinematic Fade */}

      <div
        className="
          absolute inset-x-0 bottom-0 h-24
          bg-linear-to-t
          from-background/60 to-transparent
        "
      />
    </div>
  );
};

/* =========================================
   GLOBAL SCROLL PROGRESS
========================================= */

const ScrollProgress = () => {
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll();

  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.3,
  });

  return (
    <motion.div
      style={{
        scaleX: reducedMotion ? scrollYProgress : progress,
      }}
      className="
        pointer-events-none fixed inset-x-0
        top-0 z-90 h-[2px] origin-left
        bg-primary
        shadow-[0_0_15px_var(--color-primary)]
      "
      aria-hidden="true"
    />
  );
};

/* =========================================
   MAIN PORTFOLIO LAYOUT
========================================= */

const MainLayout = () => {
  const footerRef = useRef<HTMLDivElement>(null);
  const footerVisible = useInView(footerRef);
  const { pathname } = useLocation();

  const outlet = useOutlet();

  const prefersReducedMotion = useReducedMotion();

  const resetScroll = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  };

  return (
    <div
      className="
        relative isolate min-h-dvh
        overflow-x-clip
        bg-background text-foreground
        font-sans
        selection:bg-primary
        selection:text-background
      "
    >
      {/* Accessibility */}

      <a
        href="#main-content"
        className="
          fixed left-4 top-4 z-110
          -translate-y-24 rounded-md
          bg-primary px-4 py-2
          font-medium text-background
          focus:translate-y-0
        "
      >
        Skip to content
      </a>

      {/* Global 3D Environment */}

      <AtmosphericEnvironment />

      {/* Scroll Indicator */}

      <ScrollProgress />

      {/* Futuristic HUD */}

      <ViewportHUD />

      {/* Interactive Cursor */}

      <InteractiveCursor />

      {/* Navbar */}

      {!footerVisible && <Navbar />}

      {/* Cinematic Route Transitions */}

      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 min-h-dvh"

      >
        <AnimatePresence mode="wait" initial={false} onExitComplete={resetScroll}>
          <motion.div
            key={pathname}
            initial={
              prefersReducedMotion
                ? false
                : {
                    opacity: 0,
                    y: 10,
                  }
            }
            animate={{
              opacity: 1,
              y: 0,
              transitionEnd: { transform: "none" },
            }}
            exit={
              prefersReducedMotion
                ? { opacity: 1 }
                : {
                    opacity: 0,
                    transition: { duration: 0.12 },
                  }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="
              relative min-h-dvh
              origin-center
            "
          >
            {outlet}
          </motion.div>
        </AnimatePresence>
      </main>
      <div ref={footerRef} className="relative z-10">
        <Footer />
      </div>
    </div>
  );
};

export default MainLayout;
