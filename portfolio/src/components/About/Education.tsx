import {
  useRef,
  type PointerEvent,
} from "react";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  useScroll,
} from "framer-motion";

import {
  GraduationCap,
  School,
  BookOpen,
  CalendarDays,
  Award,
  CheckCircle2,
  ArrowUpRight,
  Sparkles,
  Code2,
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
// EDUCATION DATA
// ============================================================

interface EducationItem {
  id: string;
  institution: string;
  qualification: string;
  duration: string;
  score: string;
  scoreLabel: string;
  status: string;
  description: string;
  icon: LucideIcon;
  current: boolean;
  tags: string[];
}

const education: EducationItem[] = [
  {
    id: "01",
    institution: "Malla Reddy University",
    qualification:
      "Bachelor of Technology in Computer Science Engineering",
    duration: "2023 — 2027",
    score: "8.36",
    scoreLabel: "CGPA / 10.0",
    status: "Currently Pursuing",
    description:
      "Currently pursuing my fourth year of B.Tech in Computer Science Engineering, with an expected graduation in 2027. Passionate about full-stack development, software engineering, and artificial intelligence.",
    icon: GraduationCap,
    current: true,
    tags: [
      "4th Year",
      "Computer Science Engineering",
      "Expected Graduation 2027",
    ],
  },
  {
    id: "02",
    institution: "Sri Chaitanya Junior College",
    qualification: "Class XII",
    duration: "2021 — 2023",
    score: "88.1%",
    scoreLabel: "Percentage",
    status: "Completed",
    description: "Hyderabad, Telangana, India",
    icon: BookOpen,
    current: false,
    tags: ["Class XII", "Higher Secondary Education"],
  },
  {
    id: "03",
    institution: "Brilliant Grammar High School",
    qualification: "Class X",
    duration: "2020 — 2021",
    score: "10.0",
    scoreLabel: "CGPA / 10.0",
    status: "Completed",
    description: "Kalwakurthy, Telangana, India",
    icon: School,
    current: false,
    tags: ["Class X", "Secondary Education"],
  },
];

// ============================================================
// HOLOGRAPHIC GRADUATION CAP
// ============================================================

function GraduationVisual() {
  const reduce = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="
        pointer-events-none relative flex
        h-[260px] w-full items-center
        justify-center sm:h-[300px]
        [perspective:1000px]
      "
    >
      {/* Ambient glow */}

      <div
        className="
          absolute size-44 rounded-full
          bg-primary/15 blur-[85px]
        "
      />

      {/* Outer orbital ring */}

      <motion.div
        animate={{ rotate: reduce ? 0 : 360 }}
        transition={{
          duration: 35,
          repeat: reduce ? 0 : Infinity,
          ease: "linear",
        }}
        className="
          absolute size-[220px] rounded-full
          border border-dashed border-primary/25
          sm:size-[260px]
        "
      >
        <span
          className="
            absolute left-1/2 top-0
            size-2 rounded-full bg-primary
            shadow-[0_0_20px_#C2F527]
          "
        />

        <span
          className="
            absolute bottom-0 left-1/2
            size-1.5 rounded-full bg-primary/60
          "
        />
      </motion.div>

      {/* Inner orbital ring */}

      <motion.div
        animate={{ rotate: reduce ? 0 : -360 }}
        transition={{
          duration: 24,
          repeat: reduce ? 0 : Infinity,
          ease: "linear",
        }}
        className="
          absolute size-[185px] rounded-full
          border border-white/10
          sm:size-[215px]
        "
      >
        <span
          className="
            absolute right-0 top-1/2
            size-2 rounded-full bg-primary
            shadow-[0_0_15px_#C2F527]
          "
        />
      </motion.div>

      {/* Perspective ring */}

      <div
        className="
          absolute size-[250px] rounded-full
          border border-primary/30
          [transform:rotateX(65deg)_rotateZ(-20deg)]
          sm:size-[290px]
        "
      />

      {/* Floating graduation cap */}

      <motion.div
        animate={
          reduce
            ? { y: 0, rotateY: 0 }
            : {
                y: [0, -12, 0],
                rotateY: [-15, 15, -15],
              }
        }
        transition={{
          duration: 6,
          repeat: reduce ? 0 : Infinity,
          ease: "easeInOut",
        }}
        className="
          relative flex size-36
          items-center justify-center
          [transform-style:preserve-3d]
        "
      >
        {/* Extruded layers */}

        {Array.from({ length: 7 }).map((_, index) => (
          <GraduationCap
            key={index}
            size={120}
            strokeWidth={1.3}
            style={{
              transform: `translateZ(-${index * 3}px)`,
            }}
            className="
              absolute text-primary/15
            "
          />
        ))}

        {/* Main icon */}

        <GraduationCap
          size={120}
          strokeWidth={1.3}
          className="
            relative text-primary
            drop-shadow-[0_0_20px_#C2F52760]
          "
        />
      </motion.div>

      {/* Floating code badge */}

      <motion.div
        animate={
          reduce
            ? { y: 0 }
            : { y: [0, -7, 0] }
        }
        transition={{
          duration: 4,
          repeat: reduce ? 0 : Infinity,
          ease: "easeInOut",
        }}
        className="
          absolute left-[15%] top-[18%]
          flex size-11 items-center justify-center
          rounded-xl border border-primary/20
          bg-surface/90 text-primary
          shadow-[0_0_25px_#C2F52715]
          backdrop-blur-xl
        "
      >
        <Code2 size={20} />
      </motion.div>

      {/* Floating award badge */}

      <motion.div
        animate={
          reduce
            ? { y: 0 }
            : { y: [0, 8, 0] }
        }
        transition={{
          duration: 5,
          repeat: reduce ? 0 : Infinity,
          ease: "easeInOut",
        }}
        className="
          absolute bottom-[18%] right-[15%]
          flex size-11 items-center justify-center
          rounded-xl border border-primary/20
          bg-surface/90 text-primary
          shadow-[0_0_25px_#C2F52715]
          backdrop-blur-xl
        "
      >
        <Award size={20} />
      </motion.div>
    </div>
  );
}

// ============================================================
// CURRENT EDUCATION OVERVIEW
// ============================================================

function AcademicOverview() {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={
        reduce
          ? false
          : { opacity: 0, y: 30 }
      }
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        duration: reduce ? 0 : 0.8,
        ease: EASE,
      }}
      className="
        relative isolate overflow-hidden
        rounded-[30px] border border-primary/15
        bg-surface/70 p-6 backdrop-blur-2xl
        sm:p-8
      "
    >
      {/* Background grid */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0 -z-10
          bg-[linear-gradient(#C2F52707_1px,transparent_1px),linear-gradient(90deg,#C2F52707_1px,transparent_1px)]
          bg-size-[35px_35px]
          mask-[radial-gradient(ellipse_at_center,black,transparent_85%)]
        "
      />

      <div
        className="
          flex items-center justify-between
          gap-4
        "
      >
        <div className="flex items-center gap-3">
          <div
            className="
              flex size-10 items-center justify-center
              rounded-xl border border-primary/20
              bg-primary/10 text-primary
            "
          >
            <GraduationCap size={20} />
          </div>

          <span
            className="
              font-mono text-[10px] uppercase
              tracking-widest text-muted
            "
          >
            Academic Status
          </span>
        </div>

        <span
          className="
            flex items-center gap-2 rounded-full
            border border-primary/20 bg-primary/5
            px-3 py-1.5 font-mono text-[9px]
            text-primary
          "
        >
          <span className="relative flex size-2">
            <span
              className="
                absolute inline-flex size-full
                animate-ping rounded-full
                bg-primary opacity-50
                motion-reduce:animate-none
              "
            />

            <span
              className="
                relative size-2 rounded-full
                bg-primary
              "
            />
          </span>

          PURSUING
        </span>
      </div>

      <GraduationVisual />

      <div className="text-center">
        <p
          className="
            font-mono text-[10px] uppercase
            tracking-[0.2em] text-muted
          "
        >
          Current Academic Year
        </p>

        <h3
          className="
            mt-3 font-display text-5xl
            font-bold tracking-tight text-primary
            sm:text-6xl
          "
        >
          4th Year
        </h3>

        <p className="mt-3 text-sm text-muted">
          B.Tech — Computer Science Engineering
        </p>
      </div>

      {/* Academic statistics */}

      <div
        className="
          mt-8 grid grid-cols-2 gap-3
        "
      >
        <div
          className="
            rounded-2xl border border-white/[0.08]
            bg-background/60 p-4 text-center
          "
        >
          <p
            className="
              font-display text-3xl
              font-bold text-foreground
            "
          >
            8.36
          </p>

          <p
            className="
              mt-2 font-mono text-[9px]
              uppercase tracking-widest text-muted
            "
          >
            Current CGPA
          </p>
        </div>

        <div
          className="
            rounded-2xl border border-white/[0.08]
            bg-background/60 p-4 text-center
          "
        >
          <p
            className="
              font-display text-3xl
              font-bold text-primary
            "
          >
            2027
          </p>

          <p
            className="
              mt-2 font-mono text-[9px]
              uppercase tracking-widest text-muted
            "
          >
            Expected Graduation
          </p>
        </div>
      </div>

      <div
        className="
          mt-6 flex items-center justify-center
          gap-2 border-t border-white/[0.08]
          pt-5
        "
      >
        <Sparkles size={14} className="text-primary" />

        <span className="font-mono text-[10px] text-muted">
          Learning today. Building tomorrow.
        </span>
      </div>
    </motion.div>
  );
}

// ============================================================
// INTERACTIVE EDUCATION CARD
// ============================================================

function EducationCard({
  item,
  index,
}: {
  item: EducationItem;
  index: number;
}) {
  const Icon = item.icon;

  const ref = useRef<HTMLDivElement>(null);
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
    [5, -5]
  );

  const rotateY = useTransform(
    smoothX,
    [-0.5, 0.5],
    [-5, 5]
  );

  const spotlight = useTransform(
    [glowX, glowY],
    ([x, y]) =>
      `radial-gradient(
        350px circle at ${x}% ${y}%,
        rgba(194,245,39,0.1),
        transparent 75%
      )`
  );

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (
      !ref.current ||
      reduce ||
      event.pointerType !== "mouse"
    ) {
      return;
    }

    const rect = ref.current.getBoundingClientRect();

    const x = Math.max(
      0,
      Math.min(1, (event.clientX - rect.left) / rect.width)
    );

    const y = Math.max(
      0,
      Math.min(1, (event.clientY - rect.top) / rect.height)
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
          : { opacity: 0, x: 25 }
      }
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{
        once: true,
        amount: 0.15,
      }}
      transition={{
        duration: reduce ? 0 : 0.7,
        delay: reduce ? 0 : index * 0.12,
        ease: EASE,
      }}
      className="
        relative min-w-0
        pl-9 sm:pl-12
        [perspective:1400px]
      "
    >
      {/* Timeline node */}

      <div
        className={`
          absolute left-0 top-8 z-20
          flex size-5 items-center justify-center
          rounded-full border
          ${
            item.current
              ? "border-primary bg-primary/15"
              : "border-white/20 bg-background"
          }
        `}
      >
        {item.current ? (
          <>
            <span
              className="
                absolute size-full animate-ping
                rounded-full bg-primary/20
                motion-reduce:animate-none
              "
            />

            <span
              className="
                relative size-2 rounded-full
                bg-primary
                shadow-[0_0_12px_#C2F527]
              "
            />
          </>
        ) : (
          <span className="size-2 rounded-full bg-muted" />
        )}
      </div>

      {/* Card */}

      <motion.div
        ref={ref}
        onPointerMove={handleMove}
        onPointerLeave={resetPointer}
        style={{
          rotateX,
          rotateY,
        }}
        className={`
          group relative isolate overflow-hidden
          rounded-[26px] border p-5
          backdrop-blur-2xl transition-colors
          duration-500 hover:border-primary/35
          sm:p-7
          ${
            item.current
              ? "border-primary/20 bg-surface/85"
              : "border-white/[0.08] bg-surface/65"
          }
        `}
      >
        {/* Cursor spotlight */}

        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="
            pointer-events-none absolute inset-0
            -z-10 opacity-0 transition-opacity
            duration-500 group-hover:opacity-100
          "
        />

        {/* Top illuminated border */}

        <div
          aria-hidden="true"
          className="
            absolute inset-x-[15%] top-0 h-px
            bg-linear-to-r from-transparent
            via-primary/35 to-transparent
          "
        />

        {/* Header */}

        <div className="flex items-start justify-between gap-4">
          <div
            className="
              flex size-12 shrink-0 items-center
              justify-center rounded-2xl
              border border-primary/20
              bg-primary/10 text-primary
              sm:size-14
            "
          >
            <Icon size={25} strokeWidth={1.6} />
          </div>

          <div
            className={`
              inline-flex items-center gap-2
              rounded-full border px-3 py-2
              text-[10px] font-medium
              ${
                item.current
                  ? "border-primary/20 bg-primary/5 text-primary"
                  : "border-white/10 bg-white/5 text-muted"
              }
            `}
          >
            {item.current ? (
              <span className="size-1.5 rounded-full bg-primary" />
            ) : (
              <CheckCircle2 size={13} />
            )}

            {item.status}
          </div>
        </div>

        {/* Institution details */}

        <div className="mt-6">
          <span
            className="
              font-mono text-[10px] uppercase
              tracking-widest text-primary/70
            "
          >
            Education / {item.id}
          </span>

          <h3
            className="
              mt-3 font-display text-2xl
              font-bold leading-tight
              tracking-tight text-foreground
              sm:text-3xl
            "
          >
            {item.institution}
          </h3>

          <p className="mt-3 text-sm font-medium text-primary">
            {item.qualification}
          </p>

          <div className="mt-4 flex items-center gap-2">
            <CalendarDays
              size={15}
              className="text-muted"
            />

            <span className="font-mono text-xs text-muted">
              {item.duration}
            </span>
          </div>
        </div>

        {/* Description */}

        <p
          className="
            mt-5 text-sm leading-[1.85]
            text-muted
          "
        >
          {item.description}
        </p>

        {/* Score and academic tags */}

        <div
          className="
            mt-6 flex flex-col gap-5
            border-t border-white/[0.08]
            pt-6 sm:flex-row sm:items-center
            sm:justify-between
          "
        >
          <div className="flex items-center gap-3">
            <div
              className="
                flex size-10 items-center
                justify-center rounded-xl
                border border-primary/15
                bg-primary/5 text-primary
              "
            >
              <Award size={19} />
            </div>

            <div>
              <p
                className="
                  font-display text-2xl
                  font-bold text-foreground
                "
              >
                {item.score}
              </p>

              <p
                className="
                  mt-1 font-mono text-[9px]
                  uppercase tracking-wider text-muted
                "
              >
                {item.scoreLabel}
              </p>
            </div>
          </div>

          <div
            className="
              flex flex-wrap gap-2
              sm:max-w-[65%] sm:justify-end
            "
          >
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="
                  rounded-full border border-white/[0.08]
                  bg-white/[0.025] px-3 py-1.5
                  text-[10px] text-muted
                "
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// MAIN EDUCATION SECTION
// ============================================================

export default function Education() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 85%", "end 65%"],
  });

  const lineProgress = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 25,
    restDelta: 0.001,
  });

  return (
    <section
      id="education"
      className="
        relative isolate w-full
        scroll-mt-28 overflow-hidden
        py-24 sm:py-32
      "
    >
      {/* Ambient lighting */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          left-0 top-1/3 -z-10
          size-[500px] rounded-full
          bg-primary/[0.025] blur-[150px]
        "
      />

      <div
        className="
          mx-auto max-w-[1450px]
          px-6 sm:px-10 lg:px-16 xl:px-24
        "
      >
        {/* ================================================
            SECTION HEADER
        ================================================ */}

        <motion.div
          initial={
            reduce
              ? false
              : { opacity: 0, y: 30 }
          }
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
                mb-6 inline-flex items-center gap-3
                rounded-full border border-primary/20
                bg-primary/5 px-4 py-2
              "
            >
              <GraduationCap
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
                Academic Journey / 03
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
              A foundation

              <span className="mt-2 block text-primary">
                for the future.
              </span>
            </h2>
          </div>

          <p
            className="
              max-w-sm text-sm leading-[1.85]
              text-muted sm:text-base
            "
          >
            My academic journey reflects a commitment
            to learning, personal growth, and building
            a strong foundation in computer science.
          </p>
        </motion.div>

        {/* ================================================
            EDUCATION LAYOUT
        ================================================ */}

        <div
          className="
            grid grid-cols-1 items-start gap-8
            lg:grid-cols-[0.8fr_1.2fr]
            lg:gap-12
          "
        >
          {/* Left — Current academic status */}

          <AcademicOverview />

          {/* Right — Academic timeline */}

          <div
            ref={timelineRef}
            className="relative min-w-0 space-y-6"
          >
            {/* Timeline background */}

            <div
              aria-hidden="true"
              className="
                absolute bottom-8 left-[9px]
                top-8 w-px bg-white/10
              "
            />

            {/* Scroll-animated timeline */}

            <motion.div
              aria-hidden="true"
              style={{
                scaleY: reduce ? 1 : lineProgress,
                transformOrigin: "top",
              }}
              className="
                absolute bottom-8 left-[9px]
                top-8 w-px bg-primary
                shadow-[0_0_10px_#C2F52760]
              "
            />

            {education.map((item, index) => (
              <EducationCard
                key={item.id}
                item={item}
                index={index}
              />
            ))}
          </div>
        </div>

        {/* ================================================
            BOTTOM SIGNATURE
        ================================================ */}

        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{
            duration: reduce ? 0 : 0.8,
          }}
          className="
            mt-12 flex items-center justify-between
            gap-4 border-t border-white/[0.08]
            pt-6
          "
        >
          <div className="flex items-center gap-3">
            <span className="h-px w-6 bg-primary/50" />

            <span
              className="
                font-mono text-[9px] uppercase
                tracking-[0.2em] text-muted
              "
            >
              Knowledge Is the Foundation
            </span>
          </div>

          <div
            className="
              hidden items-center gap-2
              text-primary sm:flex
            "
          >
            <span
              className="
                font-mono text-[9px]
                uppercase tracking-widest
              "
            >
              Class of 2027
            </span>

            <ArrowUpRight size={14} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}