import {
  motion,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useTransform,
  useReducedMotion,
  useScroll,
} from "motion/react";

import {
  Code2,
  Braces,
  Terminal,
  Database,
  Cpu,
  GitBranch,
  Layers3,
  Globe,
} from "lucide-react";

import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import profileImage from "../assets/profile.webp";

/* =========================================
   CONFIGURATION
========================================= */

const PRIMARY = "#C2F527";

const SPRING = {
  stiffness: 100,
  damping: 25,
  mass: 0.7,
};

/* =========================================
   FLOATING DEVELOPER ICONS
========================================= */

const icons = [
  {
    icon: Code2,
    position: "-left-[16%] top-[10%]",
    depth: 90,
    delay: 0,
    size: 52,
  },
  {
    icon: Braces,
    position: "-right-[13%] top-[15%]",
    depth: 110,
    delay: 0.8,
    size: 48,
  },
  {
    icon: Terminal,
    position: "-left-[20%] top-[48%]",
    depth: 120,
    delay: 1.6,
    size: 56,
  },
  {
    icon: Database,
    position: "-right-[18%] top-[55%]",
    depth: 85,
    delay: 2.4,
    size: 50,
  },
  {
    icon: GitBranch,
    position: "-left-[8%] bottom-[5%]",
    depth: 100,
    delay: 3.2,
    size: 46,
  },
  {
    icon: Layers3,
    position: "-right-[8%] -bottom-[5%]",
    depth: 125,
    delay: 4,
    size: 54,
  },
  {
    icon: Cpu,
    position: "right-[20%] -top-[12%]",
    depth: -40,
    delay: 1.2,
    size: 42,
  },
  {
    icon: Globe,
    position: "left-[30%] -bottom-[15%]",
    depth: -30,
    delay: 2.8,
    size: 40,
  },
];

const FloatingIcons = () => {
  const reducedMotion = useReducedMotion();

  return (
    <>
      {icons.map((item, index) => {
        const Icon = item.icon;

        return (
          <div
            key={index}
            className={`absolute ${item.position}`}
            style={{
              transform: `translateZ(${item.depth}px)`,
              transformStyle: "preserve-3d",
            }}
          >
            <motion.div
              animate={
                reducedMotion
                  ? { y: 0, rotate: 0 }
                  : {
                      y: [0, -12, 0],
                      rotate: [-5, 5, -5],
                    }
              }
              transition={{
                duration: 5 + (index % 3),
                delay: item.delay,
                repeat: reducedMotion ? 0 : Infinity,
                ease: "easeInOut",
              }}
              style={{
                width: item.size,
                height: item.size,
              }}
              className="
                relative flex items-center justify-center
                rounded-2xl
                border border-primary/20
                bg-surface/95
                text-primary
                shadow-[0_15px_40px_#00000090]
                backdrop-blur-xl
              "
            >
              {/* Edge Highlight */}

              <div
                className="
                  absolute inset-x-3 top-0 h-px
                  bg-linear-to-r
                  from-transparent
                  via-primary/70
                  to-transparent
                "
              />

              <Icon size={item.size * 0.42} strokeWidth={1.5} />

              {/* Status Indicator */}

              <motion.span
                animate={
                  reducedMotion ? { opacity: 1 } : { opacity: [0.3, 1, 0.3] }
                }
                transition={{
                  duration: 3,
                  delay: item.delay,
                  repeat: reducedMotion ? 0 : Infinity,
                }}
                className="
                  absolute right-1.5 top-1.5
                  size-1 rounded-full bg-primary
                "
              />
            </motion.div>
          </div>
        );
      })}
    </>
  );
};

/* =========================================
   ANIMATED CIRCUIT CONNECTIONS
========================================= */

const CircuitConnections = () => {
  const reducedMotion = useReducedMotion();

  const paths = [
    "M 250 250 H 100 V 80 H 20",
    "M 250 250 H 400 V 100 H 480",
    "M 250 250 H 70 V 320 H 10",
    "M 250 250 H 430 V 350 H 490",
    "M 250 250 V 440 H 120 V 490",
    "M 250 250 V 60 H 360 V 10",
  ];

  return (
    <div
      className="absolute -inset-[25%]"
      style={{
        transform: "translateZ(-100px)",
      }}
    >
      <svg
        viewBox="0 0 500 500"
        preserveAspectRatio="none"
        className="size-full overflow-visible"
      >
        {paths.map((path, index) => (
          <g key={index}>
            <path
              d={path}
              fill="none"
              stroke={PRIMARY}
              strokeWidth="0.7"
              opacity="0.12"
            />

            <motion.path
              d={path}
              fill="none"
              stroke={PRIMARY}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray="15 220"
              animate={
                reducedMotion
                  ? { strokeDashoffset: 0 }
                  : { strokeDashoffset: [0, -470] }
              }
              transition={{
                duration: 5,
                delay: index * 0.7,
                repeat: reducedMotion ? 0 : Infinity,
                ease: "linear",
              }}
              opacity="0.6"
            />
          </g>
        ))}
      </svg>
    </div>
  );
};

/* =========================================
   3D PORTRAIT FRAME
========================================= */

const PortraitFrame = () => {
  const reducedMotion = useReducedMotion();

  return (
    <div
      className="relative size-full"
      style={{
        transformStyle: "preserve-3d",
      }}
    >
      {/* Atmospheric Rear Glow */}

      <div
        className="
          absolute -inset-12 rounded-full
          bg-primary/10 blur-[90px]
        "
        style={{
          transform: "translateZ(-140px)",
        }}
      />

      {/* Architectural Depth Layers */}

      {[1, 2, 3].map((layer) => (
        <div
          key={layer}
          className="
            absolute inset-0
            rounded-[32px]
            border border-primary/15
            bg-surface/60
          "
          style={{
            transform: `
              translate3d(
                ${layer * 12}px,
                ${layer * 12}px,
                ${layer * -35}px
              )
            `,
          }}
        />
      ))}

      {/* Main Portrait Container */}

      <div
        className="
          absolute inset-0
          overflow-hidden rounded-[32px]
          border border-primary/30
          bg-surface p-2
          shadow-[0_35px_100px_#000000b0]
        "
      >
        {/* Animated Border */}

        {!reducedMotion && (
          <motion.div
            animate={{
              rotate: [0, 360],
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute -inset-[70%]"
            style={{
              background: `
                conic-gradient(
                  transparent 0deg,
                  transparent 270deg,
                  ${PRIMARY} 320deg,
                  transparent 360deg
                )
              `,
            }}
          />
        )}

        {/* Original Profile Photograph */}

        <div
          className="
            relative size-full
            overflow-hidden rounded-[25px]
            bg-background
          "
        >
          <img
            src={profileImage}
            alt="Punna Shashank"
            draggable={false}
            className="
              size-full select-none
              object-cover object-center
            "
          />

          {/* Subtle Cinematic Shading */}

          <div
            className="
              absolute inset-0
              bg-linear-to-t
              from-background/35
              via-transparent
              to-transparent
            "
          />

          {/* Glass Reflection */}

          {!reducedMotion && (
            <motion.div
              initial={{ x: "-200%" }}
              animate={{ x: "500%" }}
              transition={{
                duration: 3,
                repeat: Infinity,
                repeatDelay: 7,
                ease: "easeInOut",
              }}
              className="
                absolute inset-y-0 w-1/4
                -skew-x-12
                bg-linear-to-r
                from-transparent
                via-white/15
                to-transparent
              "
            />
          )}
        </div>
      </div>

      {/* Top Neon Edge */}

      <div
        className="
          absolute inset-x-10 top-0 h-px
          bg-linear-to-r
          from-transparent
          via-primary
          to-transparent
          shadow-[0_0_15px_var(--color-primary)]
        "
      />

      {/* Bottom Neon Edge */}

      <div
        className="
          absolute inset-x-10 bottom-0 h-px
          bg-linear-to-r
          from-transparent
          via-primary/60
          to-transparent
        "
      />

      {/* Technical Corner Markers */}

      <div
        className="
          absolute -left-3 -top-3 size-9
          rounded-tl-xl border-l border-t
          border-primary/70
        "
      />

      <div
        className="
          absolute -right-3 -top-3 size-9
          rounded-tr-xl border-r border-t
          border-primary/30
        "
      />

      <div
        className="
          absolute -bottom-3 -left-3 size-9
          rounded-bl-xl border-b border-l
          border-primary/30
        "
      />

      <div
        className="
          absolute -bottom-3 -right-3 size-9
          rounded-br-xl border-b border-r
          border-primary/70
        "
      />
    </div>
  );
};

/* =========================================
   FLOATING GEOMETRIC ACCENTS
========================================= */

const accents = [
  { x: -24, y: -12, size: 12, depth: -30 },
  { x: 115, y: 5, size: 9, depth: -60 },
  { x: -30, y: 80, size: 14, depth: -20 },
  { x: 120, y: 85, size: 10, depth: -40 },
  { x: 45, y: -20, size: 8, depth: -70 },
  { x: 70, y: 120, size: 12, depth: -50 },
];

const GeometricAccents = () => {
  const reducedMotion = useReducedMotion();

  return (
    <>
      {accents.map((accent, index) => (
        <div
          key={index}
          className="absolute"
          style={{
            left: `${accent.x}%`,
            top: `${accent.y}%`,
            transform: `translateZ(${accent.depth}px)`,
          }}
        >
          <motion.div
            animate={
              reducedMotion
                ? { rotate: 45 }
                : {
                    rotate: [45, 225, 405],
                    y: [0, -15, 0],
                  }
            }
            transition={{
              duration: 10 + index,
              repeat: reducedMotion ? 0 : Infinity,
              ease: "linear",
            }}
            style={{
              width: accent.size,
              height: accent.size,
            }}
            className="
              border border-primary/35
              bg-primary/5
            "
          />
        </div>
      ))}
    </>
  );
};

/* =========================================
   INTERACTIVE 3D PORTRAIT
========================================= */

const InteractivePortrait = () => {
  const reducedMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(mouseX, SPRING);
  const springY = useSpring(mouseY, SPRING);

  /* Mouse Responsive Rotation */

  const rotateX = useTransform(springY, [-1, 1], [12, -12]);

  const rotateY = useTransform(springX, [-1, 1], [-18, 18]);

  const translateX = useTransform(springX, [-1, 1], [-22, 22]);

  const translateY = useTransform(springY, [-1, 1], [-15, 15]);

  /* Dynamic Lighting */

  const lightX = useTransform(springX, [-1, 1], [0, 100]);

  const lightY = useTransform(springY, [-1, 1], [0, 100]);

  const dynamicLight = useMotionTemplate`
    radial-gradient(
      ellipse at ${lightX}% ${lightY}%,
      rgba(194,245,39,0.14),
      transparent 65%
    )
  `;

  /* Scroll Parallax */

  const { scrollY } = useScroll();

  const scrollOffset = useTransform(scrollY, [0, 700], [0, -65]);

  const scrollOpacity = useTransform(scrollY, [0, 250, 700], [1, 1, 0]);

  const scrollScale = useTransform(scrollY, [0, 700], [1, 0.9]);

  /* Pointer Tracking */

  useEffect(() => {
    if (reducedMotion) return;

    const media = window.matchMedia("(min-width: 1024px) and (pointer: fine)");

    const handlePointerMove = (event: PointerEvent) => {
      if (!media.matches || event.pointerType === "touch") {
        return;
      }

      mouseX.set((event.clientX / window.innerWidth) * 2 - 1);

      mouseY.set((event.clientY / window.innerHeight) * 2 - 1);
    };

    const resetPointer = () => {
      mouseX.set(0);
      mouseY.set(0);
    };

    window.addEventListener("pointermove", handlePointerMove);

    window.addEventListener("blur", resetPointer);

    document.documentElement.addEventListener("pointerleave", resetPointer);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);

      window.removeEventListener("blur", resetPointer);

      document.documentElement.removeEventListener(
        "pointerleave",
        resetPointer,
      );
    };
  }, [mouseX, mouseY, reducedMotion]);

  return (
    <div
      className="
        absolute right-[12%] top-1/2
        hidden -translate-y-1/2
        lg:block
      "
    >
      {/* Scroll Responsive Wrapper */}

      <motion.div
        style={{
          y: reducedMotion ? 0 : scrollOffset,
          opacity: scrollOpacity,
          scale: reducedMotion ? 1 : scrollScale,
        }}
      >
        {/* Cinematic Entrance */}

        <motion.div
          initial={
            reducedMotion
              ? false
              : {
                  opacity: 0,
                  scale: 0.9,
                  y: 30,
                }
          }
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
          }}
          transition={{
            duration: reducedMotion ? 0 : 1.2,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {/* 3D Perspective */}

          <div style={{ perspective: "1600px" }}>
            <motion.div
              style={{
                rotateX: reducedMotion ? 0 : rotateX,
                rotateY: reducedMotion ? 0 : rotateY,
                x: reducedMotion ? 0 : translateX,
                y: reducedMotion ? 0 : translateY,
                transformStyle: "preserve-3d",
              }}
              className="
                relative aspect-[4/5]
                w-[clamp(240px,28vw,420px)]
                max-w-[44dvh]
              "
            >
              {/* Dynamic Ambient Lighting */}

              <motion.div
                style={{
                  background: dynamicLight,
                  transform: "translateZ(-150px)",
                }}
                className="
                  absolute -inset-[40%]
                  rounded-full blur-[70px]
                "
              />

              {/* Architectural Connections */}

              <CircuitConnections />

              {/* Geometric Details */}

              <GeometricAccents />

              {/* Main Profile Photograph */}

              <PortraitFrame />

              {/* Floating Developer Icons */}

              <FloatingIcons />
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

/* =========================================
   MOBILE PORTRAIT
========================================= */

const MobilePortrait = () => {
  const reducedMotion = useReducedMotion();

  const { scrollY } = useScroll();

  const opacity = useTransform(scrollY, [0, 200, 500], [1, 0.8, 0]);

  return (
    <motion.div
      style={{ opacity }}
      className="
        absolute left-1/2 top-[12dvh]
        w-[46vw] max-w-[220px]
        -translate-x-1/2 lg:hidden
      "
    >
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reducedMotion ? 0 : 0.8,
        }}
      >
        <div className="relative aspect-[4/5]">
          <PortraitFrame />
        </div>

        {/* Minimal Mobile Technology Icons */}

        <div className="mt-5 flex justify-center gap-2">
          {[Code2, Braces, Terminal, Database].map((Icon, index) => (
            <div
              key={index}
              className="
                  flex size-8 items-center justify-center
                  rounded-lg border border-primary/15
                  bg-surface text-primary
                "
            >
              <Icon size={15} strokeWidth={1.5} />
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};

/* =========================================
   AMBIENT PARTICLES
========================================= */

const particles = Array.from({ length: 32 }, (_, index) => ({
  x: (index * 37.17) % 100,
  y: (index * 23.91) % 100,
  size: index % 6 === 0 ? 3 : 1.5,
  delay: (index % 8) * 0.7,
}));

const ParticleField = () => {
  const reducedMotion = useReducedMotion();

  return (
    <div className="absolute inset-0 overflow-hidden">
      {particles.map((particle, index) => (
        <motion.span
          key={index}
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: particle.size,
            height: particle.size,
          }}
          animate={
            reducedMotion
              ? { opacity: 0.15 }
              : {
                  y: [0, -30, 0],
                  opacity: [0.08, 0.45, 0.08],
                }
          }
          transition={{
            duration: 7 + (index % 5),
            delay: particle.delay,
            repeat: reducedMotion ? 0 : Infinity,
            ease: "easeInOut",
          }}
          className="
            absolute rounded-full bg-primary
            shadow-[0_0_8px_var(--color-glow)]
          "
        />
      ))}
    </div>
  );
};

/* =========================================
   GLOBAL BACKGROUND SCENE
========================================= */

const BackgroundScene = () => {
  const { pathname } = useLocation();

  const isHome = pathname === "/";

  return (
    <div
      className="
        pointer-events-none fixed inset-0
        z-0 overflow-hidden bg-background
      "
      aria-hidden="true"
    >
      {/* Atmospheric Base */}

      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(
              ellipse at 78% 45%,
              rgba(194,245,39,0.055),
              transparent 45%
            ),
            radial-gradient(
              ellipse at 10% 100%,
              var(--color-surface),
              transparent 50%
            ),
            var(--color-background)
          `,
        }}
      />

      {/* Technical Grid */}

      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage: `
            linear-gradient(
              var(--color-muted) 1px,
              transparent 1px
            ),
            linear-gradient(
              90deg,
              var(--color-muted) 1px,
              transparent 1px
            )
          `,
          backgroundSize: "75px 75px",
          maskImage: `
            radial-gradient(
              ellipse at 75% 50%,
              black,
              transparent 75%
            )
          `,
        }}
      />

      {/* Ambient Particle Environment */}

      <ParticleField />

      {/* Homepage Portrait */}

      {isHome && (
        <>
          <InteractivePortrait />
          <MobilePortrait />
        </>
      )}

      {/* Left-Side Content Readability */}

      <div
        className="absolute inset-0 hidden lg:block"
        style={{
          background: `
            linear-gradient(
              90deg,
              var(--color-background) 0%,
              rgba(8,9,13,0.85) 18%,
              rgba(8,9,13,0.25) 35%,
              transparent 50%
            )
          `,
        }}
      />

      {/* Top Cinematic Fade */}

      <div
        className="
          absolute inset-x-0 top-0 h-20
          bg-linear-to-b
          from-background/60 to-transparent
        "
      />

      {/* Bottom Cinematic Fade */}

      <div
        className="
          absolute inset-x-0 bottom-0 h-24
          bg-linear-to-t
          from-background/80 to-transparent
        "
      />

      {/* Edge Vignette */}

      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(
              ellipse at center,
              transparent 65%,
              rgba(8,9,13,0.4) 100%
            )
          `,
        }}
      />
    </div>
  );
};

export default BackgroundScene;
