import { useRef, type PointerEvent, type ReactNode } from "react";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";

import {
  UserRound,
  Code2,
  BrainCircuit,
  MapPin,
  Globe2,
  Sparkles,
  Terminal,
  Compass,
  Layers3,
  Fingerprint,
  ArrowUpRight,
  BookOpen,
  type LucideIcon,
} from "lucide-react";

// ============================================================
// CONSTANTS
// ============================================================

const EASE = [0.22, 1, 0.36, 1] as const;

const SPRING = {
  stiffness: 120,
  damping: 22,
  mass: 0.8,
};

// ============================================================
// INTERACTIVE BENTO CARD
// ============================================================

interface BentoCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

function BentoCard({ children, className = "", delay = 0 }: BentoCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const smoothX = useSpring(mouseX, SPRING);
  const smoothY = useSpring(mouseY, SPRING);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [6, -6]);

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-6, 6]);

  const spotlight = useTransform(
    [glowX, glowY],
    ([x, y]) =>
      `radial-gradient(
        400px circle at ${x}% ${y}%,
        rgba(194,245,39,0.1),
        transparent 75%
      )`,
  );

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (!ref.current || reduce || event.pointerType !== "mouse") {
      return;
    }

    const rect = ref.current.getBoundingClientRect();

    const x = Math.max(
      0,
      Math.min(1, (event.clientX - rect.left) / rect.width),
    );

    const y = Math.max(
      0,
      Math.min(1, (event.clientY - rect.top) / rect.height),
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
              scale: 0.97,
            }
      }
      whileInView={{
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      viewport={{
        once: true,
        amount: 0.1,
      }}
      transition={{
        duration: reduce ? 0 : 0.8,
        delay: reduce ? 0 : delay,
        ease: EASE,
      }}
      className={`min-w-0 [perspective:1400px] ${className}`}
    >
      <motion.div
        ref={ref}
        onPointerMove={handleMove}
        onPointerLeave={resetPointer}
        style={{
          rotateX,
          rotateY,
        }}
        className="
          group relative isolate flex h-full
          flex-col overflow-hidden rounded-[28px]
          border border-white/[0.08]
          bg-surface/75 p-6
          backdrop-blur-2xl
          transition-colors duration-500
          hover:border-primary/30
          sm:p-8
        "
      >
        {/* Cursor-responsive spotlight */}

        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="
            pointer-events-none absolute
            inset-0 -z-10
            opacity-0 transition-opacity
            duration-500 group-hover:opacity-100
          "
        />

        {/* Technical grid */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            inset-0 -z-10
            bg-[linear-gradient(#ffffff04_1px,transparent_1px),linear-gradient(90deg,#ffffff04_1px,transparent_1px)]
            bg-size-[35px_35px]
            mask-[radial-gradient(ellipse_at_center,black,transparent_85%)]
          "
        />

        {/* Illuminated top edge */}

        <span
          aria-hidden="true"
          className="
            pointer-events-none absolute
            inset-x-[15%] top-0 h-px
            bg-linear-to-r from-transparent
            via-white/15 to-transparent
            group-hover:via-primary/50
          "
        />

        {children}
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// CARD LABEL
// ============================================================

function CardLabel({
  icon: Icon,
  label,
  number,
}: {
  icon: LucideIcon;
  label: string;
  number: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div
          className="
            flex size-10 shrink-0 items-center
            justify-center rounded-xl
            border border-primary/20
            bg-primary/10 text-primary
          "
        >
          <Icon size={19} strokeWidth={1.7} />
        </div>

        <span
          className="
            font-mono text-[10px]
            uppercase tracking-[0.18em]
            text-muted
          "
        >
          {label}
        </span>
      </div>

      <span className="font-mono text-[10px] text-primary/50">/ {number}</span>
    </div>
  );
}

// ============================================================
// HOLOGRAPHIC GLOBE
// ============================================================

function HolographicGlobe() {
  const reduce = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="
        pointer-events-none relative
        flex h-[200px] items-center
        justify-center
        [perspective:800px]
      "
    >
      {/* Ambient glow */}

      <div
        className="
          absolute size-32 rounded-full
          bg-primary/15 blur-[65px]
        "
      />

      {/* Outer orbital ring */}

      <motion.div
        animate={{ rotate: reduce ? 0 : 360 }}
        transition={{
          duration: 25,
          repeat: reduce ? 0 : Infinity,
          ease: "linear",
        }}
        className="
          absolute size-44 rounded-full
          border border-dashed border-primary/25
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

      {/* Perspective orbit */}

      <div
        className="
          absolute size-48 rounded-full
          border border-primary/30
          [transform:rotateX(65deg)_rotateZ(-25deg)]
        "
      />

      {/* Floating globe */}

      <motion.div
        animate={
          reduce
            ? { y: 0, rotateY: 0 }
            : {
                y: [0, -8, 0],
                rotateY: [-20, 20, -20],
              }
        }
        transition={{
          duration: 7,
          repeat: reduce ? 0 : Infinity,
          ease: "easeInOut",
        }}
        className="relative"
      >
        <Globe2
          size={130}
          strokeWidth={0.6}
          className="
            text-primary/80
            drop-shadow-[0_0_15px_#C2F52760]
          "
        />

        <Globe2
          size={130}
          strokeWidth={1}
          className="
            absolute inset-0
            text-primary/25 blur-md
          "
        />
      </motion.div>

      {/* Location marker */}

      <motion.div
        animate={reduce ? { y: 0 } : { y: [0, -5, 0] }}
        transition={{
          duration: 3,
          repeat: reduce ? 0 : Infinity,
          ease: "easeInOut",
        }}
        className="
          absolute right-[20%] top-[25%]
          flex size-10 items-center
          justify-center rounded-xl
          border border-primary/30
          bg-background/90 text-primary
          shadow-[0_0_25px_#C2F52720]
        "
      >
        <MapPin size={20} />
      </motion.div>
    </div>
  );
}

// ============================================================
// DEVELOPER TERMINAL
// ============================================================

function ProfileTerminal() {
  const reduce = useReducedMotion();

  const lines = [
    { key: "name", value: '"Punna Shashank"' },
    { key: "role", value: '"Full Stack Developer"' },
    { key: "career", value: '"Fresher"' },
    { key: "focus", value: '["Web", "AI"]' },
    { key: "mindset", value: '"Growth"' },
  ];

  return (
    <div
      className="
        mt-6 overflow-hidden rounded-2xl
        border border-white/10
        bg-background/85
      "
    >
      {/* Terminal header */}

      <div
        className="
          flex items-center justify-between
          border-b border-white/[0.08]
          px-4 py-3
        "
      >
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-red-400/80" />
          <span className="size-2 rounded-full bg-yellow-400/80" />
          <span className="size-2 rounded-full bg-primary/80" />
        </div>

        <span className="font-mono text-[10px] text-muted">profile.ts</span>

        <Terminal size={14} className="text-primary" />
      </div>

      {/* Terminal content */}

      <div
        className="
          overflow-x-auto p-4 font-mono
          text-[11px] leading-7 sm:p-5
          sm:text-xs
        "
      >
        <div>
          <span className="text-primary">const </span>

          <span className="text-foreground">developer</span>

          <span className="text-muted"> = {"{"}</span>
        </div>

        {lines.map((line, index) => (
          <motion.div
            key={line.key}
            initial={reduce ? false : { opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{
              duration: reduce ? 0 : 0.4,
              delay: reduce ? 0 : index * 0.15,
            }}
            className="whitespace-nowrap pl-4"
          >
            <span className="text-muted">{line.key}:</span>

            <span className="text-primary/90"> {line.value}</span>

            <span className="text-muted">,</span>
          </motion.div>
        ))}

        <div className="text-muted">{"};"}</div>

        <div className="mt-3 flex items-center gap-2">
          <span className="text-primary">❯</span>

          <span className="text-muted">Ready to learn.</span>

          <motion.span
            animate={reduce ? { opacity: 1 } : { opacity: [1, 0, 1] }}
            transition={{
              duration: 1.2,
              repeat: reduce ? 0 : Infinity,
            }}
            className="h-3.5 w-1.5 bg-primary"
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PROFESSIONAL INTERESTS
// ============================================================

const interests = [
  {
    icon: Code2,
    title: "Full Stack Development",
    description:
      "Building responsive, end-to-end web applications using the MERN stack.",
  },
  {
    icon: BrainCircuit,
    title: "Generative AI",
    description:
      "Integrating AI-powered solutions to create intelligent and meaningful digital experiences.",
  },
  {
    icon: Layers3,
    title: "Creative Development",
    description: "Combining modern interfaces with interactive experiences.",
  },
  {
    icon: BookOpen,
    title: "Continuous Learning",
    description: "Expanding my knowledge through hands-on development.",
  },
];

// ============================================================
// INTEREST ITEM
// ============================================================

function InterestItem({ interest }: { interest: (typeof interests)[number] }) {
  const Icon = interest.icon;
  const reduce = useReducedMotion();

  return (
    <motion.div
      whileHover={reduce ? undefined : { x: 5 }}
      className="
        group/item flex items-start gap-4
        rounded-2xl border border-white/[0.06]
        bg-white/[0.025] p-4
        transition-colors duration-300
        hover:border-primary/20
        hover:bg-primary/[0.035]
      "
    >
      <div
        className="
          flex size-11 shrink-0
          items-center justify-center
          rounded-xl border border-primary/15
          bg-primary/5 text-primary
          transition-colors duration-300
          group-hover/item:bg-primary
          group-hover/item:text-background
        "
      >
        <Icon size={21} strokeWidth={1.7} />
      </div>

      <div className="min-w-0 flex-1">
        <h4 className="text-sm font-bold text-foreground">{interest.title}</h4>

        <p className="mt-1.5 text-xs leading-relaxed text-muted">
          {interest.description}
        </p>
      </div>

      <ArrowUpRight
        aria-hidden="true"
        size={15}
        className="
          shrink-0 text-muted/40
          transition-colors
          group-hover/item:text-primary
        "
      />
    </motion.div>
  );
}

// ============================================================
// DEVELOPMENT PHILOSOPHY VISUAL
// ============================================================

function PhilosophyVisual() {
  const reduce = useReducedMotion();

  const words = ["Think", "Create", "Improve"];

  return (
    <div className="relative mt-8 flex flex-col gap-3">
      {words.map((word, index) => (
        <motion.div
          key={word}
          initial={reduce ? false : { opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{
            duration: reduce ? 0 : 0.6,
            delay: reduce ? 0 : index * 0.15,
            ease: EASE,
          }}
          whileHover={reduce ? undefined : { x: 8 }}
          className="
            flex items-center gap-4
            rounded-xl border border-white/[0.07]
            bg-background/50 px-4 py-3
            transition-colors
            hover:border-primary/25
          "
        >
          <span className="font-mono text-[10px] text-primary">
            0{index + 1}
          </span>

          <span
            className="
              font-display text-xl
              font-bold tracking-tight
              text-foreground
            "
          >
            {word}
          </span>

          <span className="ml-auto h-px w-8 bg-primary/25" />
        </motion.div>
      ))}
    </div>
  );
}

// ============================================================
// MAIN PERSONAL PROFILE SECTION
// ============================================================

export default function PersonalProfile() {
  const reduce = useReducedMotion();

  return (
    <section
      id="personal-profile"
      className="
        relative isolate w-full
        scroll-mt-28 overflow-hidden
        py-24 sm:py-32
      "
    >
      {/* Ambient illumination */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          left-0 top-1/3 -z-10
          size-[450px] rounded-full
          bg-primary/[0.025] blur-[150px]
        "
      />

      <div
        className="
          mx-auto max-w-[1450px]
          px-6 sm:px-10 lg:px-16 xl:px-24
        "
      >
        {/* ====================================================
            SECTION HEADING
        ==================================================== */}

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{
            duration: reduce ? 0 : 0.8,
            ease: EASE,
          }}
          className="
            mb-14 flex flex-col gap-6
            lg:flex-row lg:items-end
            lg:justify-between
          "
        >
          <div>
            <div
              className="
                mb-6 inline-flex items-center
                gap-3 rounded-full
                border border-primary/20
                bg-primary/5 px-4 py-2
              "
            >
              <Fingerprint size={15} className="text-primary" />

              <span
                className="
                  font-mono text-[10px]
                  uppercase tracking-[0.2em]
                  text-primary
                "
              >
                Personal Profile / 02
              </span>
            </div>

            <h2
              className="
                font-display
                text-[clamp(2.8rem,6vw,6rem)]
                font-bold leading-[0.95]
                tracking-[-0.055em]
                text-foreground
              "
            >
              More than
              <span className="mt-2 block text-primary">just a developer.</span>
            </h2>
          </div>

          <p
            className="
              max-w-sm text-sm
              leading-[1.85] text-muted
              sm:text-base
            "
          >
            A closer look at my academic background, full-stack development
            journey, interest in Generative AI, and passion for building
            innovative, user-centric digital experiences.
          </p>
        </motion.div>

        {/* ====================================================
            INTERACTIVE BENTO GRID
        ==================================================== */}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-6">
          {/* ================================================
              CARD 01 — PERSONAL INTRODUCTION
          ================================================ */}

          <BentoCard className="md:col-span-4" delay={0.05}>
            <CardLabel icon={UserRound} label="Who I Am" number="01" />

            <div className="mt-8">
              <h3
                className="
                  font-display text-3xl
                  font-bold tracking-tight
                  text-foreground sm:text-4xl
                "
              >
                Curious by nature.
                <span className="mt-1 block text-primary">
                  Developer by passion.
                </span>
              </h3>

              <div
                className="
                  mt-6 space-y-4 text-sm
                  leading-[1.9] text-muted
                  sm:text-base
                "
              >
                <p>
                  I'm Punna Shashank, a Computer Science Engineering
                  undergraduate and Full Stack Developer with hands-on
                  experience in the MERN stack and a strong interest in
                  Generative AI.
                </p>

                <p>
                  I enjoy transforming ideas into responsive, user-centric web
                  applications by combining modern frontend technologies,
                  backend services, and AI-powered solutions. My projects,
                  Aurevo and Curato, reflect my passion for solving real-world
                  problems through technology.
                </p>

                <p>
                  With practical experience as a Web Developer Intern at
                  InAmigos Foundation, I'm eager to contribute to meaningful
                  projects, collaborate with experienced professionals, and
                  continuously grow as a software developer.
                </p>
              </div>
            </div>

            <div
              className="
                mt-auto flex flex-wrap
                gap-2 pt-7
              "
            >
              {["Curious Mind", "Problem Solver", "Creative Thinker"].map(
                (trait) => (
                  <span
                    key={trait}
                    className="
                    rounded-full border
                    border-primary/15
                    bg-primary/5 px-3.5 py-2
                    text-[11px] font-medium
                    text-primary
                  "
                  >
                    {trait}
                  </span>
                ),
              )}
            </div>
          </BentoCard>

          {/* ================================================
              CARD 02 — LOCATION
          ================================================ */}

          <BentoCard className="md:col-span-2" delay={0.1}>
            <CardLabel icon={MapPin} label="My Location" number="02" />

            <HolographicGlobe />

            <div className="mt-auto text-center">
              <h3
                className="
                  font-display text-2xl
                  font-bold text-foreground
                "
              >
                Hyderabad
              </h3>

              <p className="mt-2 text-sm text-muted">Telangana, India</p>

              <div
                className="
                  mt-5 inline-flex items-center
                  gap-2 rounded-full
                  border border-primary/15
                  bg-primary/5 px-3 py-2
                "
              >
                <span
                  className="
                    size-1.5 rounded-full
                    bg-primary
                    shadow-[0_0_8px_#C2F527]
                  "
                />

                <span className="font-mono text-[9px] text-primary">
                  Open to Opportunities
                </span>
              </div>
            </div>
          </BentoCard>

          {/* ================================================
              CARD 03 — DEVELOPER IDENTITY
          ================================================ */}

          <BentoCard className="md:col-span-3" delay={0.15}>
            <CardLabel icon={Terminal} label="Developer Identity" number="03" />

            <h3
              className="
                mt-7 font-display text-2xl
                font-bold text-foreground
              "
            >
              A little about me,
              <span className="block text-primary">in code.</span>
            </h3>

            <ProfileTerminal />
          </BentoCard>

          {/* ================================================
              CARD 04 — PROFESSIONAL INTERESTS
          ================================================ */}

          <BentoCard className="md:col-span-3" delay={0.2}>
            <CardLabel icon={Compass} label="What Inspires Me" number="04" />

            <h3
              className="
                mt-7 font-display text-2xl
                font-bold text-foreground
              "
            >
              Areas I love exploring.
            </h3>

            <div className="mt-6 grid gap-3">
              {interests.map((interest) => (
                <InterestItem key={interest.title} interest={interest} />
              ))}
            </div>
          </BentoCard>

          {/* ================================================
              CARD 05 — DEVELOPMENT PHILOSOPHY
          ================================================ */}

          <BentoCard className="md:col-span-2" delay={0.25}>
            <CardLabel icon={Sparkles} label="My Approach" number="05" />

            <h3
              className="
                mt-7 font-display text-2xl
                font-bold text-foreground
              "
            >
              Progress over
              <span className="block text-primary">perfection.</span>
            </h3>

            <p className="mt-4 text-sm leading-relaxed text-muted">
              Every challenge is an opportunity to understand, experiment, and
              improve.
            </p>

            <PhilosophyVisual />
          </BentoCard>

          {/* ================================================
              CARD 06 — PERSONAL STATEMENT
          ================================================ */}

          <BentoCard className="md:col-span-4" delay={0.3}>
            <CardLabel icon={BrainCircuit} label="My Perspective" number="06" />

            {/* Decorative typography */}

            <span
              aria-hidden="true"
              className="
                pointer-events-none absolute
                right-5 top-8 select-none
                font-display text-[180px]
                font-bold leading-none
                text-primary/[0.035]
              "
            >
              “
            </span>

            <div className="relative my-auto py-10">
              <blockquote
                className="
                  font-display
                  text-[clamp(1.8rem,3.5vw,3.5rem)]
                  font-bold leading-[1.2]
                  tracking-[-0.04em]
                  text-foreground
                "
              >
                I believe technology is not just about writing code.
                <span className="text-primary">
                  {" "}
                  It's about creating possibilities.
                </span>
              </blockquote>

              <div className="mt-7 flex items-center gap-3">
                <span className="h-px w-8 bg-primary/50" />

                <span
                  className="
                    font-mono text-[10px]
                    uppercase tracking-widest
                    text-muted
                  "
                >
                  Punna Shashank
                </span>
              </div>
            </div>

            <div
              className="
                flex items-center gap-2
                border-t border-white/[0.08]
                pt-5
              "
            >
              <Code2 size={16} className="text-primary" />

              <span className="font-mono text-[10px] text-muted">
                Driven by curiosity. Inspired by innovation.
              </span>
            </div>
          </BentoCard>
        </div>

        {/* ====================================================
            BOTTOM SECTION SIGNATURE
        ==================================================== */}

        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: reduce ? 0 : 0.8 }}
          className="
            mt-12 flex items-center
            justify-center gap-4
          "
        >
          <span className="h-px flex-1 bg-linear-to-r from-transparent to-white/10" />

          <span
            className="
              text-center font-mono text-[10px]
              uppercase tracking-[0.2em]
              text-muted
            "
          >
            Human First. Developer Always.
          </span>

          <span className="h-px flex-1 bg-linear-to-l from-transparent to-white/10" />
        </motion.div>
      </div>
    </section>
  );
}
