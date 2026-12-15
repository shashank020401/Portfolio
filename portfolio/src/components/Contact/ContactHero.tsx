import { type PointerEvent } from "react";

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
  Mail,
  MessageSquare,
  Send,
  Globe2,
  Radio,
  Sparkles,
  MapPin,
  Command,
  AtSign,
  type LucideIcon,
} from "lucide-react";

import {
  SiGithub,
} from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa";

// ============================================================
// CONSTANTS
// ============================================================

const EASE = [0.22, 1, 0.36, 1] as const;

const SPRING = {
  stiffness: 110,
  damping: 24,
  mass: 0.8,
};

// ============================================================
// ANIMATED TEXT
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
            : { y: "110%", opacity: 0, rotate: 3 }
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
// MAGNETIC CONTACT BUTTON
// ============================================================

function ContactButton() {
  const reduce = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, SPRING);
  const springY = useSpring(y, SPRING);

  function handleMove(
    event: PointerEvent<HTMLDivElement>,
  ) {
    if (reduce || event.pointerType !== "mouse") {
      return;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    x.set(
      (event.clientX - rect.left - rect.width / 2) *
        0.18,
    );

    y.set(
      (event.clientY - rect.top - rect.height / 2) *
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
        href="#contact-form"
        style={{
          x: reduce ? 0 : springX,
          y: reduce ? 0 : springY,
        }}
        whileTap={reduce ? undefined : { scale: 0.96 }}
        className="
          group relative inline-flex items-center
          gap-4 overflow-hidden rounded-full
          bg-primary px-7 py-4 text-sm
          font-bold text-background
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

        <Send size={18} />

        Start a Conversation

        <ArrowDown
          size={17}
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
// FLOATING COMMUNICATION CARD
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
          flex size-11 shrink-0 items-center
          justify-center rounded-xl
          border border-primary/20
          bg-primary/10 text-primary
        "
      >
        <Icon size={20} />
      </div>

      <div>
        <p
          className="
            font-mono text-[8px] uppercase
            tracking-widest text-muted
          "
        >
          {label}
        </p>

        <p className="mt-1 text-xs font-semibold">
          {value}
        </p>
      </div>
    </motion.div>
  );
}

// ============================================================
// COMMUNICATION SIGNALS
// ============================================================

function CommunicationSignals() {
  const reduce = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="
        pointer-events-none absolute inset-0
        flex items-center justify-center
      "
    >
      {[0, 1, 2, 3].map((index) => (
        <motion.div
          key={index}
          initial={
            reduce
              ? false
              : { scale: 0.6, opacity: 0 }
          }
          animate={
            reduce
              ? { scale: 1 + index * 0.15, opacity: 0.1 }
              : {
                  scale: [0.6, 2],
                  opacity: [0, 0.35, 0],
                }
          }
          transition={{
            duration: reduce ? 0 : 5,
            delay: reduce ? 0 : index * 1.25,
            repeat: reduce ? 0 : Infinity,
            ease: "easeOut",
          }}
          className="
            absolute size-40 rounded-full
            border border-primary/30 sm:size-56
          "
        />
      ))}
    </div>
  );
}

// ============================================================
// ORBITAL COMMUNICATION ICONS
// ============================================================

function CommunicationOrbit() {
  const reduce = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="
        pointer-events-none absolute inset-[10%]
        hidden sm:block
      "
    >
      <motion.div
        animate={reduce ? { rotate: 0 } : { rotate: 360 }}
        transition={{
          duration: reduce ? 0 : 35,
          repeat: reduce ? 0 : Infinity,
          ease: "linear",
        }}
        className="
          absolute inset-0 rounded-full
          border border-dashed border-primary/20
        "
      >
        <div
          className="
            absolute -top-5 left-1/2
            flex size-10 -translate-x-1/2
            items-center justify-center
            rounded-xl border border-primary/30
            bg-background text-primary
            shadow-[0_0_25px_#C2F52720]
          "
        >
          <AtSign size={18} />
        </div>

        <div
          className="
            absolute -bottom-5 left-1/2
            flex size-10 -translate-x-1/2
            items-center justify-center
            rounded-xl border border-primary/30
            bg-background text-primary
          "
        >
          <MessageSquare size={18} />
        </div>
      </motion.div>

      <motion.div
        animate={reduce ? { rotate: 0 } : { rotate: -360 }}
        transition={{
          duration: reduce ? 0 : 28,
          repeat: reduce ? 0 : Infinity,
          ease: "linear",
        }}
        className="
          absolute inset-[12%] rounded-full
          border border-primary/10
        "
      >
        <span
          className="
            absolute left-1/2 top-0 size-2
            rounded-full bg-primary
            shadow-[0_0_20px_#C2F527]
          "
        />
      </motion.div>
    </div>
  );
}

// ============================================================
// HOLOGRAPHIC 3D ENVELOPE
// ============================================================

function HolographicEnvelope() {
  const reduce = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="
        relative flex min-h-[280px]
        items-center justify-center
        [perspective:1200px]
        sm:min-h-[350px]
      "
    >
      <CommunicationSignals />

      <CommunicationOrbit />

      {/* Central glow */}

      <div
        className="
          absolute size-44 rounded-full
          bg-primary/15 blur-[75px]
          sm:size-56
        "
      />

      {/* Floating 3D envelope */}

      <motion.div
        animate={
          reduce
            ? { y: 0, rotateX: 0, rotateY: 0 }
            : {
                y: [0, -15, 0],
                rotateX: [8, -8, 8],
                rotateY: [-15, 15, -15],
              }
        }
        transition={{
          duration: reduce ? 0 : 7,
          repeat: reduce ? 0 : Infinity,
          ease: "easeInOut",
        }}
        className="
          relative z-10 flex h-28 w-40
          items-center justify-center
          [transform-style:preserve-3d]
          sm:h-36 sm:w-52
        "
      >
        {/* Extruded envelope layers */}

        {Array.from({ length: 10 }).map((_, index) => (
          <div
            key={index}
            style={{
              transform: `translateZ(${-index * 3}px)`,
            }}
            className="
              absolute inset-0 flex
              items-center justify-center
              rounded-[24px] border border-primary/20
              bg-[#17200c] text-primary/15
            "
          >
            <Mail
              className="size-16 sm:size-24"
              strokeWidth={1.2}
            />
          </div>
        ))}

        {/* Front envelope face */}

        <div
          className="
            relative flex size-full
            items-center justify-center
            overflow-hidden rounded-[24px]
            border border-primary/50
            bg-linear-to-br
            from-[#2b3917] via-[#18230e]
            to-[#0c1008] text-primary
            shadow-[0_0_60px_#C2F52725]
            [transform:translateZ(5px)]
          "
        >
          <div
            className="
              absolute inset-0
              bg-[linear-gradient(#ffffff06_1px,transparent_1px),linear-gradient(90deg,#ffffff06_1px,transparent_1px)]
              bg-size-[20px_20px]
            "
          />

          <Mail
            className="
              relative size-16
              drop-shadow-[0_0_15px_#C2F52760]
              sm:size-24
            "
            strokeWidth={1.2}
          />

          {/* Scanning light */}

          <motion.div
            animate={
              reduce
                ? { y: 0, opacity: 0 }
                : { y: [-80, 100], opacity: [0, 1, 0] }
            }
            transition={{
              duration: reduce ? 0 : 4,
              repeat: reduce ? 0 : Infinity,
              ease: "linear",
            }}
            className="
              absolute inset-x-0 top-1/2 h-px
              bg-primary/70
              shadow-[0_0_20px_#C2F527]
            "
          />
        </div>

        {/* Floating send icon */}

        <motion.div
          animate={
            reduce
              ? { y: 0 }
              : { y: [0, -8, 0] }
          }
          transition={{
            duration: reduce ? 0 : 4,
            repeat: reduce ? 0 : Infinity,
            ease: "easeInOut",
          }}
          className="
            absolute -right-5 -top-5
            flex size-12 items-center justify-center
            rounded-2xl border border-primary/30
            bg-primary text-background
            shadow-[0_0_35px_#C2F52740]
            [transform:translateZ(35px)]
            sm:size-14
          "
        >
          <Send size={23} />
        </motion.div>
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
        inset-x-[5%] bottom-[-12%]
        h-[45%] [perspective:1000px]
      "
    >
      <div
        className="
          absolute inset-0 rounded-full
          bg-primary/5 blur-[50px]
        "
      />

      <div
        className="
          absolute inset-0
          [transform:rotateX(70deg)]
        "
      >
        <motion.div
          animate={reduce ? { rotate: 0 } : { rotate: 360 }}
          transition={{
            duration: reduce ? 0 : 35,
            repeat: reduce ? 0 : Infinity,
            ease: "linear",
          }}
          className="
            absolute inset-0 rounded-full
            border border-dashed border-primary/30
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

        <div
          className="
            absolute inset-[15%] rounded-full
            border border-primary/20
          "
        />

        <div
          className="
            absolute inset-[30%] rounded-full
            border border-primary/20 bg-primary/5
          "
        />
      </div>
    </div>
  );
}

// ============================================================
// COMMUNICATION CHANNELS
// ============================================================

function CommunicationChannels() {
  const reduce = useReducedMotion();

  const channels = [
    {
      icon: Mail,
      label: "Email",
    },
    {
      icon: FaLinkedinIn,
      label: "LinkedIn",
    },
    {
      icon: SiGithub,
      label: "GitHub",
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-3">
      {channels.map(({ icon: Icon, label }) => (
        <motion.div
          key={label}
          whileHover={
            reduce
              ? undefined
              : { y: -5, rotateY: 10 }
          }
          className="
            flex flex-col items-center gap-3
            rounded-2xl border border-white/10
            bg-background/60 p-4
            transition-colors
            hover:border-primary/30
            hover:bg-primary/5
          "
        >
          <Icon className="size-5 text-primary" />

          <span
            className="
              font-mono text-[9px]
              uppercase tracking-wider text-muted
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
// INTERACTIVE 3D COMMUNICATION INTERFACE
// ============================================================

function CommunicationInterface() {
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
        450px circle at ${x}% ${y}%,
        rgba(194,245,39,0.12),
        transparent 75%
      )`,
  );

  function handleMove(
    event: PointerEvent<HTMLDivElement>,
  ) {
    if (reduce || event.pointerType !== "mouse") {
      return;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    const x = Math.max(
      0,
      Math.min(
        1,
        (event.clientX - rect.left) / rect.width,
      ),
    );

    const y = Math.max(
      0,
      Math.min(
        1,
        (event.clientY - rect.top) / rect.height,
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
          : { opacity: 0, y: 35, scale: 0.94 }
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
      {/* Interface header */}

      <div
        className="
          flex items-center justify-between gap-3
          border-b border-white/10 pb-4
        "
      >
        <div className="flex items-center gap-2">
          <Radio size={17} className="text-primary" />

          <span
            className="
              font-mono text-[9px] uppercase
              tracking-[0.16em] text-muted
            "
          >
            Communication Interface
          </span>
        </div>

        <span
          className="
            flex shrink-0 items-center gap-2
            rounded-full border border-primary/15
            bg-primary/5 px-3 py-1.5
            font-mono text-[8px] text-primary
          "
        >
          <span
            className="
              size-1.5 rounded-full bg-primary
              motion-safe:animate-pulse
            "
          />

          OPEN TO CONNECT
        </span>
      </div>

      {/* Interactive environment */}

      <div
        onPointerMove={handleMove}
        onPointerLeave={resetPointer}
        className="
          relative my-6
          [perspective:1600px]
        "
      >
        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute -inset-8
            bg-[linear-gradient(#ffffff06_1px,transparent_1px),linear-gradient(90deg,#ffffff06_1px,transparent_1px)]
            bg-size-[30px_30px]
            mask-[radial-gradient(ellipse_at_center,black,transparent_80%)]
          "
        />

        <HolographicPlatform />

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
              -right-3 top-3 hidden size-full
              rounded-[32px] border border-primary/10
              bg-primary/[0.025]
              [transform:translateZ(-35px)_rotateZ(3deg)]
              sm:block
            "
          />

          {/* Main interface */}

          <div
            className="
              relative isolate overflow-hidden
              rounded-[30px] border border-white/15
              bg-surface/90 p-5
              shadow-[0_35px_100px_#00000060]
              backdrop-blur-2xl sm:p-7
            "
          >
            <motion.div
              aria-hidden="true"
              style={{ background: spotlight }}
              className="
                pointer-events-none absolute
                inset-0 -z-10
              "
            />

            <span
              aria-hidden="true"
              className="
                absolute inset-x-[15%] top-0 h-px
                bg-linear-to-r from-transparent
                via-primary/60 to-transparent
              "
            />

            {/* Panel header */}

            <div
              className="
                flex items-center justify-between gap-3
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
                  <MessageSquare size={19} />
                </div>

                <div>
                  <p
                    className="
                      font-mono text-[8px] uppercase
                      tracking-widest text-muted
                    "
                  >
                    Connection Hub
                  </p>

                  <p className="mt-1 text-xs font-semibold">
                    Let's Connect
                  </p>
                </div>
              </div>

              <span className="font-mono text-[9px] text-primary">
                COM / 01
              </span>
            </div>

            {/* 3D centerpiece */}

            <HolographicEnvelope />

            <div className="pb-7 text-center">
              <h3
                className="
                  font-display text-3xl font-bold
                  tracking-tight sm:text-4xl
                "
              >
                Say Hello
                <span className="text-primary">.</span>
              </h3>

              <p
                className="
                  mt-3 font-mono text-[9px]
                  uppercase tracking-[0.2em] text-muted
                "
              >
                Great Ideas Begin With a Conversation
              </p>
            </div>

            {/* Communication channels */}

            <div className="border-t border-white/10 pt-6">
              <CommunicationChannels />
            </div>

            {/* Location */}

            <div
              className="
                mt-5 flex items-center justify-center
                gap-2 rounded-xl border border-primary/10
                bg-primary/[0.035] p-3
              "
            >
              <MapPin size={15} className="text-primary" />

              <span className="text-xs text-muted">
                Hyderabad, Telangana, India
              </span>
            </div>
          </div>

          {/* Floating cards */}

          <FloatingCard
            icon={Mail}
            label="Communication"
            value="Let's Connect"
            className="-left-9 top-[22%]"
          />

          <FloatingCard
            icon={Globe2}
            label="Opportunities"
            value="Open to Work"
            className="-right-9 top-[48%]"
            delay={1.2}
          />

          <FloatingCard
            icon={Sparkles}
            label="Collaboration"
            value="Build Together"
            className="-bottom-7 left-[12%]"
            delay={2.4}
          />
        </motion.div>
      </div>

      {/* Interface footer */}

      <div
        className="
          mt-10 flex items-center justify-between
          gap-3 border-t border-white/10 pt-5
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
              font-mono text-[9px] uppercase
              tracking-widest text-muted
            "
          >
            Available for Opportunities
          </span>
        </div>

        <span
          className="
            font-mono text-[9px]
            tracking-widest text-primary
          "
        >
          CONNECT / 01
        </span>
      </div>
    </motion.div>
  );
}

// ============================================================
// MAIN CONTACT HERO
// ============================================================

export default function ContactHero() {
  const reduce = useReducedMotion();

  return (
    <section
      id="contact-hero"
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

      {/* Background grid */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0 -z-10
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
            {/* Availability badge */}

            <motion.div
              initial={
                reduce
                  ? false
                  : { opacity: 0, y: 15 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0 : 0.7,
                ease: EASE,
              }}
              className="
                mb-8 inline-flex items-center gap-3
                rounded-full border border-primary/20
                bg-primary/5 px-4 py-2
                backdrop-blur-xl
              "
            >
              <span className="relative flex size-2">
                <span
                  className="
                    absolute inline-flex size-full
                    rounded-full bg-primary opacity-75
                    motion-safe:animate-ping
                  "
                />

                <span
                  className="
                    relative inline-flex size-2
                    rounded-full bg-primary
                  "
                />
              </span>

              <span
                className="
                  font-mono text-[10px] uppercase
                  tracking-[0.2em] text-primary
                "
              >
                Open to Opportunities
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
                text="Let's build"
                delay={0.1}
              />

              <RevealText
                text="something"
                delay={0.2}
              />

              <RevealText
                text="great."
                delay={0.3}
                highlight
              />
            </h1>

            {/* Technical subtitle */}

            <motion.div
              initial={
                reduce
                  ? false
                  : { opacity: 0, x: -20 }
              }
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: reduce ? 0 : 0.7,
                delay: reduce ? 0 : 0.5,
                ease: EASE,
              }}
              className="mt-6 flex items-center gap-3"
            >
              <span className="h-px w-8 bg-primary" />

              <span
                className="
                  font-mono text-[10px] uppercase
                  tracking-[0.18em] text-primary
                  sm:text-xs
                "
              >
                Connect. Collaborate. Create.
              </span>
            </motion.div>

            {/* Description */}

            <motion.p
              initial={
                reduce
                  ? false
                  : { opacity: 0, y: 20 }
              }
              animate={{ opacity: 1, y: 0 }}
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
              I'm open to internships, entry-level
              developer opportunities and meaningful
              collaborations. Whether you have an
              exciting project, a career opportunity
              or simply want to connect, I'd love
              to hear from you.
            </motion.p>

            {/* Opportunity tags */}

            <motion.div
              initial={
                reduce
                  ? false
                  : { opacity: 0, y: 15 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0 : 0.7,
                delay: reduce ? 0 : 0.8,
                ease: EASE,
              }}
              className="mt-8 flex flex-wrap gap-3"
            >
              {[
                "Internships",
                "Full-time Opportunities",
                "Collaborations",
              ].map((item) => (
                <span
                  key={item}
                  className="
                    inline-flex items-center gap-2
                    rounded-full border border-white/10
                    bg-surface/60 px-3.5 py-2.5
                    text-xs text-muted backdrop-blur-xl
                    transition-colors
                    hover:border-primary/30
                    hover:text-primary
                  "
                >
                  <span className="size-1.5 rounded-full bg-primary" />

                  {item}
                </span>
              ))}
            </motion.div>

            {/* CTA */}

            <motion.div
              initial={
                reduce
                  ? false
                  : { opacity: 0, y: 20 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0 : 0.7,
                delay: reduce ? 0 : 0.9,
                ease: EASE,
              }}
              className="mt-10"
            >
              <ContactButton />
            </motion.div>

            {/* Signature */}

            <motion.div
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                duration: reduce ? 0 : 0.8,
                delay: reduce ? 0 : 1.1,
              }}
              className="
                mt-10 flex items-center gap-3
                text-muted
              "
            >
              <Command
                size={16}
                className="shrink-0 text-primary"
              />

              <span
                className="
                  font-mono text-[9px] uppercase
                  tracking-[0.16em]
                "
              >
                Every great idea starts with a hello.
              </span>
            </motion.div>
          </div>

          {/* RIGHT — INTERACTIVE 3D INTERFACE */}

          <CommunicationInterface />
        </div>

        {/* Bottom signature */}

        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: reduce ? 0 : 0.8,
            delay: reduce ? 0 : 1.2,
          }}
          className="
            mt-16 flex items-center justify-between
            gap-4 border-t border-white/[0.08]
            pt-6 lg:mt-20
          "
        >
          <div className="flex items-center gap-3">
            <span className="size-1.5 shrink-0 rounded-full bg-primary" />

            <span
              className="
                font-mono text-[9px] uppercase
                tracking-[0.2em] text-muted
              "
            >
              Open Mind. Open Communication.
            </span>
          </div>

          <a
            href="#contact-form"
            className="
              group hidden items-center gap-2
              text-primary sm:flex
            "
          >
            <span
              className="
                font-mono text-[9px] uppercase
                tracking-widest
              "
            >
              Get In Touch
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