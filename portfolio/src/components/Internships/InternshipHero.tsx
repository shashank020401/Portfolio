import {
  type PointerEvent,
} from "react";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";

import {
  ArrowDown,
  ArrowUpRight,
  BriefcaseBusiness,
  Code2,
  Terminal,
  GitBranch,
  Monitor,
  GraduationCap,
  Sparkles,
  Workflow,
  Command,
  Activity,
  Cpu,
  type LucideIcon,
} from "lucide-react";

// ============================================================
// CONSTANTS
// ============================================================

const EASE = [0.22, 1, 0.36, 1] as const;

const SPRING = {
  stiffness: 110,
  damping: 24,
  mass: 0.8,
};

const focusAreas = [
  {
    icon: Code2,
    title: "Web Development",
    description: "Development",
  },
  {
    icon: Workflow,
    title: "Practical Learning",
    description: "Experience",
  },
  {
    icon: GraduationCap,
    title: "Professional Growth",
    description: "Learning",
  },
];

// ============================================================
// ANIMATED TEXT REVEAL
// ============================================================

function RevealText({
  text,
  delay = 0,
  highlight = false,
}: {
  text: string;
  delay?: number;
  highlight?: boolean;
}) {
  const reduce = useReducedMotion();

  return (
    <span className="block overflow-hidden pb-2">
      <motion.span
        initial={
          reduce
            ? false
            : {
                y: "110%",
                opacity: 0,
                rotate: 3,
              }
        }
        animate={{
          y: 0,
          opacity: 1,
          rotate: 0,
        }}
        transition={{
          duration: reduce ? 0 : 1,
          delay: reduce ? 0 : delay,
          ease: EASE,
        }}
        className={`block ${
          highlight
            ? "text-primary"
            : "text-foreground"
        }`}
      >
        {text}
      </motion.span>
    </span>
  );
}

// ============================================================
// MAGNETIC BUTTON
// ============================================================

function ExploreExperienceButton() {
  const reduce = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, SPRING);
  const springY = useSpring(y, SPRING);

  function handleMove(
    event: PointerEvent<HTMLDivElement>,
  ) {
    if (
      reduce ||
      event.pointerType !== "mouse"
    ) {
      return;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    x.set(
      (event.clientX -
        rect.left -
        rect.width / 2) *
        0.18,
    );

    y.set(
      (event.clientY -
        rect.top -
        rect.height / 2) *
        0.18,
    );
  }

  return (
    <div
      onPointerMove={handleMove}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      className="inline-flex"
    >
      <motion.a
        href="#internship-experience"
        style={{
          x: reduce ? 0 : springX,
          y: reduce ? 0 : springY,
        }}
        whileTap={
          reduce
            ? undefined
            : { scale: 0.96 }
        }
        className="
          group relative inline-flex
          items-center gap-4 overflow-hidden
          rounded-full bg-primary px-7 py-4
          text-sm font-bold text-background
          shadow-[0_0_35px_#C2F52725]
          transition-shadow duration-500
          hover:shadow-[0_0_55px_#C2F52750]
          focus-visible:outline-2
          focus-visible:outline-offset-4
          focus-visible:outline-primary
        "
      >
        <span
          aria-hidden="true"
          className="
            absolute inset-0 -translate-x-full
            bg-linear-to-r from-transparent
            via-white/40 to-transparent
            transition-transform duration-700
            motion-safe:group-hover:translate-x-full
          "
        />

        <BriefcaseBusiness size={19} />

        Explore My Experience

        <ArrowDown
          size={18}
          className="
            transition-transform
            group-hover:translate-y-1
          "
        />
      </motion.a>
    </div>
  );
}

// ============================================================
// FLOATING INTERFACE CARD
// ============================================================

function FloatingCard({
  icon: Icon,
  label,
  value,
  className,
  delay = 0,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  className: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      animate={
        reduce
          ? { y: 0 }
          : { y: [0, -12, 0] }
      }
      transition={{
        duration: reduce ? 0 : 5,
        delay: reduce ? 0 : delay,
        repeat: reduce ? 0 : Infinity,
        ease: "easeInOut",
      }}
      className={`
        pointer-events-none absolute z-30
        hidden items-center gap-3
        rounded-2xl border border-primary/20
        bg-background/90 p-3
        shadow-[0_20px_50px_#00000060]
        backdrop-blur-2xl sm:flex
        ${className}
      `}
    >
      <div
        className="
          flex size-11 shrink-0
          items-center justify-center
          rounded-xl border border-primary/20
          bg-primary/10 text-primary
        "
      >
        <Icon size={20} />
      </div>

      <div>
        <p
          className="
            font-mono text-[8px]
            uppercase tracking-widest
            text-muted
          "
        >
          {label}
        </p>

        <p
          className="
            mt-1 text-xs font-semibold
            text-foreground
          "
        >
          {value}
        </p>
      </div>
    </motion.div>
  );
}

// ============================================================
// HOLOGRAPHIC BRIEFCASE
// ============================================================

function HolographicBriefcase() {
  const reduce = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="
        relative mx-auto flex size-44
        items-center justify-center
        [perspective:1000px]
        sm:size-56
      "
    >
      {/* Ambient glow */}

      <div
        className="
          absolute inset-[15%]
          rounded-full bg-primary/15
          blur-[60px]
        "
      />

      {/* Outer rotating frame */}

      <motion.div
        animate={
          reduce
            ? { rotate: 0 }
            : { rotate: 360 }
        }
        transition={{
          duration: reduce ? 0 : 30,
          repeat: reduce ? 0 : Infinity,
          ease: "linear",
        }}
        className="
          absolute inset-0 rounded-[38%]
          border border-dashed border-primary/25
        "
      >
        <span
          className="
            absolute left-1/2 top-0
            size-2 rounded-full bg-primary
            shadow-[0_0_20px_#C2F527]
          "
        />
      </motion.div>

      {/* Inner rotating frame */}

      <motion.div
        animate={
          reduce
            ? { rotate: 0 }
            : { rotate: -360 }
        }
        transition={{
          duration: reduce ? 0 : 24,
          repeat: reduce ? 0 : Infinity,
          ease: "linear",
        }}
        className="
          absolute inset-[12%]
          rounded-[35%] border
          border-primary/20
        "
      />

      {/* Extruded 3D icon */}

      <motion.div
        animate={
          reduce
            ? {
                y: 0,
                rotateX: 0,
                rotateY: 0,
              }
            : {
                y: [0, -10, 0],
                rotateX: [8, -8, 8],
                rotateY: [-12, 12, -12],
              }
        }
        transition={{
          duration: reduce ? 0 : 7,
          repeat: reduce ? 0 : Infinity,
          ease: "easeInOut",
        }}
        className="
          relative flex size-28
          items-center justify-center
          [transform-style:preserve-3d]
          sm:size-36
        "
      >
        {Array.from({ length: 8 }).map(
          (_, index) => (
            <div
              key={index}
              style={{
                transform: `translateZ(${
                  index * -3
                }px)`,
              }}
              className="
                absolute inset-0 flex
                items-center justify-center
                rounded-[30px]
                border border-primary/20
                bg-[#17200c]
                text-primary/20
              "
            >
              <BriefcaseBusiness
                className="size-14 sm:size-20"
                strokeWidth={1.5}
              />
            </div>
          ),
        )}

        {/* Front face */}

        <div
          className="
            relative flex size-full
            items-center justify-center
            rounded-[30px] border
            border-primary/40
            bg-linear-to-br
            from-[#263416] to-[#10150b]
            text-primary
            shadow-[0_0_45px_#C2F52725]
            [transform:translateZ(5px)]
          "
        >
          <BriefcaseBusiness
            className="size-14 sm:size-20"
            strokeWidth={1.5}
          />
        </div>
      </motion.div>
    </div>
  );
}

// ============================================================
// HOLOGRAPHIC PLATFORM
// ============================================================

function HolographicPlatform() {
  const reduce = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="
        pointer-events-none absolute
        inset-x-[8%] bottom-[-12%]
        h-[42%] [perspective:1000px]
      "
    >
      <div
        className="
          absolute inset-0 rounded-full
          bg-primary/5 blur-[45px]
        "
      />

      <div
        className="
          absolute inset-0
          [transform:rotateX(70deg)]
        "
      >
        <motion.div
          animate={
            reduce
              ? { rotate: 0 }
              : { rotate: 360 }
          }
          transition={{
            duration: reduce ? 0 : 35,
            repeat: reduce ? 0 : Infinity,
            ease: "linear",
          }}
          className="
            absolute inset-0 rounded-full
            border border-dashed
            border-primary/30
          "
        >
          <span
            className="
              absolute left-1/2 top-0
              size-2 rounded-full bg-primary
              shadow-[0_0_15px_#C2F527]
            "
          />
        </motion.div>

        <div
          className="
            absolute inset-[12%]
            rounded-full border
            border-primary/20
          "
        />

        <motion.div
          animate={
            reduce
              ? { rotate: 0 }
              : { rotate: -360 }
          }
          transition={{
            duration: reduce ? 0 : 25,
            repeat: reduce ? 0 : Infinity,
            ease: "linear",
          }}
          className="
            absolute inset-[25%]
            rounded-full border
            border-dashed border-primary/25
          "
        />

        <div
          className="
            absolute inset-[38%]
            rounded-full border
            border-primary/20 bg-primary/5
          "
        />
      </div>
    </div>
  );
}

// ============================================================
// DEVELOPER TERMINAL
// ============================================================

function DeveloperTerminal() {
  const reduce = useReducedMotion();

  const lines = [
    {
      command: "learn",
      output: "Explore new concepts",
    },
    {
      command: "build",
      output: "Apply practical knowledge",
    },
    {
      command: "collaborate",
      output: "Grow through teamwork",
    },
    {
      command: "improve",
      output: "Keep moving forward",
    },
  ];

  return (
    <div
      className="
        overflow-hidden rounded-2xl
        border border-white/10
        bg-background/80
      "
    >
      {/* Terminal header */}

      <div
        className="
          flex items-center justify-between
          border-b border-white/10
          px-4 py-3
        "
      >
        <div className="flex items-center gap-2">
          <Terminal
            size={15}
            className="text-primary"
          />

          <span
            className="
              font-mono text-[10px]
              text-muted
            "
          >
            developer-journey
          </span>
        </div>

        <div className="flex gap-1.5">
          <span className="size-2 rounded-full bg-red-400" />
          <span className="size-2 rounded-full bg-yellow-400" />
          <span className="size-2 rounded-full bg-green-400" />
        </div>
      </div>

      {/* Terminal content */}

      <div className="space-y-3 p-4 sm:p-5">
        {lines.map((line, index) => (
          <motion.div
            key={line.command}
            initial={
              reduce
                ? false
                : {
                    opacity: 0,
                    x: -10,
                  }
            }
            animate={{
              opacity: 1,
              x: 0,
            }}
            transition={{
              duration: reduce ? 0 : 0.4,
              delay: reduce
                ? 0
                : 0.8 + index * 0.2,
            }}
            className="
              flex flex-wrap items-center
              gap-x-3 gap-y-1 font-mono
              text-[10px] sm:text-xs
            "
          >
            <span className="text-primary">
              $
            </span>

            <span className="text-foreground">
              {line.command}
            </span>

            <span className="text-muted">
              →
            </span>

            <span className="text-muted">
              {line.output}
            </span>
          </motion.div>
        ))}

        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-primary">
            $
          </span>

          <motion.span
            animate={
              reduce
                ? { opacity: 1 }
                : { opacity: [1, 0, 1] }
            }
            transition={{
              duration: reduce ? 0 : 1,
              repeat: reduce ? 0 : Infinity,
            }}
            className="h-3 w-1.5 bg-primary"
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PROFESSIONAL DEVELOPMENT WORKFLOW
// ============================================================

function GrowthWorkflow() {
  const reduce = useReducedMotion();

  const steps = [
    {
      icon: GraduationCap,
      label: "Learn",
    },
    {
      icon: Code2,
      label: "Develop",
    },
    {
      icon: GitBranch,
      label: "Collaborate",
    },
    {
      icon: Sparkles,
      label: "Grow",
    },
  ];

  return (
    <div
      className="
        relative grid grid-cols-4
        gap-2 sm:gap-4
      "
    >
      <div
        aria-hidden="true"
        className="
          absolute inset-x-[12%]
          top-6 h-px bg-primary/15
        "
      />

      {steps.map(({ icon: Icon, label }, index) => (
        <motion.div
          key={label}
          initial={
            reduce
              ? false
              : {
                  opacity: 0,
                  y: 10,
                }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: reduce ? 0 : 0.5,
            delay: reduce
              ? 0
              : 1 + index * 0.12,
          }}
          className="
            relative flex flex-col
            items-center gap-3
          "
        >
          <motion.div
            whileHover={
              reduce
                ? undefined
                : {
                    y: -5,
                    rotateY: 15,
                  }
            }
            className="
              flex size-12 items-center
              justify-center rounded-2xl
              border border-primary/20
              bg-[#151d0e] text-primary
            "
          >
            <Icon size={21} />
          </motion.div>

          <span
            className="
              text-center font-mono
              text-[8px] uppercase
              tracking-wider text-muted
              sm:text-[10px]
            "
          >
            {label}
          </span>
        </motion.div>
      ))}
    </div>
  );
}

// ============================================================
// INTERACTIVE 3D PROFESSIONAL WORKSPACE
// ============================================================

function ProfessionalWorkspace() {
  const reduce = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const smoothX = useSpring(mouseX, SPRING);
  const smoothY = useSpring(mouseY, SPRING);

  const rotateX = useTransform(
    smoothY,
    [-0.5, 0.5],
    [10, -10],
  );

  const rotateY = useTransform(
    smoothX,
    [-0.5, 0.5],
    [-12, 12],
  );

  const spotlight = useTransform(
    [glowX, glowY],
    ([x, y]) =>
      `radial-gradient(
        400px circle at ${x}% ${y}%,
        rgba(194,245,39,0.12),
        transparent 75%
      )`,
  );

  function handleMove(
    event: PointerEvent<HTMLDivElement>,
  ) {
    if (
      reduce ||
      event.pointerType !== "mouse"
    ) {
      return;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    const x = Math.max(
      0,
      Math.min(
        1,
        (event.clientX - rect.left) /
          rect.width,
      ),
    );

    const y = Math.max(
      0,
      Math.min(
        1,
        (event.clientY - rect.top) /
          rect.height,
      ),
    );

    mouseX.set(x - 0.5);
    mouseY.set(y - 0.5);

    glowX.set(x * 100);
    glowY.set(y * 100);
  }

  function resetPointer() {
    mouseX.set(0);
    mouseY.set(0);

    glowX.set(50);
    glowY.set(50);
  }

  return (
    <motion.div
      initial={
        reduce
          ? false
          : {
              opacity: 0,
              y: 35,
              scale: 0.94,
            }
      }
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      transition={{
        duration: reduce ? 0 : 1.2,
        delay: reduce ? 0 : 0.3,
        ease: EASE,
      }}
      className="
        relative mx-auto w-full
        max-w-[620px] min-w-0
      "
    >
      {/* Workspace header */}

      <div
        className="
          flex items-center justify-between
          gap-3 border-b border-white/10
          pb-4
        "
      >
        <div className="flex items-center gap-2">
          <Monitor
            size={17}
            className="text-primary"
          />

          <span
            className="
              font-mono text-[9px]
              uppercase tracking-[0.16em]
              text-muted
            "
          >
            Professional Workspace
          </span>
        </div>

        <span
          className="
            flex shrink-0 items-center
            gap-2 rounded-full border
            border-primary/15 bg-primary/5
            px-3 py-1.5 font-mono
            text-[8px] text-primary
          "
        >
          <Activity size={11} />

          GROWTH MODE
        </span>
      </div>

      {/* 3D environment */}

      <div
        onPointerMove={handleMove}
        onPointerLeave={resetPointer}
        className="
          relative my-6
          [perspective:1600px]
        "
      >
        {/* Technical background */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -inset-8
            bg-[linear-gradient(#ffffff06_1px,transparent_1px),linear-gradient(90deg,#ffffff06_1px,transparent_1px)]
            bg-size-[30px_30px]
            mask-[radial-gradient(ellipse_at_center,black,transparent_80%)]
          "
        />

        <HolographicPlatform />

        {/* Main workspace panel */}

        <motion.div
          style={{
            rotateX: reduce ? 0 : rotateX,
            rotateY: reduce ? 0 : rotateY,
          }}
          className="
            relative
            [transform-style:preserve-3d]
          "
        >
          {/* Rear holographic layer */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute
              -right-3 top-3 hidden
              size-full rounded-[32px]
              border border-primary/10
              bg-primary/[0.025]
              [transform:translateZ(-35px)_rotateZ(3deg)]
              sm:block
            "
          />

          <div
            className="
              relative isolate overflow-hidden
              rounded-[30px]
              border border-white/15
              bg-surface/90 p-5
              shadow-[0_35px_100px_#00000060]
              backdrop-blur-2xl sm:p-7
            "
          >
            {/* Cursor spotlight */}

            <motion.div
              aria-hidden="true"
              style={{
                background: spotlight,
              }}
              className="
                pointer-events-none
                absolute inset-0 -z-10
              "
            />

            {/* Illuminated top border */}

            <span
              aria-hidden="true"
              className="
                absolute inset-x-[15%]
                top-0 h-px
                bg-linear-to-r
                from-transparent
                via-primary/60
                to-transparent
              "
            />

            {/* Panel heading */}

            <div
              className="
                flex items-center
                justify-between gap-3
              "
            >
              <div className="flex items-center gap-3">
                <div
                  className="
                    flex size-10 items-center
                    justify-center rounded-xl
                    border border-primary/20
                    bg-primary/10 text-primary
                  "
                >
                  <Cpu size={19} />
                </div>

                <div>
                  <p
                    className="
                      font-mono text-[8px]
                      uppercase tracking-widest
                      text-muted
                    "
                  >
                    Career Interface
                  </p>

                  <p
                    className="
                      mt-1 text-xs font-semibold
                      text-foreground
                    "
                  >
                    Developer Experience
                  </p>
                </div>
              </div>

              <span
                className="
                  font-mono text-[9px]
                  text-primary
                "
              >
                EXP / 01
              </span>
            </div>

            {/* 3D holographic centerpiece */}

            <div className="relative py-5">
              <HolographicBriefcase />

              <div className="mt-4 text-center">
                <h3
                  className="
                    font-display text-2xl
                    font-bold tracking-tight
                    text-foreground
                    sm:text-3xl
                  "
                >
                  Experience
                  <span className="text-primary">
                    .
                  </span>
                </h3>

                <p
                  className="
                    mt-2 font-mono text-[9px]
                    uppercase tracking-[0.2em]
                    text-muted
                  "
                >
                  Knowledge Into Practice
                </p>
              </div>
            </div>

            {/* Developer terminal */}

            <div className="mt-5">
              <DeveloperTerminal />
            </div>

            {/* Development workflow */}

            <div
              className="
                mt-6 border-t
                border-white/10 pt-6
              "
            >
              <GrowthWorkflow />
            </div>
          </div>

          {/* Floating professional cards */}

          <FloatingCard
            icon={Code2}
            label="Focus"
            value="Web Development"
            className="-left-9 top-[22%]"
          />

          <FloatingCard
            icon={Workflow}
            label="Approach"
            value="Hands-on Learning"
            className="-right-9 top-[42%]"
            delay={1.2}
          />

          <FloatingCard
            icon={GraduationCap}
            label="Career Stage"
            value="Fresher"
            className="-bottom-7 left-[12%]"
            delay={2.4}
          />
        </motion.div>
      </div>

      {/* Workspace footer */}

      <div
        className="
          mt-10 flex items-center
          justify-between gap-3
          border-t border-white/10 pt-5
        "
      >
        <div className="flex items-center gap-2">
          <span
            className="
              size-1.5 rounded-full bg-primary
              shadow-[0_0_10px_#C2F527]
            "
          />

          <span
            className="
              font-mono text-[9px]
              uppercase tracking-widest
              text-muted
            "
          >
            Continuous Learning
          </span>
        </div>

        <span
          className="
            font-mono text-[9px]
            tracking-widest text-primary
          "
        >
          JOURNEY / ACTIVE
        </span>
      </div>
    </motion.div>
  );
}

// ============================================================
// PROFESSIONAL FOCUS AREAS
// ============================================================

function ProfessionalFocus() {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={
        reduce
          ? false
          : {
              opacity: 0,
              y: 15,
            }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: reduce ? 0 : 0.7,
        delay: reduce ? 0 : 0.8,
        ease: EASE,
      }}
      className="mt-8 flex flex-wrap gap-3"
    >
      {focusAreas.map(
        ({ icon: Icon, title }) => (
          <span
            key={title}
            className="
              inline-flex items-center gap-2
              rounded-full border
              border-white/10 bg-surface/60
              px-3.5 py-2.5 text-xs
              text-muted backdrop-blur-xl
              transition-colors
              hover:border-primary/30
              hover:text-primary
            "
          >
            <Icon
              size={15}
              className="text-primary"
            />

            {title}
          </span>
        ),
      )}
    </motion.div>
  );
}

// ============================================================
// MAIN INTERNSHIP HERO
// ============================================================

export default function InternshipHero() {
  const reduce = useReducedMotion();

  return (
    <section
      id="internship-hero"
      className="
        relative isolate flex w-full
        min-h-[calc(100svh-96px)]
        items-center overflow-hidden
        py-12 sm:py-16 lg:py-20
      "
    >
      {/* Ambient lighting */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          -left-40 top-1/4 -z-10
          size-[500px] rounded-full
          bg-primary/[0.035] blur-[160px]
        "
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          right-0 top-1/3 -z-10
          size-[550px] rounded-full
          bg-primary/[0.04] blur-[180px]
        "
      />

      {/* Technical background grid */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          inset-0 -z-10
          bg-[linear-gradient(#ffffff03_1px,transparent_1px),linear-gradient(90deg,#ffffff03_1px,transparent_1px)]
          bg-size-[80px_80px]
          mask-[radial-gradient(ellipse_at_center,black,transparent_80%)]
        "
      />

      <div
        className="
          mx-auto w-full max-w-[1450px]
          px-6 sm:px-10 lg:px-16 xl:px-24
        "
      >
        <div
          className="
            grid items-center gap-16
            lg:grid-cols-[1fr_1fr]
            lg:gap-12 xl:gap-20
          "
        >
          {/* LEFT — HERO CONTENT */}

          <div className="relative min-w-0">
            {/* Section badge */}

            <motion.div
              initial={
                reduce
                  ? false
                  : {
                      opacity: 0,
                      y: 15,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: reduce ? 0 : 0.7,
                ease: EASE,
              }}
              className="
                mb-8 inline-flex items-center
                gap-3 rounded-full border
                border-primary/20 bg-primary/5
                px-4 py-2 backdrop-blur-xl
              "
            >
              <BriefcaseBusiness
                size={16}
                className="text-primary"
              />

              <span
                className="
                  font-mono text-[10px]
                  uppercase tracking-[0.2em]
                  text-primary
                "
              >
                Professional Experience
              </span>
            </motion.div>

            {/* Main heading */}

            <h1
              className="
                font-display
                text-[clamp(3rem,6vw,6.5rem)]
                font-bold leading-[0.98]
                tracking-[-0.065em]
              "
            >
              <RevealText
                text="Learning"
                delay={0.1}
              />

              <RevealText
                text="through"
                delay={0.2}
              />

              <RevealText
                text="real-world"
                delay={0.3}
                highlight
              />

              <RevealText
                text="experience."
                delay={0.4}
                highlight
              />
            </h1>

            {/* Technical subtitle */}

            <motion.div
              initial={
                reduce
                  ? false
                  : {
                      opacity: 0,
                      x: -20,
                    }
              }
              animate={{
                opacity: 1,
                x: 0,
              }}
              transition={{
                duration: reduce ? 0 : 0.7,
                delay: reduce ? 0 : 0.5,
                ease: EASE,
              }}
              className="
                mt-6 flex items-center gap-3
              "
            >
              <span className="h-px w-8 bg-primary" />

              <span
                className="
                  font-mono text-[10px]
                  uppercase tracking-[0.18em]
                  text-primary sm:text-xs
                "
              >
                Learn. Contribute. Evolve.
              </span>
            </motion.div>

            {/* Description */}

            <motion.p
              initial={
                reduce
                  ? false
                  : {
                      opacity: 0,
                      y: 20,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: reduce ? 0 : 0.8,
                delay: reduce ? 0 : 0.6,
                ease: EASE,
              }}
              className="
                mt-6 max-w-[520px]
                text-sm leading-[1.9]
                text-muted sm:text-base
              "
            >
              My professional journey is driven by a passion for technology, continuous learning, and solving real-world challenges. Through my Web Development internship at InAmigos Foundation and Data Analytics internship at InternshipStudio, I have gained practical experience, strengthened my technical and analytical skills, and developed a broader understanding of modern software development and data-driven solutions.
            </motion.p>

            {/* Professional focus */}

            <ProfessionalFocus />

            {/* CTA */}

            <motion.div
              initial={
                reduce
                  ? false
                  : {
                      opacity: 0,
                      y: 20,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: reduce ? 0 : 0.7,
                delay: reduce ? 0 : 0.9,
                ease: EASE,
              }}
              className="mt-10"
            >
              <ExploreExperienceButton />
            </motion.div>

            {/* Professional signature */}

            <motion.div
              initial={
                reduce
                  ? false
                  : { opacity: 0 }
              }
              animate={{
                opacity: 1,
              }}
              transition={{
                duration: reduce ? 0 : 0.8,
                delay: reduce ? 0 : 1.1,
              }}
              className="
                mt-10 flex items-center
                gap-3 text-muted
              "
            >
              <Command
                size={16}
                className="shrink-0 text-primary"
              />

              <span
                className="
                  font-mono text-[9px]
                  uppercase tracking-[0.16em]
                "
              >
                Every experience is an
                opportunity to grow.
              </span>
            </motion.div>
          </div>

          {/* RIGHT — 3D PROFESSIONAL WORKSPACE */}

          <ProfessionalWorkspace />
        </div>

        {/* Bottom technical signature */}

        <motion.div
          initial={
            reduce
              ? false
              : { opacity: 0 }
          }
          animate={{
            opacity: 1,
          }}
          transition={{
            duration: reduce ? 0 : 0.8,
            delay: reduce ? 0 : 1.2,
          }}
          className="
            mt-16 flex items-center
            justify-between gap-4
            border-t border-white/[0.08]
            pt-6 lg:mt-20
          "
        >
          <div className="flex items-center gap-3">
            <span className="size-1.5 shrink-0 rounded-full bg-primary" />

            <span
              className="
                font-mono text-[9px]
                uppercase tracking-[0.2em]
                text-muted
              "
            >
              Building Skills.
              Creating Opportunities.
            </span>
          </div>

          <a
            href="#internship-experience"
            className="
              group hidden items-center
              gap-2 text-primary sm:flex
            "
          >
            <span
              className="
                font-mono text-[9px]
                uppercase tracking-widest
              "
            >
              Discover My Journey
            </span>

            <ArrowUpRight
              size={15}
              className="
                transition-transform
                group-hover:-translate-y-0.5
                group-hover:translate-x-0.5
              "
            />
          </a>
        </motion.div>
      </div>
    </section>
  );
}