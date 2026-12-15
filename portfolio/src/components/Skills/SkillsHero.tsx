import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";

import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

import {
  Activity,
  ArrowDown,
  ArrowUpRight,
  Braces,
  Code2,
  Cpu,
  Crosshair,
  Database,
  Layers3,
  MousePointer2,
  Orbit,
  Pause,
  Play,
  Sparkles,
  Terminal,
} from "lucide-react";

import {
  SiReact,
  SiTypescript,
  SiJavascript,
  SiNodedotjs,
  SiMongodb,
  SiPostgresql,
  SiTailwindcss,
  SiGit,
  SiExpress,
} from "react-icons/si";
import OpenAI from "@lobehub/icons/es/OpenAI/components/Mono";

import type { IconType } from "react-icons";

// ============================================================
// CONSTANTS
// ============================================================

const EASE = [0.22, 1, 0.36, 1] as const;

const SPRING = { stiffness: 100, damping: 22, mass: 0.8 };

// ============================================================
// TECHNOLOGY DATA
// ============================================================

interface Technology {
  name: string;
  category: string;
  description: string;
  icon: IconType;
  /** 1 = inner shell, 2 = outer shell */
  orbit: 1 | 2;
}

const technologies: Technology[] = [
  {
    name: "React",
    category: "Frontend Development",
    description:
      "Building responsive and interactive component-based user interfaces.",
    icon: SiReact,
    orbit: 1,
  },
  {
    name: "TypeScript",
    category: "Programming",
    description:
      "Developing maintainable applications with type-safe JavaScript.",
    icon: SiTypescript,
    orbit: 1,
  },
  {
    name: "Node.js",
    category: "Backend Development",
    description: "Creating server-side applications and backend services.",
    icon: SiNodedotjs,
    orbit: 1,
  },
  {
    name: "MongoDB",
    category: "Database",
    description: "Managing flexible document-based application data.",
    icon: SiMongodb,
    orbit: 1,
  },
  {
    name: "ChatGPT",
    category: "Artificial Intelligence",
    description: "Generative AI features inside real products.",
    icon: OpenAI,
    orbit: 1,
  },
  {
    name: "JavaScript",
    category: "Programming",
    description: "Developing dynamic and interactive web experiences.",
    icon: SiJavascript,
    orbit: 2,
  },
  {
    name: "Tailwind CSS",
    category: "Frontend Development",
    description: "Designing responsive interfaces using utility-first styling.",
    icon: SiTailwindcss,
    orbit: 2,
  },
  {
    name: "PostgreSQL",
    category: "Database",
    description:
      "Working with relational databases and structured application data.",
    icon: SiPostgresql,
    orbit: 2,
  },
  {
    name: "Express.js",
    category: "Backend Development",
    description: "Building REST APIs and web application middleware.",
    icon: SiExpress,
    orbit: 2,
  },
  {
    name: "Git",
    category: "Development Tools",
    description:
      "Managing source code, version history and development workflows.",
    icon: SiGit,
    orbit: 2,
  },
];

const categories = [
  "All",
  ...Array.from(new Set(technologies.map((t) => t.category))),
];

// ============================================================
// 3D MATH  (a small projection engine, no WebGL needed)
// ============================================================

interface Vec {
  x: number;
  y: number;
  z: number;
}

interface Projected {
  /** screen position in percent of the scene */
  x: number;
  y: number;
  /** depth after rotation, -1 (far) to 1 (near) for unit vectors */
  z: number;
  /** perspective scale */
  s: number;
}

const CAMERA = 3.2;
const SPAN = 36;
const TAU = Math.PI * 2;

function project(v: Vec, yaw: number, pitch: number): Projected {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x1 = v.x * cy + v.z * sy;
  const z1 = -v.x * sy + v.z * cy;

  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const y2 = v.y * cp - z1 * sp;
  const z2 = v.y * sp + z1 * cp;

  const s = CAMERA / (CAMERA - z2);

  return { x: 50 + x1 * s * SPAN, y: 50 + y2 * s * SPAN, z: z2, s };
}

/** Spread points evenly over a sphere (Fibonacci lattice). */
function fibonacciPoint(i: number, n: number, offset: number): Vec {
  const y = 1 - ((i + 0.5) * 2) / n;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = i * 2.399963 + offset;
  return { x: Math.cos(theta) * r, y, z: Math.sin(theta) * r };
}

const SHELL_RADIUS = { 1: 0.6, 2: 1 } as const;

const nodeVectors: Record<string, Vec> = (() => {
  const result: Record<string, Vec> = {};
  ([1, 2] as const).forEach((orbit) => {
    const group = technologies.filter((t) => t.orbit === orbit);
    group.forEach((tech, i) => {
      const p = fibonacciPoint(i, group.length, orbit === 2 ? 0.9 : 0);
      const r = SHELL_RADIUS[orbit];
      result[tech.name] = { x: p.x * r, y: p.y * r, z: p.z * r };
    });
  });
  return result;
})();

interface RingDef {
  a: Vec;
  b: Vec;
  radius: number;
  tone: "primary" | "white";
}

const rings: RingDef[] = [
  {
    a: { x: 1, y: 0, z: 0 },
    b: { x: 0, y: 0, z: 1 },
    radius: 1,
    tone: "primary",
  },
  {
    a: { x: 1, y: 0, z: 0 },
    b: { x: 0, y: 1, z: 0 },
    radius: 1,
    tone: "white",
  },
  {
    a: { x: 0, y: 0, z: 1 },
    b: { x: 0, y: 1, z: 0 },
    radius: 1,
    tone: "white",
  },
  {
    a: { x: 1, y: 0, z: 0 },
    b: { x: 0, y: 0, z: 1 },
    radius: 0.6,
    tone: "primary",
  },
];

function ringPoint(ring: RingDef, t: number): Vec {
  const c = Math.cos(t);
  const s = Math.sin(t);
  return {
    x: ring.radius * (ring.a.x * c + ring.b.x * s),
    y: ring.radius * (ring.a.y * c + ring.b.y * s),
    z: ring.radius * (ring.a.z * c + ring.b.z * s),
  };
}

function ringPath(
  ring: RingDef,
  yaw: number,
  pitch: number,
  front: boolean,
): string {
  const steps = 72;
  const pts: Projected[] = [];

  for (let i = 0; i <= steps; i++) {
    pts.push(project(ringPoint(ring, (i / steps) * TAU), yaw, pitch));
  }

  let d = "";
  let open = false;

  for (let i = 0; i < steps; i++) {
    const isFront = (pts[i].z + pts[i + 1].z) / 2 >= 0;

    if (isFront === front) {
      if (!open) {
        d += `M${pts[i].x.toFixed(2)} ${pts[i].y.toFixed(2)}`;
        open = true;
      }
      d += `L${pts[i + 1].x.toFixed(2)} ${pts[i + 1].y.toFixed(2)}`;
    } else {
      open = false;
    }
  }

  return d;
}

/** Yaw/pitch that bring a vector to the front-centre of the sphere. */
function facingAngles(v: Vec) {
  const rho = Math.hypot(v.x, v.z);
  const yaw = Math.atan2(-v.x, v.z);
  const pitch = Math.max(-1.1, Math.min(1.1, Math.atan2(v.y, rho)));
  return { yaw, pitch };
}

// ============================================================
// BACKGROUND PARTICLES
// ============================================================

function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    type Dot = { x: number; y: number; vy: number; r: number; a: number };

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let dots: Dot[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(70, Math.floor((w * h) / 20000));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vy: -(Math.random() * 0.25 + 0.05),
        r: Math.random() * 1.3 + 0.4,
        a: Math.random() * 0.5 + 0.15,
      }));
    };

    const frame = () => {
      ctx.clearRect(0, 0, w, h);

      for (const d of dots) {
        if (!reduce) {
          d.y += d.vy;
          if (d.y < -4) {
            d.y = h + 4;
            d.x = Math.random() * w;
          }
        }
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, TAU);
        ctx.fillStyle = `rgba(194,245,39,${d.a})`;
        ctx.fill();
      }

      if (!reduce) raf = requestAnimationFrame(frame);
    };

    resize();
    frame();
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [reduce]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 size-full opacity-60"
    />
  );
}

// ============================================================
// REVEAL TEXT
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
        initial={reduce ? false : { y: "110%", opacity: 0, rotate: 4 }}
        animate={{ y: 0, opacity: 1, rotate: 0 }}
        transition={{
          duration: reduce ? 0 : 1,
          delay: reduce ? 0 : delay,
          ease: EASE,
        }}
        className={`block ${highlight ? "text-primary" : "text-foreground"}`}
      >
        {text}
      </motion.span>
    </span>
  );
}

// ============================================================
// MAGNETIC BUTTON
// ============================================================

function MagneticButton() {
  const ref = useRef<HTMLAnchorElement>(null);
  const reduce = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, SPRING);
  const springY = useSpring(y, SPRING);

  function handleMove(event: PointerEvent<HTMLAnchorElement>) {
    if (!ref.current || reduce || event.pointerType !== "mouse") return;
    const rect = ref.current.getBoundingClientRect();
    x.set((event.clientX - rect.left - rect.width / 2) * 0.22);
    y.set((event.clientY - rect.top - rect.height / 2) * 0.28);
  }

  return (
    <motion.a
      ref={ref}
      href="#technical-skills"
      onPointerMove={handleMove}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      style={{ x: springX, y: springY }}
      whileTap={reduce ? undefined : { scale: 0.96 }}
      className="group relative inline-flex w-fit items-center gap-4 overflow-hidden rounded-full bg-primary px-7 py-4 text-sm font-bold text-background shadow-[0_0_35px_#C2F52725] transition-shadow duration-500 hover:shadow-[0_0_60px_#C2F52750] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full"
      />
      <Code2 size={19} />
      Explore My Skills
      <ArrowDown
        size={18}
        className="transition-transform group-hover:translate-y-1"
      />
    </motion.a>
  );
}

// ============================================================
// SPHERE PARTS
// ============================================================

/** Armillary rings drawn with the same projection as the nodes. */
function SphereRings({
  yaw,
  pitch,
  front,
}: {
  yaw: MotionValue<number>;
  pitch: MotionValue<number>;
  front: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
      style={{ zIndex: front ? 210 : 5 }}
    >
      {rings.map((ring, i) => (
        <RingPath key={i} ring={ring} yaw={yaw} pitch={pitch} front={front} />
      ))}
    </svg>
  );
}

function RingPath({
  ring,
  yaw,
  pitch,
  front,
}: {
  ring: RingDef;
  yaw: MotionValue<number>;
  pitch: MotionValue<number>;
  front: boolean;
}) {
  const d = useTransform([yaw, pitch], ([yw, pt]: number[]) =>
    ringPath(ring, yw, pt, front),
  );

  const stroke = ring.tone === "primary" ? "#C2F527" : "#ffffff";

  return (
    <motion.path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={front ? 0.28 : 0.2}
      strokeOpacity={front ? (ring.tone === "primary" ? 0.5 : 0.25) : 0.12}
      strokeDasharray={front ? undefined : "0.8 1.2"}
      strokeLinecap="round"
    />
  );
}

function Satellite({
  yaw,
  pitch,
  ring,
  speed,
  phase,
}: {
  yaw: MotionValue<number>;
  pitch: MotionValue<number>;
  ring: RingDef;
  speed: number;
  phase: number;
}) {
  const reduce = useReducedMotion();
  const t = useMotionValue(phase);

  useEffect(() => {
    if (reduce) return;
    const controls = animate(t, phase + TAU, {
      duration: speed,
      repeat: Infinity,
      ease: "linear",
    });
    return () => controls.stop();
  }, [t, phase, speed, reduce]);

  const proj = useTransform([yaw, pitch, t], ([yw, pt, tt]: number[]) =>
    project(ringPoint(ring, tt), yw, pt),
  );

  const left = useTransform(proj, (p) => `${p.x}%`);
  const top = useTransform(proj, (p) => `${p.y}%`);
  const scale = useTransform(proj, (p) => p.s * 0.8);
  const opacity = useTransform(proj, (p) => 0.35 + 0.65 * ((p.z + 1) / 2));
  const zIndex = useTransform(proj, (p) => Math.round((p.z + 1.5) * 100) + 1);

  return (
    <motion.span
      aria-hidden="true"
      style={{ left, top, scale, opacity, zIndex }}
      className="pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_16px_#C2F527]"
    />
  );
}

/** The chip at the centre. It turns with the sphere. */
function Core({
  yaw,
  pitch,
}: {
  yaw: MotionValue<number>;
  pitch: MotionValue<number>;
}) {
  const reduce = useReducedMotion();
  const rotateY = useTransform(yaw, (v) => (v * 180) / Math.PI);
  const rotateX = useTransform(pitch, (v) => (v * 180) / Math.PI);

  const faceBg =
    "absolute inset-0 flex items-center justify-center rounded-[25%] border border-primary/50 bg-linear-to-br from-[#293814] via-[#141b0e] to-background shadow-[0_0_40px_#C2F52730]";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 size-[26%] -translate-x-1/2 -translate-y-1/2"
      style={{ zIndex: 150, perspective: 800 }}
    >
      <div className="absolute size-[170%] -translate-x-[20%] -translate-y-[20%] rounded-full bg-primary/15 blur-[50px]" />

      <motion.div
        animate={reduce ? undefined : { scale: [1, 1.7], opacity: [0.5, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeOut" }}
        className="absolute inset-0 rounded-[25%] border border-primary/40"
      />

      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative size-full"
      >
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            style={{
              transform: `translateZ(${-i * 4}px)`,
              opacity: 1 - i * 0.05,
            }}
            className="absolute inset-0 rounded-[25%] border border-primary/20 bg-[#1c2510]"
          />
        ))}

        <div
          className={faceBg}
          style={{
            transform: "translateZ(6px)",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
          }}
        >
          <div className="absolute inset-[8%] rounded-[20%] border border-primary/15" />
          <Cpu
            strokeWidth={1.25}
            className="size-[52%] text-primary drop-shadow-[0_0_15px_#C2F52780]"
          />
        </div>

        <div
          className={faceBg}
          style={{
            transform: "translateZ(-38px) rotateY(180deg)",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
          }}
        >
          <div className="absolute inset-[8%] rounded-[20%] border border-primary/15" />
          <Braces
            strokeWidth={1.25}
            className="size-[52%] text-primary drop-shadow-[0_0_15px_#C2F52780]"
          />
        </div>
      </motion.div>

      <div className="absolute -bottom-7 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-primary/20 bg-background/90 px-3 py-1.5">
        <span className="size-1.5 rounded-full bg-primary" />
        <span className="font-mono text-[8px] tracking-[0.15em] text-primary">
          DEV CORE
        </span>
      </div>
    </div>
  );
}

function TechnologyNode({
  technology,
  index,
  yaw,
  pitch,
  selected,
  dimmed,
  onHover,
  onHoverEnd,
  onSelect,
  wasDragged,
}: {
  technology: Technology;
  index: number;
  yaw: MotionValue<number>;
  pitch: MotionValue<number>;
  selected: boolean;
  dimmed: boolean;
  onHover: () => void;
  onHoverEnd: () => void;
  onSelect: () => void;
  wasDragged: () => boolean;
}) {
  const reduce = useReducedMotion();
  const Icon = technology.icon;
  const vec = nodeVectors[technology.name];

  const proj = useTransform([yaw, pitch], ([yw, pt]: number[]) =>
    project(vec, yw, pt),
  );

  const left = useTransform(proj, (p) => `${p.x}%`);
  const top = useTransform(proj, (p) => `${p.y}%`);
  const scale = useTransform(proj, (p) => p.s * 0.85);
  const opacity = useTransform(proj, (p) =>
    Math.max(0.4, Math.min(1, 0.4 + 0.6 * ((p.z + 1) / 2))),
  );
  const zIndex = useTransform(proj, (p) => Math.round((p.z + 1.5) * 100));
  const lineX = useTransform(proj, (p) => p.x);
  const lineY = useTransform(proj, (p) => p.y);

  return (
    <>
      {/* Beam from the core to this node */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
        style={{ zIndex: 10 }}
      >
        <motion.line
          x1="50"
          y1="50"
          x2={lineX}
          y2={lineY}
          stroke="#C2F527"
          strokeWidth={selected ? 0.35 : 0.12}
          strokeDasharray={selected ? "0" : "1 2"}
          initial={false}
          animate={{ opacity: dimmed ? 0.04 : selected ? 0.85 : 0.14 }}
          transition={{ duration: reduce ? 0 : 0.35 }}
        />
      </svg>

      <motion.div
        style={{ left, top, scale, opacity, zIndex }}
        className="absolute -translate-x-1/2 -translate-y-1/2"
      >
        <motion.button
          type="button"
          aria-label={`Focus ${technology.name}`}
          aria-pressed={selected}
          onClick={() => {
            if (!wasDragged()) onSelect();
          }}
          onFocus={onHover}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") onHover();
          }}
          onPointerLeave={onHoverEnd}
          initial={reduce ? false : { opacity: 0, scale: 0 }}
          animate={{
            opacity: dimmed ? 0.22 : 1,
            scale: selected ? 1.14 : 1,
          }}
          whileTap={reduce ? undefined : { scale: 0.92 }}
          transition={{
            duration: reduce ? 0 : 0.45,
            delay: reduce ? 0 : index * 0.045,
            ease: EASE,
          }}
          className={`group relative flex size-11 cursor-pointer items-center justify-center rounded-xl border transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:size-14 sm:rounded-2xl lg:size-[62px] ${
            selected
              ? "border-primary/70 bg-[#263415] text-primary shadow-[0_0_30px_#C2F52740]"
              : "border-white/10 bg-surface text-foreground hover:border-primary/40 hover:text-primary"
          }`}
        >
          <Icon className="size-5 sm:size-6 lg:size-7" />

          {selected && (
            <span className="absolute -right-1 -top-1 size-2.5 rounded-full border-2 border-background bg-primary shadow-[0_0_12px_#C2F527]" />
          )}
        </motion.button>

        <span
          className={`pointer-events-none absolute left-1/2 top-full mt-2 hidden -translate-x-1/2 whitespace-nowrap font-mono text-[9px] transition-opacity sm:block ${
            selected ? "text-primary" : "text-muted"
          } ${dimmed ? "opacity-20" : ""}`}
        >
          {technology.name}
        </span>
      </motion.div>
    </>
  );
}

// ============================================================
// ACTIVE TECHNOLOGY INFORMATION
// ============================================================

function TechnologyInformation({
  technology,
  onPick,
}: {
  technology: Technology;
  onPick: (tech: Technology) => void;
}) {
  const reduce = useReducedMotion();
  const Icon = technology.icon;

  const related = technologies.filter(
    (t) => t.category === technology.category && t.name !== technology.name,
  );

  return (
    <div className="relative overflow-hidden rounded-2xl border border-primary/15 bg-surface/80 p-4 backdrop-blur-2xl sm:p-5">
      <span className="absolute inset-x-[15%] top-0 h-px bg-linear-to-r from-transparent via-primary/50 to-transparent" />

      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Crosshair size={13} className="text-primary" />
          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
            Technology Inspector
          </span>
        </div>

        <span className="flex items-center gap-1.5 font-mono text-[9px] text-primary">
          <span className="size-1.5 rounded-full bg-primary" />
          ACTIVE
        </span>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={technology.name}
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
        >
          <div className="flex items-start gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/5 text-primary">
              <Icon size={28} />
            </div>

            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold text-foreground">
                {technology.name}
              </h3>
              <p className="mt-1 text-xs text-primary">{technology.category}</p>
              <p className="mt-2 min-h-[40px] text-xs leading-relaxed text-muted">
                {technology.description}
              </p>
            </div>
          </div>

          {related.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-3">
              <span className="font-mono text-[9px] uppercase tracking-widest text-muted">
                Also in this area
              </span>
              {related.map((tech) => (
                <button
                  key={tech.name}
                  type="button"
                  onClick={() => onPick(tech)}
                  className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[10px] text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {tech.name}
                </button>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ============================================================
// TECHNOLOGY SPHERE  (drag it, steer it, click to focus)
// ============================================================

function TechnologyConstellation() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const [active, setActive] = useState<Technology>(technologies[0]);
  const [filter, setFilter] = useState("All");
  const [auto, setAuto] = useState(true);

  const yaw = useMotionValue(-0.5);
  const pitch = useMotionValue(0.3);

  const state = useRef({
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastT: 0,
    vel: 0.0035,
    hovering: false,
    overNode: false,
    px: 0.5,
    py: 0.5,
    animating: false,
    auto: true,
  });

  const controls = useRef<{ stop: () => void }[]>([]);

  useEffect(() => {
    state.current.auto = auto;
  }, [auto]);

  // Continuous motion: auto-spin, cursor steering, inertia after a drag
  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(2.5, (now - last) / 16.667);
      last = now;
      const s = state.current;

      if (!s.dragging && !s.animating) {
        let target = s.auto ? 0.0035 : 0;
        if (s.hovering) target += (s.px - 0.5) * 0.03;
        if (s.overNode) target = 0;

        s.vel += (target - s.vel) * 0.06 * dt;
        yaw.set(yaw.get() + s.vel * dt);

        if (!s.overNode) {
          const targetPitch = s.hovering ? (s.py - 0.5) * 0.7 : 0.3;
          pitch.set(pitch.get() + (targetPitch - pitch.get()) * 0.04 * dt);
        }
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduce, yaw, pitch]);

  const stopControls = useCallback(() => {
    controls.current.forEach((c) => c.stop());
    controls.current = [];
    state.current.animating = false;
  }, []);

  const focusOn = useCallback(
    (tech: Technology) => {
      const { yaw: ty, pitch: tp } = facingAngles(nodeVectors[tech.name]);

      const current = yaw.get();
      const delta = ((((ty - current + Math.PI) % TAU) + TAU) % TAU) - Math.PI;

      stopControls();

      if (reduce) {
        yaw.set(current + delta);
        pitch.set(tp);
        return;
      }

      state.current.animating = true;
      state.current.vel = 0;

      const spring = { type: "spring" as const, stiffness: 55, damping: 14 };

      controls.current = [
        animate(yaw, current + delta, {
          ...spring,
          onComplete: () => {
            state.current.animating = false;
          },
        }),
        animate(pitch, tp, spring),
      ];
    },
    [yaw, pitch, reduce, stopControls],
  );

  function pick(tech: Technology) {
    setActive(tech);
    focusOn(tech);
  }

  function chooseFilter(next: string) {
    setFilter(next);

    if (next !== "All" && active.category !== next) {
      const first = technologies.find((t) => t.category === next);
      if (first) pick(first);
    }
  }

  // ---- Pointer handling ----

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    const s = state.current;
    stopControls();
    s.dragging = true;
    s.moved = false;
    s.startX = s.lastX = e.clientX;
    s.startY = s.lastY = e.clientY;
    s.lastT = performance.now();
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const s = state.current;
    const rect = sceneRef.current?.getBoundingClientRect();

    if (rect) {
      s.px = (e.clientX - rect.left) / rect.width;
      s.py = (e.clientY - rect.top) / rect.height;
    }

    s.hovering = true;

    if (!s.dragging) return;

    if (
      !s.moved &&
      Math.hypot(e.clientX - s.startX, e.clientY - s.startY) > 5
    ) {
      s.moved = true;
      sceneRef.current?.setPointerCapture(e.pointerId);
    }

    if (s.moved) {
      const now = performance.now();
      const dx = e.clientX - s.lastX;
      const dy = e.clientY - s.lastY;
      const frames = Math.max(1, (now - s.lastT) / 16.667);

      yaw.set(yaw.get() + dx * 0.009);

      if (e.pointerType !== "touch") {
        pitch.set(Math.max(-1.2, Math.min(1.2, pitch.get() + dy * 0.009)));
      }

      s.vel = Math.max(-0.12, Math.min(0.12, (dx * 0.009) / frames));
      s.lastT = now;
    }

    s.lastX = e.clientX;
    s.lastY = e.clientY;
  }

  function endDrag(e: PointerEvent<HTMLDivElement>) {
    const s = state.current;
    s.dragging = false;

    if (sceneRef.current?.hasPointerCapture(e.pointerId)) {
      sceneRef.current.releasePointerCapture(e.pointerId);
    }
  }

  function onPointerLeave() {
    state.current.hovering = false;
    state.current.overNode = false;
  }

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, scale: 0.9, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{
        duration: reduce ? 0 : 1.2,
        delay: reduce ? 0 : 0.3,
        ease: EASE,
      }}
      className="relative mx-auto w-full min-w-0 max-w-[650px]"
    >
      {/* Interface header */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2">
          <Orbit size={17} className="text-primary" />
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted sm:text-[10px]">
            Technology Constellation
          </span>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5">
          <Activity size={12} className="text-primary" />
          <span className="font-mono text-[8px] text-primary">INTERACTIVE</span>
        </div>
      </div>

      {/* Interactive sphere */}
      <div
        ref={sceneRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={onPointerLeave}
        style={{ touchAction: "pan-y" } as CSSProperties}
        className="relative mx-auto my-5 aspect-square w-[94%] cursor-grab select-none active:cursor-grabbing sm:my-7"
      >
        {/* Grid and ambient light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(#ffffff06_1px,transparent_1px),linear-gradient(90deg,#ffffff06_1px,transparent_1px)] bg-size-[30px_30px] mask-[radial-gradient(ellipse_at_center,black,transparent_75%)]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[18%] rounded-full bg-primary/[0.06] blur-[80px]"
        />

        <SphereRings yaw={yaw} pitch={pitch} front={false} />

        <Core yaw={yaw} pitch={pitch} />

        {technologies.map((technology, index) => (
          <TechnologyNode
            key={technology.name}
            technology={technology}
            index={index}
            yaw={yaw}
            pitch={pitch}
            selected={active.name === technology.name}
            dimmed={filter !== "All" && technology.category !== filter}
            onHover={() => {
              state.current.overNode = true;
              setActive(technology);
            }}
            onHoverEnd={() => {
              state.current.overNode = false;
            }}
            onSelect={() => pick(technology)}
            wasDragged={() => state.current.moved}
          />
        ))}

        <SphereRings yaw={yaw} pitch={pitch} front />

        <Satellite
          yaw={yaw}
          pitch={pitch}
          ring={rings[0]}
          speed={14}
          phase={0}
        />
        <Satellite
          yaw={yaw}
          pitch={pitch}
          ring={rings[1]}
          speed={19}
          phase={2}
        />
        <Satellite
          yaw={yaw}
          pitch={pitch}
          ring={rings[2]}
          speed={23}
          phase={4}
        />

        {/* Corner markers */}
        <span className="pointer-events-none absolute left-0 top-0 size-5 border-l border-t border-primary/30" />
        <span className="pointer-events-none absolute right-0 top-0 size-5 border-r border-t border-primary/30" />
        <span className="pointer-events-none absolute bottom-0 left-0 size-5 border-b border-l border-primary/30" />
        <span className="pointer-events-none absolute bottom-0 right-0 size-5 border-b border-r border-primary/30" />

        {/* Spin toggle */}
        <button
          type="button"
          aria-pressed={!auto}
          aria-label={auto ? "Pause rotation" : "Resume rotation"}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setAuto((a) => !a)}
          className="absolute right-2 top-2 flex items-center gap-1.5 rounded-full border border-white/10 bg-surface px-2.5 py-1.5 font-mono text-[9px] text-muted transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          style={{ zIndex: 500 }}
        >
          {auto ? <Pause size={11} /> : <Play size={11} />}
          {auto ? "Pause" : "Spin"}
        </button>

        {/* Hint */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 left-2 flex items-center gap-2 font-mono text-[9px] uppercase tracking-widest text-muted"
          style={{ zIndex: 500 }}
        >
          <MousePointer2 size={12} className="text-primary" />
          Drag to spin · Click to focus
        </div>
      </div>

      {/* Category filter */}
      <div
        role="group"
        aria-label="Filter technologies by category"
        className="mb-4 flex flex-wrap gap-2"
      >
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={filter === category}
            onClick={() => chooseFilter(category)}
            className={`rounded-full border px-3 py-1.5 font-mono text-[10px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              filter === category
                ? "border-primary/60 bg-primary/10 text-primary"
                : "border-white/10 text-muted hover:border-primary/30 hover:text-foreground"
            }`}
          >
            {category.replace(" Development", "")}
          </button>
        ))}
      </div>

      <TechnologyInformation technology={active} onPick={pick} />

      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="font-mono text-[9px] uppercase tracking-wider text-muted">
          Select a technology to explore
        </span>

        <span className="hidden font-mono text-[9px] tracking-wider text-primary sm:block">
          SYSTEM / 01
        </span>
      </div>
    </motion.div>
  );
}

// ============================================================
// CORE DOMAIN TAGS
// ============================================================

const domains = [
  { icon: Layers3, label: "Full Stack Development" },
  { icon: Sparkles, label: "AI Integration" },
  { icon: Database, label: "Database Systems" },
];

function CoreDomains() {
  const reduce = useReducedMotion();

  return (
    <div className="flex flex-wrap gap-3">
      {domains.map((domain, index) => {
        const Icon = domain.icon;

        return (
          <motion.div
            key={domain.label}
            initial={reduce ? false : { opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduce ? 0 : 0.6,
              delay: reduce ? 0 : 0.9 + index * 0.1,
              ease: EASE,
            }}
            whileHover={reduce ? undefined : { y: -3 }}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-surface/50 px-3.5 py-2.5 text-xs text-muted backdrop-blur-xl transition-colors hover:border-primary/30 hover:text-primary"
          >
            <Icon size={15} className="text-primary" />
            {domain.label}
          </motion.div>
        );
      })}
    </div>
  );
}

// ============================================================
// MAIN SKILLS HERO
// ============================================================

export default function SkillsHero() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  function handleSectionMove(e: PointerEvent<HTMLElement>) {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }

  const stats = useMemo(
    () => ({
      count: technologies.length,
      areas: categories.length - 1,
    }),
    [],
  );

  return (
    <section
      ref={sectionRef}
      id="skills-hero"
      onPointerMove={handleSectionMove}
      style={{ "--mx": "70%", "--my": "40%" } as CSSProperties}
      className="relative isolate flex min-h-[calc(100svh-96px)] w-full items-center overflow-hidden pb-12 pt-12 sm:pb-16 sm:pt-16 lg:py-20"
    >
      <ParticleField />

      {/* Ambient lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-1/4 -z-10 size-[450px] rounded-full bg-primary/[0.035] blur-[150px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-1/3 -z-10 size-[550px] rounded-full bg-primary/[0.04] blur-[180px]"
      />

      {/* Technical grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(#ffffff03_1px,transparent_1px),linear-gradient(90deg,#ffffff03_1px,transparent_1px)] bg-size-[80px_80px] mask-[radial-gradient(ellipse_at_center,black,transparent_80%)]"
      />

      {/* Cursor spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(600px circle at var(--mx) var(--my), rgba(194,245,39,0.06), transparent 60%)",
        }}
      />

      <div className="mx-auto w-full max-w-[1450px] px-6 sm:px-10 lg:px-16 xl:px-24">
        <div className="grid items-center gap-16 lg:grid-cols-[1.05fr_1fr] lg:gap-12 xl:gap-20">
          {/* LEFT: HERO CONTENT */}
          <div className="relative min-w-0">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.7, ease: EASE }}
              className="mb-8 inline-flex items-center gap-3 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 backdrop-blur-xl"
            >
              <Terminal size={16} className="text-primary" />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                My Technical Arsenal
              </span>
            </motion.div>

            <h1 className="font-display text-[clamp(2.8rem,5.8vw,6.5rem)] font-bold leading-[0.98] tracking-[-0.065em]">
              <RevealText text="Powered by" delay={0.1} />
              <RevealText text="Skills." delay={0.2} highlight />
              <RevealText text="Driven by" delay={0.3} />
              <RevealText text="Innovation." delay={0.4} highlight />
            </h1>

            <motion.div
              initial={reduce ? false : { opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: reduce ? 0 : 0.7,
                delay: reduce ? 0 : 0.55,
                ease: EASE,
              }}
              className="mt-6 flex items-center gap-3"
            >
              <span className="h-px w-8 bg-primary" />
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary sm:text-xs">
                Learn. Build. Innovate.
              </span>
            </motion.div>

            <motion.p
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0 : 0.8,
                delay: reduce ? 0 : 0.65,
                ease: EASE,
              }}
              className="mt-6 max-w-[520px] text-sm leading-[1.9] text-muted sm:text-base"
            >
              Exploring the intersection of software development, artificial
              intelligence and creative technology to build intelligent,
              responsive and meaningful digital experiences.
            </motion.p>

            <div className="mt-8">
              <CoreDomains />
            </div>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0 : 0.7,
                delay: reduce ? 0 : 1,
                ease: EASE,
              }}
              className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5"
            >
              <MagneticButton />

              <p className="font-mono text-[10px] tracking-wider text-muted">
                {stats.count} technologies across {stats.areas} areas
              </p>
            </motion.div>

            <motion.div
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                duration: reduce ? 0 : 0.8,
                delay: reduce ? 0 : 1.2,
              }}
              className="mt-10 flex items-center gap-3 text-muted"
            >
              <Braces size={17} className="text-primary" />
              <span className="font-mono text-[9px] uppercase tracking-[0.16em]">
                Curiosity is my compiler.
              </span>
            </motion.div>
          </div>

          {/* RIGHT: 3D TECHNOLOGY SPHERE */}
          <TechnologyConstellation />
        </div>

        {/* Bottom signature */}
        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: reduce ? 0 : 0.8,
            delay: reduce ? 0 : 1.2,
          }}
          className="mt-16 flex items-center justify-between gap-4 border-t border-white/[0.08] pt-6 lg:mt-20"
        >
          <div className="flex items-center gap-3">
            <span className="size-1.5 rounded-full bg-primary" />
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
              Always Learning. Always Evolving.
            </span>
          </div>

          <a
            href="#technical-skills"
            className="group hidden items-center gap-2 text-primary sm:flex"
          >
            <span className="font-mono text-[9px] uppercase tracking-widest">
              Explore the Stack
            </span>
            <ArrowUpRight
              size={15}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
