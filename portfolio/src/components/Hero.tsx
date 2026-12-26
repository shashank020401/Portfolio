import { useRef, type PointerEvent } from "react";
import { Link } from "react-router-dom";
import { getResumeUrl } from "../services/resumeService";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  type Variants,
} from "framer-motion";

import {
  ArrowUpRight,
  ArrowDown,
  Download,
  Code2,
  Cpu,
  Globe2,
  Terminal,
  Layers3,
  Sparkles,
  Crosshair,
  Activity,
} from "lucide-react";

// ============================================================
// CONSTANTS
// ============================================================

const PRIMARY = "#C2F527";

const SPRING = {
  stiffness: 120,
  damping: 22,
  mass: 0.8,
};

const EASE = [0.22, 1, 0.36, 1] as const;

// ============================================================
// MAGNETIC BUTTON
// ============================================================

function MagneticButton({
  children,
  primary = false,
}: {
  children: React.ReactNode;
  primary?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, SPRING);
  const springY = useSpring(y, SPRING);

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!ref.current || reduce || event.pointerType !== "mouse") return;

    const rect = ref.current.getBoundingClientRect();

    x.set((event.clientX - rect.left - rect.width / 2) * 0.18);
    y.set((event.clientY - rect.top - rect.height / 2) * 0.18);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      style={{
        x: springX,
        y: springY,
      }}
      whileTap={{ scale: reduce ? 1 : 0.96 }}
      className={`
        group relative inline-flex rounded-full
        ${
          primary
            ? "shadow-[0_0_35px_#C2F52720]"
            : ""
        }
      `}
    >
      {children}
    </motion.div>
  );
}

// ============================================================
// FLOATING 3D CARD
// ============================================================

interface FloatingCardProps {
  icon: React.ElementType;
  label: string;
  value: string;
  className?: string;
  delay?: number;
}

function FloatingCard({
  icon: Icon,
  label,
  value,
  className = "",
  delay = 0,
}: FloatingCardProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={{
        opacity: 0,
        scale: reduce ? 1 : 0.8,
      }}
      animate={{
        opacity: 1,
        scale: 1,
      }}
      transition={{
        duration: reduce ? 0 : 0.8,
        delay: reduce ? 0 : delay,
        ease: EASE,
      }}
      className={`absolute ${className}`}
    >
      <motion.div
        animate={
          reduce
            ? {}
            : {
                y: [0, -9, 0],
              }
        }
        transition={{
          duration: 5,
          delay,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        whileHover={
          reduce
            ? undefined
            : {
                scale: 1.07,
                rotateY: -8,
                rotateX: 5,
              }
        }
        className="
          relative flex items-center gap-3
          overflow-hidden rounded-2xl
          border border-white/10
          bg-[#14151C]/80 p-3.5
          shadow-[0_20px_50px_rgba(0,0,0,0.4)]
          backdrop-blur-2xl
          transition-colors duration-300
          hover:border-primary/50
        "
      >
        {/* Glass reflection */}

        <div
          className="
            pointer-events-none absolute inset-x-4 top-0
            h-px bg-linear-to-r
            from-transparent via-white/30 to-transparent
          "
        />

        <div
          className="
            flex size-11 shrink-0 items-center
            justify-center rounded-xl
            border border-primary/20
            bg-primary/10 text-primary
          "
        >
          <Icon size={21} strokeWidth={1.8} />
        </div>

        <div>
          <p
            className="
              text-[9px] font-bold uppercase
              tracking-[0.2em] text-muted
            "
          >
            {label}
          </p>

          <p
            className="
              mt-1 whitespace-nowrap
              text-sm font-bold text-foreground
            "
          >
            {value}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// ORBITAL INTERFACE
// ============================================================

function OrbitalInterface() {
  const reduce = useReducedMotion();

  return (
    <div
      className="
        pointer-events-none absolute inset-0
        flex items-center justify-center
      "
      aria-hidden="true"
    >
      {/* Outer orbit */}

      <motion.div
        animate={reduce ? {} : { rotate: 360 }}
        transition={{
          duration: 50,
          repeat: Infinity,
          ease: "linear",
        }}
        className="
          absolute size-[85%] rounded-full
          border border-dashed border-primary/15
        "
      >
        <span
          className="
            absolute left-1/2 top-0 size-2
            -translate-x-1/2 rounded-full
            bg-primary shadow-[0_0_15px_#C2F527]
          "
        />

        <span
          className="
            absolute bottom-0 left-1/2 size-1.5
            rounded-full bg-primary/60
          "
        />
      </motion.div>

      {/* Inner orbit */}

      <motion.div
        animate={reduce ? {} : { rotate: -360 }}
        transition={{
          duration: 35,
          repeat: Infinity,
          ease: "linear",
        }}
        className="
          absolute size-[70%] rounded-full
          border border-white/5
        "
      >
        <span
          className="
            absolute right-0 top-1/2 size-2
            rounded-full bg-primary
            shadow-[0_0_20px_#C2F527]
          "
        />
      </motion.div>

      {/* Outer technical frame */}

      <div
        className="
          absolute inset-[7%]
          rounded-[3rem] border border-white/[0.04]
        "
      />

      {/* Center crosshair */}

      <Crosshair
        size={28}
        strokeWidth={0.7}
        className="absolute text-primary/25"
      />

      {/* Corner markers */}

      <span className="absolute left-5 top-5 size-6 border-l border-t border-primary/40" />

      <span className="absolute right-5 top-5 size-6 border-r border-t border-primary/40" />

      <span className="absolute bottom-5 left-5 size-6 border-b border-l border-primary/40" />

      <span className="absolute bottom-5 right-5 size-6 border-b border-r border-primary/40" />
    </div>
  );
}

// ============================================================
// ANIMATED HEADING
// ============================================================

function RevealWord({
  word,
  highlight = false,
  delay = 0,
}: {
  word: string;
  highlight?: boolean;
  delay?: number;
}) {
  const reduce = useReducedMotion();

  return (
    <span
      aria-label={word}
      className={`
        relative block
        ${
          highlight
            ? "text-primary"
            : "text-foreground"
        }
      `}
    >
      {word.split("").map((letter, index) => (
        <motion.span
          key={`${letter}-${index}`}
          aria-hidden="true"
          initial={{
            opacity: 0,
            y: reduce ? 0 : 90,
            rotateX: reduce ? 0 : -70,
          }}
          animate={{
            opacity: 1,
            y: 0,
            rotateX: 0,
          }}
          transition={{
            duration: reduce ? 0 : 0.9,
            delay: reduce ? 0 : delay + index * 0.045,
            ease: EASE,
          }}
          whileHover={
            reduce
              ? undefined
              : {
                  y: -7,
                  color: PRIMARY,
                  transition: {
                    duration: 0.2,
                  },
                }
          }
          className="inline-block origin-bottom"
        >
          {letter}
        </motion.span>
      ))}
    </span>
  );
}

// ============================================================
// MAIN HERO
// ============================================================

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);

  const reduce = useReducedMotion();

  // Cursor position

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const spotlightX = useMotionValue(50);
  const spotlightY = useMotionValue(50);

  // Smooth cursor movement

  const smoothX = useSpring(mouseX, SPRING);
  const smoothY = useSpring(mouseY, SPRING);

  // 3D typography perspective

  const rotateY = useTransform(
    smoothX,
    [-1, 1],
    [-4, 4]
  );

  const rotateX = useTransform(
    smoothY,
    [-1, 1],
    [4, -4]
  );

  // Floating visual perspective

  const visualX = useTransform(
    smoothX,
    [-1, 1],
    [-18, 18]
  );

  const visualY = useTransform(
    smoothY,
    [-1, 1],
    [-12, 12]
  );

  // Cursor spotlight

  const spotlight = useTransform(
    [spotlightX, spotlightY],
    ([x, y]) =>
      `radial-gradient(
        550px circle at ${x}% ${y}%,
        rgba(194,245,39,0.065),
        transparent 75%
      )`
  );

  const handlePointerMove = (
    event: PointerEvent<HTMLElement>
  ) => {
    if (
      !sectionRef.current ||
      reduce ||
      event.pointerType !== "mouse"
    ) {
      return;
    }

    const rect = sectionRef.current.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    mouseX.set(x * 2 - 1);
    mouseY.set(y * 2 - 1);

    spotlightX.set(x * 100);
    spotlightY.set(y * 100);
  };

  const resetPointer = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Entrance animations

  const container: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduce ? 0 : 0.12,
        delayChildren: reduce ? 0 : 0.2,
      },
    },
  };

  const item: Variants = {
    hidden: {
      opacity: 0,
      y: reduce ? 0 : 25,
      filter: reduce ? "blur(0px)" : "blur(8px)",
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: reduce ? 0 : 0.8,
        ease: EASE,
      },
    },
  };

  return (
    <section
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      className="
        relative isolate flex
        min-h-[calc(100svh-96px)]
        w-full items-center overflow-hidden
      "
    >
      {/* ======================================================
          CURSOR SPOTLIGHT
      ====================================================== */}

      <motion.div
        aria-hidden="true"
        style={{ background: spotlight }}
        className="
          pointer-events-none absolute inset-0
          -z-10
        "
      />

      {/* ======================================================
          TECHNICAL GRID
      ====================================================== */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0
          -z-10
          bg-[linear-gradient(#ffffff05_1px,transparent_1px),linear-gradient(90deg,#ffffff05_1px,transparent_1px)]
          bg-size-[64px_64px]
          mask-[radial-gradient(ellipse_at_center,black,transparent_80%)]
        "
      />

      {/* ======================================================
          MAIN CONTENT
      ====================================================== */}

      <div
        className="
          relative mx-auto grid w-full
          max-w-[1600px] items-center
          gap-12 px-6 py-16
          sm:px-10
          lg:grid-cols-[1.15fr_0.85fr]
          lg:gap-0 lg:px-16 lg:py-20
          xl:px-24
        "
      >
        {/* ====================================================
            LEFT CONTENT
        ==================================================== */}

        <motion.div
          variants={container}
          initial="hidden"
          animate="visible"
          style={{
            rotateX,
            rotateY,
            transformPerspective: 1200,
          }}
          className="relative z-20 min-w-0"
        >
          {/* Availability badge */}

          <motion.div
            variants={item}
            className="
              mb-8 inline-flex items-center gap-3
              rounded-full border border-primary/20
              bg-primary/[0.06] px-4 py-2.5
              backdrop-blur-xl
            "
          >
            <span className="relative flex size-2">
              <span
                className="
                  absolute inline-flex size-full
                  animate-ping rounded-full
                  bg-primary opacity-60
                  motion-reduce:animate-none
                "
              />

              <span
                className="
                  relative size-2 rounded-full
                  bg-primary shadow-[0_0_10px_#C2F527]
                "
              />
            </span>

            <span
              className="
                text-[10px] font-bold uppercase
                tracking-[0.18em] text-primary
              "
            >
              Available for opportunities
            </span>
          </motion.div>

          {/* Introduction */}

          <motion.div
            variants={item}
            className="mb-5 flex items-center gap-3"
          >
            <span
              className="
                h-px w-10 bg-linear-to-r
                from-primary to-transparent
              "
            />

            <Terminal
              size={15}
              className="text-primary"
            />

            <span
              className="
                font-mono text-xs uppercase
                tracking-[0.25em] text-muted
              "
            >
              Hi, I'm
            </span>
          </motion.div>

          {/* Cinematic name reveal */}

          <h1
            className="
              text-[clamp(2.8rem,8.5vw,8.5rem)]
              font-black uppercase leading-[0.86]
              tracking-[-0.065em]
              [perspective:1000px]
              sm:text-[clamp(4rem,9vw,8.5rem)]
              lg:text-[clamp(3.8rem,6.8vw,8.5rem)]
            "
          >
            <RevealWord
              word="Punna"
              delay={0.25}
            />

            <span
              className="
                mt-2 block
                drop-shadow-[0_0_40px_#C2F52720]
              "
            >
              <RevealWord
                word="Shashank."
                highlight
                delay={0.45}
              />
            </span>
          </h1>

          {/* Professional title */}

          <motion.div
            variants={item}
            className="
              mt-8 flex flex-wrap items-center
              gap-x-3 gap-y-2
              text-xl font-bold tracking-tight
              sm:text-2xl xl:text-3xl
            "
          >
            <span className="text-foreground">
              Full Stack Developer
            </span>

            <span className="text-primary">&</span>

            <span className="text-muted">
              AI Enthusiast
            </span>
          </motion.div>

          {/* Description */}

          <motion.p
            variants={item}
            className="
              mt-5 max-w-[540px]
              text-base leading-[1.85]
              text-muted sm:text-lg
            "
          >
            Transforming ideas into{" "}
            <span className="font-semibold text-foreground">
              intelligent digital experiences. 
            </span>
            I build responsive, user-centric web applications using the MERN stack and integrate AI-powered solutions to solve real-world problems through creativity, innovation, and technology.
          </motion.p>

          {/* Action buttons */}

          <motion.div
            variants={item}
            className="
              mt-9 flex flex-wrap
              items-center gap-4
            "
          >
            <MagneticButton primary>
              <Link
                to="/projects"
                className="
                  group relative inline-flex
                  items-center gap-4 overflow-hidden
                  rounded-full bg-primary
                  px-7 py-4
                  text-sm font-black text-background
                  transition-shadow duration-300
                  hover:shadow-[0_0_40px_#C2F52750]
                  focus-visible:outline-2
                  focus-visible:outline-offset-4
                  focus-visible:outline-primary
                "
              >
                <span
                  className="
                    pointer-events-none absolute inset-0
                    -translate-x-full skew-x-12
                    bg-linear-to-r from-transparent
                    via-white/40 to-transparent
                    transition-transform duration-700
                    group-hover:translate-x-full
                  "
                />

                <span className="relative">
                  Explore My Work
                </span>

                <span
                  className="
                    relative flex size-7 items-center
                    justify-center rounded-full
                    bg-black/10
                  "
                >
                  <ArrowUpRight
                    size={17}
                    strokeWidth={2.5}
                  />
                </span>
              </Link>
            </MagneticButton>

            <MagneticButton>
              <a
                href={getResumeUrl()}
                download
                className="
                  group inline-flex items-center gap-3
                  rounded-full border border-white/15
                  bg-white/[0.04] px-7 py-4
                  text-sm font-bold text-foreground
                  backdrop-blur-xl transition-all
                  hover:border-primary/50
                  hover:bg-primary/5
                  hover:text-primary
                  focus-visible:outline-2
                  focus-visible:outline-offset-4
                  focus-visible:outline-primary
                "
              >
                <Download size={18} />
                Download CV
              </a>
            </MagneticButton>
          </motion.div>

          {/* Developer specialties */}

          <motion.div
            variants={item}
            className="
              mt-12 flex flex-wrap items-center
              gap-x-6 gap-y-4
              border-t border-white/10 pt-6
            "
          >
            {[
              {
                icon: Code2,
                text: "Full Stack",
              },
              {
                icon: Sparkles,
                text: "Generative AI",
              },
              {
                icon: Layers3,
                text: "Creative Development",
              },
            ].map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="flex items-center gap-2"
              >
                <Icon
                  size={16}
                  strokeWidth={1.8}
                  className="text-primary"
                />

                <span className="text-xs font-medium text-muted">
                  {text}
                </span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* ====================================================
            RIGHT INTERACTIVE 3D INTERFACE
        ==================================================== */}

        <motion.div
          style={{
            x: visualX,
            y: visualY,
            transformPerspective: 1000,
          }}
          className="
            relative hidden
            aspect-square w-full
            items-center justify-center
            lg:flex
          "
        >
          {/* Uses existing BackgroundScene neural orb */}

          <OrbitalInterface />

          {/* Ambient glow */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute
              inset-[15%] rounded-full
              bg-primary/[0.035] blur-[90px]
            "
          />

          {/* Technical label */}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reduce ? 0 : 1 }}
            className="
              absolute left-10 top-10
              flex items-center gap-2
            "
          >
            <Activity
              size={13}
              className="text-primary"
            />

            <span
              className="
                font-mono text-[10px]
                uppercase tracking-[0.2em]
                text-muted
              "
            >
              Neural Interface / 01
            </span>
          </motion.div>

          {/* Floating development card */}

          <FloatingCard
            icon={Code2}
            label="Development"
            value="Full Stack"
            className="left-0 top-[24%] z-20"
            delay={0.8}
          />

          {/* Floating AI card */}

          <FloatingCard
            icon={Cpu}
            label="Intelligence"
            value="AI Powered"
            className="right-0 top-[42%] z-20"
            delay={1.1}
          />

          {/* Floating technology card */}

          <FloatingCard
            icon={Globe2}
            label="Experience"
            value="Modern Web"
            className="bottom-[17%] left-[12%] z-20"
            delay={1.4}
          />

          {/* Interface status */}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reduce ? 0 : 1.5 }}
            className="
              absolute bottom-8 right-8
              flex items-center gap-2
              rounded-full border border-white/10
              bg-background/60 px-3 py-2
              backdrop-blur-xl
            "
          >
            <span
              className="
                size-1.5 rounded-full bg-primary
                shadow-[0_0_8px_#C2F527]
              "
            />

            <span
              className="
                font-mono text-[9px] uppercase
                tracking-widest text-muted
              "
            >
              System Online
            </span>
          </motion.div>
        </motion.div>
      </div>

      {/* ======================================================
          VERTICAL SIDE LABEL
      ====================================================== */}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduce ? 0 : 1.6 }}
        className="
          absolute right-5 top-1/2 hidden
          -translate-y-1/2 flex-col
          items-center gap-4 2xl:flex
        "
      >
        <span
          className="
            font-mono text-[9px] uppercase
            tracking-[0.4em] text-muted
            [writing-mode:vertical-rl]
          "
        >
          Imagine. Engineer. Innovate.
        </span>

        <span
          className="
            h-20 w-px bg-linear-to-b
            from-primary to-transparent
          "
        />
      </motion.div>

      {/* ======================================================
          SCROLL INDICATOR
      ====================================================== */}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduce ? 0 : 1.8 }}
        className="
          absolute bottom-5 left-1/2 hidden
          -translate-x-1/2 flex-col
          items-center gap-2 lg:flex
        "
      >
        <span
          className="
            font-mono text-[9px] uppercase
            tracking-[0.3em] text-muted
          "
        >
          Scroll to explore
        </span>

        <motion.div
          animate={
            reduce
              ? {}
              : {
                  y: [0, 6, 0],
                }
          }
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="
            flex size-9 items-center
            justify-center rounded-full
            border border-primary/20
            bg-primary/5 text-primary
          "
        >
          <ArrowDown size={16} />
        </motion.div>
      </motion.div>
    </section>
  );
}