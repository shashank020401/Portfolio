import ResumeEditor from "./ResumeEditor";
import { getResumeUrl } from "../services/resumeService";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpRight, Download, Move3d, Sparkles } from "lucide-react";

// ============================================================
// CONSTANTS
// ============================================================

const SPRING = { stiffness: 120, damping: 22, mass: 0.8 };
const EASE = [0.22, 1, 0.36, 1] as const;
const FALLBACK_PRIMARY = "#C2F527";

// Edit these captions so they sound like you.
const ROLES = [
  {
    label: "Web Development Internships",
    caption:
      "Eager to apply my technical skills, contribute to real-world projects, and gain industry experience.",
  },
  {
    label: "Entry-Level Developer Roles",
    caption:
      "Ready to contribute, solve real-world problems, and grow as a software developer.",
  },
  {
    label: "MERN Stack Development",
    caption:
      "Building responsive, end-to-end web applications using React.js, Node.js, Express.js, and MongoDB.",
  },
  {
    label: "AI Integration",
    caption:
      "Creating intelligent web applications using Google Gemini API and Generative AI.",
  },
];

// ============================================================
// MAGNETIC BUTTON
// ============================================================

function MagneticButton({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const smoothX = useSpring(x, SPRING);
  const smoothY = useSpring(y, SPRING);

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - rect.left - rect.width / 2) * 0.2);
    y.set((event.clientY - rect.top - rect.height / 2) * 0.2);
  }

  return (
    <motion.div
      onPointerMove={handleMove}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      style={{ x: smoothX, y: smoothY }}
      whileTap={{ scale: reduce ? 1 : 0.96 }}
      className="relative inline-flex"
    >
      {children}
    </motion.div>
  );
}

// ============================================================
// 3D ENGINE (plain canvas, no extra dependencies)
// ============================================================

type Vec = [number, number, number];

const SAMPLES = 600;
const TAU = Math.PI * 2;

const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

const normalize = (v: Vec): Vec => {
  const length = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / length, v[1] / length, v[2] / length];
};

/** Infinity curve. The z term lifts one strand over the other. */
const curve = (t: number): Vec => {
  const d = 1 + Math.sin(t) ** 2;
  return [
    Math.cos(t) / d,
    (Math.sin(t) * Math.cos(t) * 1.15) / d,
    Math.sin(t) * 0.22,
  ];
};

/** Precomputed positions and tube frames along the curve. */
const FRAMES = Array.from({ length: SAMPLES }, (_, i) => {
  const t = (i / SAMPLES) * TAU;
  const p = curve(t);
  const a = curve(t - 0.001);
  const b = curve(t + 0.001);
  const tangent = normalize([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
  const n = normalize(cross(tangent, [0, 0, 1]));
  const bn = normalize(cross(tangent, n));
  return { p, n, bn };
});

function InfinitySculpture({ activeRole }: { activeRole: number }) {
  const reduce = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Mutable scene state lives in a ref so animation never re-renders React.
  const scene = useRef({
    yaw: -0.35,
    pitch: -0.25,
    vYaw: 0,
    vPitch: 0,
    hoverX: 0,
    hoverY: 0,
    burst: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    moved: 0,
  });
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    scene.current.burst = reduce ? 0 : 1;
  }, [activeRole, reduce]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const color =
      getComputedStyle(canvas).getPropertyValue("--color-primary").trim() ||
      FALLBACK_PRIMARY;

    // Glow sprite drawn once, then stamped for every particle.
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 32;
    const sctx = sprite.getContext("2d")!;
    sctx.shadowColor = color;
    sctx.shadowBlur = 10;
    sctx.fillStyle = color;
    sctx.beginPath();
    sctx.arc(16, 16, 5, 0, TAU);
    sctx.fill();

    const count = window.innerWidth < 640 ? 1300 : 2600;
    const particles = Array.from({ length: count }, (_, i) => ({
      u: Math.random(),
      angle: Math.random() * TAU,
      radius: 0.035 + Math.random() ** 3 * 0.17,
      speed: 0.015 + Math.random() * 0.02,
      size: 1.5 + Math.random() * 3.5,
      white: i % 14 === 0,
    }));

    const stars = Array.from({ length: 90 }, () => ({
      x: (Math.random() - 0.5) * 3,
      y: (Math.random() - 0.5) * 2.4,
      z: (Math.random() - 0.5) * 2,
    }));

    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let time = 0;
    let previous = performance.now();

    const draw = () => {
      const s = scene.current;
      const yaw = s.yaw + Math.sin(time * 0.35) * 0.45 + s.hoverX * 0.5;
      const pitch = s.pitch + Math.sin(time * 0.27) * 0.18 + s.hoverY * 0.35;
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const scale = Math.min(width * 0.33, height * 0.6);

      // Rotate around Y, then X, then apply perspective.
      const project = (x: number, y: number, z: number) => {
        const x1 = x * cy + z * sy;
        const z1 = -x * sy + z * cy;
        const y1 = y * cp - z1 * sp;
        const z2 = y * sp + z1 * cp;
        const k = 3 / (3 - z2);
        return {
          x: width / 2 + x1 * scale * k,
          y: height / 2 + y1 * scale * k,
          k,
          depth: z2,
        };
      };

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      // Star field
      ctx.fillStyle = "#ffffff";
      for (const star of stars) {
        const q = project(star.x, star.y, star.z);
        ctx.globalAlpha = Math.max(0.05, 0.22 + q.depth * 0.15);
        ctx.fillRect(q.x, q.y, q.k * 1.2, q.k * 1.2);
      }

      // Orbit rings with satellites
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      [
        { r: 1.16, tilt: 1.25, speed: 0.35 },
        { r: 1.26, tilt: -0.95, speed: -0.25 },
      ].forEach((ring) => {
        const point = (a: number) =>
          project(
            Math.cos(a) * ring.r,
            Math.sin(a) * ring.r * Math.cos(ring.tilt),
            Math.sin(a) * ring.r * Math.sin(ring.tilt),
          );
        ctx.globalAlpha = 0.16;
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const q = point((i / 120) * TAU);
          if (i === 0) ctx.moveTo(q.x, q.y);
          else ctx.lineTo(q.x, q.y);
        }
        ctx.stroke();
        const sat = point(time * ring.speed);
        const size = 22 * sat.k;
        ctx.globalAlpha = 1;
        ctx.drawImage(sprite, sat.x - size / 2, sat.y - size / 2, size, size);
      });

      // Wireframe cross-section rings give the tube its solid 3D shape.
      for (let i = 0; i < SAMPLES; i += 12) {
        const f = FRAMES[i];
        ctx.beginPath();
        for (let j = 0; j <= 16; j++) {
          const a = (j / 16) * TAU;
          const c = Math.cos(a) * 0.105;
          const d = Math.sin(a) * 0.105;
          const q = project(
            f.p[0] + f.n[0] * c + f.bn[0] * d,
            f.p[1] + f.n[1] * c + f.bn[1] * d,
            f.p[2] + f.n[2] * c + f.bn[2] * d,
          );
          if (j === 0) ctx.moveTo(q.x, q.y);
          else ctx.lineTo(q.x, q.y);
        }
        ctx.globalAlpha = 0.22;
        ctx.stroke();
      }

      // Twisting strands along the tube surface
      for (let strand = 0; strand < 6; strand++) {
        ctx.beginPath();
        for (let i = 0; i <= SAMPLES; i += 4) {
          const f = FRAMES[i % SAMPLES];
          const a = (strand / 6) * TAU + (i / SAMPLES) * TAU * 3 + time * 0.5;
          const c = Math.cos(a) * 0.105;
          const d = Math.sin(a) * 0.105;
          const q = project(
            f.p[0] + f.n[0] * c + f.bn[0] * d,
            f.p[1] + f.n[1] * c + f.bn[1] * d,
            f.p[2] + f.n[2] * c + f.bn[2] * d,
          );
          if (i === 0) ctx.moveTo(q.x, q.y);
          else ctx.lineTo(q.x, q.y);
        }
        ctx.globalAlpha = 0.38;
        ctx.stroke();
      }

      // Flowing particles
      const burst = Math.sin(s.burst * Math.PI) * s.burst;
      for (const particle of particles) {
        const u = (particle.u + time * particle.speed) % 1;
        const f = FRAMES[Math.floor(u * SAMPLES)];
        const a = particle.angle + time * 0.6;
        const r = particle.radius * (1 + burst * 5);
        const c = Math.cos(a) * r;
        const d = Math.sin(a) * r;
        const q = project(
          f.p[0] + f.n[0] * c + f.bn[0] * d,
          f.p[1] + f.n[1] * c + f.bn[1] * d,
          f.p[2] + f.n[2] * c + f.bn[2] * d,
        );

        // Two bright comets chase each other around the loop.
        const pulse = Math.max(0, Math.cos((u - time * 0.12) * TAU * 2)) ** 14;
        const alpha = Math.min(
          1,
          Math.max(0.08, 0.4 + q.depth * 0.45) + pulse * 0.6,
        );
        const size = particle.size * q.k * (1.4 + pulse * 1.8);

        ctx.globalAlpha = alpha;
        if (particle.white) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(q.x, q.y, size / 4, size / 4);
        } else {
          ctx.drawImage(sprite, q.x - size / 2, q.y - size / 2, size, size);
        }
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    const tick = (now: number) => {
      const delta = Math.min(0.05, Math.max(0, (now - previous) / 1000));
      previous = now;
      time += delta;

      const s = scene.current;
      if (!s.dragging) {
        s.yaw += s.vYaw;
        s.pitch += s.vPitch;
        s.vYaw *= 0.94;
        s.vPitch *= 0.94;
        s.pitch *= 0.99; // ease back toward a readable angle
      }
      s.burst = Math.max(0, s.burst - delta * 0.9);

      draw();
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (reduce) {
        draw();
      } else if (visible) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    // Pause when offscreen to save battery.
    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    viewObserver.observe(canvas);

    redraw.current = () => {
      if (reduce) draw();
    };

    resize();
    start();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      viewObserver.disconnect();
    };
  }, [reduce]);

  function handleDown(event: PointerEvent<HTMLCanvasElement>) {
    const s = scene.current;
    s.dragging = true;
    s.moved = 0;
    s.lastX = event.clientX;
    s.lastY = event.clientY;
    s.vYaw = s.vPitch = 0;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handleMove(event: PointerEvent<HTMLCanvasElement>) {
    const s = scene.current;
    if (s.dragging) {
      const dx = event.clientX - s.lastX;
      const dy = event.clientY - s.lastY;
      s.lastX = event.clientX;
      s.lastY = event.clientY;
      s.moved += Math.abs(dx) + Math.abs(dy);
      s.yaw += dx * 0.008;
      s.pitch += dy * 0.008;
      if (!reduce) {
        s.vYaw = dx * 0.004;
        s.vPitch = dy * 0.004;
      }
    } else if (!reduce && event.pointerType === "mouse") {
      const rect = event.currentTarget.getBoundingClientRect();
      s.hoverX = (event.clientX - rect.left) / rect.width - 0.5;
      s.hoverY = (event.clientY - rect.top) / rect.height - 0.5;
    }
    redraw.current();
  }

  function handleUp() {
    const s = scene.current;
    if (s.dragging && s.moved < 6 && !reduce) s.burst = 1;
    s.dragging = false;
  }

  function handleKey(event: KeyboardEvent<HTMLCanvasElement>) {
    const s = scene.current;
    if (event.key === "ArrowLeft") s.yaw -= 0.2;
    else if (event.key === "ArrowRight") s.yaw += 0.2;
    else if (event.key === "ArrowUp") s.pitch -= 0.2;
    else if (event.key === "ArrowDown") s.pitch += 0.2;
    else if (event.key === "Enter" && !reduce) s.burst = 1;
    else return;
    event.preventDefault();
    redraw.current();
  }

  return (
    <canvas
      ref={canvasRef}
      tabIndex={0}
      role="img"
      aria-label="Interactive 3D infinity sculpture. Use arrow keys to rotate and Enter to pulse."
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={() => {
        scene.current.dragging = false;
      }}
      onPointerLeave={() => {
        scene.current.hoverX = 0;
        scene.current.hoverY = 0;
      }}
      onKeyDown={handleKey}
      className="
        block h-[320px] w-full touch-pan-y cursor-grab select-none
        rounded-3xl active:cursor-grabbing
        focus-visible:outline-2 focus-visible:outline-primary
        sm:h-[430px] lg:h-[540px]
      "
    />
  );
}

// ============================================================
// 3D FLIP-IN HEADING LINE
// ============================================================

function FlipLine({
  text,
  delay,
  className = "",
}: {
  text: string;
  delay: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  let index = 0;

  return (
    <motion.span
      aria-hidden="true"
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true }}
      className={`block [perspective:700px] ${className}`}
    >
      {text.split(" ").map((word, w) => (
        <span key={w} className="mr-[0.22em] inline-block whitespace-nowrap">
          {Array.from(word).map((char) => {
            const i = index++;
            return (
              <motion.span
                key={i}
                variants={{
                  hidden: { opacity: 0, rotateX: -100, y: 40 },
                  show: { opacity: 1, rotateX: 0, y: 0 },
                }}
                transition={{
                  duration: reduce ? 0 : 0.7,
                  delay: reduce ? 0 : delay + i * 0.035,
                  ease: EASE,
                }}
                whileHover={reduce ? undefined : { y: -8, rotateY: 25 }}
                className="inline-block origin-bottom"
              >
                {char}
              </motion.span>
            );
          })}
        </span>
      ))}
    </motion.span>
  );
}

// ============================================================
// MAIN CTA COMPONENT
// ============================================================

export default function CTA() {
  const reduce = useReducedMotion();
  const [activeRole, setActiveRole] = useState(0);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, SPRING);
  const smoothY = useSpring(mouseY, SPRING);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [4, -4]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-4, 4]);
  const glowX = useTransform(smoothX, [-0.5, 0.5], [0, 100]);
  const glowY = useTransform(smoothY, [-0.5, 0.5], [0, 100]);
  const spotlight = useMotionTemplate`radial-gradient(600px circle at ${glowX}% ${glowY}%, color-mix(in srgb, var(--color-primary) 12%, transparent), transparent 70%)`;

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set((event.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  return (
    <section
      id="career-cta"
      className="relative isolate w-full overflow-hidden section-space"
    >
      {/* Drifting aurora */}
      {["left-[5%] top-[10%]", "right-[5%] bottom-[5%]"].map((position, i) => (
        <motion.div
          key={position}
          aria-hidden="true"
          animate={
            reduce ? undefined : { x: [0, i ? -80 : 80, 0], y: [0, 40, 0] }
          }
          transition={{ duration: 12 + i * 4, repeat: Infinity }}
          className={`pointer-events-none absolute -z-10 size-[420px] rounded-full bg-primary/[0.07] blur-[130px] ${position}`}
        />
      ))}

      <div className="mx-auto max-w-[1450px] px-4 sm:px-10 lg:px-16 xl:px-24">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: reduce ? 0 : 0.9, ease: EASE }}
        >
          <div className="[perspective:1600px]">
            <motion.div
              onPointerMove={handleMove}
              onPointerLeave={() => {
                mouseX.set(0);
                mouseY.set(0);
              }}
              style={{ rotateX, rotateY }}
              className="relative [transform-style:preserve-3d]"
            >
              {/* Background shell. Kept separate so the content can float in 3D. */}
              <div
                aria-hidden="true"
                className="
                  absolute inset-0 overflow-hidden rounded-[32px]
                  border border-white/10 bg-surface/80
                  shadow-[0_50px_100px_-30px_#000000cc]
                  sm:rounded-[40px]
                "
              >
                <motion.div
                  style={{ background: spotlight }}
                  className="absolute inset-0"
                />

                {/* Moving perspective floor */}
                <div className="absolute inset-x-0 bottom-0 h-1/2 [mask-image:linear-gradient(transparent,black)] [perspective:400px]">
                  <motion.div
                    animate={
                      reduce
                        ? undefined
                        : { backgroundPositionY: ["0px", "48px"] }
                    }
                    transition={{
                      duration: 2.4,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="
                      absolute -inset-x-1/2 bottom-0 h-[200%] origin-bottom
                      [transform:rotateX(62deg)]
                      bg-[linear-gradient(color-mix(in_srgb,var(--color-primary)_18%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--color-primary)_18%,transparent)_1px,transparent_1px)]
                      [background-size:48px_48px]
                    "
                  />
                </div>

                <div className="absolute inset-x-[15%] top-0 h-px bg-linear-to-r from-transparent via-primary to-transparent" />
              </div>

              {/* Corner markers */}
              <div
                aria-hidden="true"
                style={{ transform: "translateZ(45px)" }}
                className="pointer-events-none absolute inset-5"
              >
                <span className="absolute left-0 top-0 size-6 border-l border-t border-primary/50" />
                <span className="absolute right-0 top-0 size-6 border-r border-t border-primary/50" />
                <span className="absolute bottom-0 left-0 size-6 border-b border-l border-primary/50" />
                <span className="absolute bottom-0 right-0 size-6 border-b border-r border-primary/50" />
              </div>

              <div
                className="
                  relative grid items-center gap-8 px-6 py-12
                  [transform-style:preserve-3d]
                  sm:px-12 sm:py-16
                  lg:grid-cols-[1.15fr_0.85fr]
                "
              >
                {/* ============ LEFT: CONTENT ============ */}
                <div
                  style={{ transform: "translateZ(35px)" }}
                  className="flex min-w-0 flex-col items-center text-center lg:items-start lg:text-left"
                >
                  <div className="inline-flex items-center gap-3 rounded-full border border-primary/25 bg-primary/[0.07] px-4 py-2.5">
                    <span className="relative flex size-2">
                      <span className="absolute size-full animate-ping rounded-full bg-primary opacity-60 motion-reduce:animate-none" />
                      <span className="relative size-2 rounded-full bg-primary shadow-[0_0_10px_var(--color-primary)]" />
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary">
                      Open to Opportunities
                    </span>
                  </div>

                  <div className="mt-8 flex items-center gap-2 text-primary">
                    <Sparkles size={15} />
                    <span className="font-mono text-[10px] uppercase tracking-[0.25em]">
                      The Next Chapter
                    </span>
                  </div>

                  <h2
                    aria-label="Ready to Build. Eager to Grow."
                    className="mt-5 text-[clamp(2.5rem,4.8vw,4.8rem)] font-black leading-[1.02] tracking-[-0.055em] text-foreground"
                  >
                    <FlipLine text="Ready to Build." delay={0.1} />
                    <FlipLine
                      text="Eager to Grow."
                      delay={0.5}
                      className="text-primary [text-shadow:0_0_40px_color-mix(in_srgb,var(--color-primary)_45%,transparent)]"
                    />
                  </h2>

                  <p className="mt-6 max-w-xl text-sm leading-[1.85] text-muted sm:text-lg">
                    I'm looking for internships and entry-level software
                    development opportunities where I can contribute my skills,
                    embrace new challenges, and grow alongside passionate teams.
                  </p>

                  {/* Interactive role selector */}
                  <div className="mt-7 flex flex-wrap justify-center gap-2 lg:justify-start">
                    {ROLES.map((role, i) => (
                      <button
                        key={role.label}
                        type="button"
                        aria-pressed={activeRole === i}
                        onClick={() => setActiveRole(i)}
                        className={`relative cursor-pointer rounded-full border px-4 py-2 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
                          activeRole === i
                            ? "border-primary text-background"
                            : "border-white/10 bg-white/[0.03] text-muted hover:border-primary/40 hover:text-primary"
                        }`}
                      >
                        {activeRole === i && (
                          <motion.span
                            layoutId="cta-role-pill"
                            className="absolute inset-0 rounded-full bg-primary"
                            transition={{
                              type: "spring",
                              stiffness: 350,
                              damping: 30,
                            }}
                          />
                        )}
                        <span className="relative">{role.label}</span>
                      </button>
                    ))}
                  </div>

                  <div aria-live="polite" className="mt-4 min-h-[3rem]">
                    <AnimatePresence mode="wait">
                      <motion.p
                        key={activeRole}
                        initial={{ opacity: 0, y: reduce ? 0 : 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: reduce ? 0 : -8 }}
                        transition={{ duration: reduce ? 0 : 0.25 }}
                        className="border-l-2 border-primary/50 pl-3 text-left text-sm text-muted"
                      >
                        {ROLES[activeRole].caption}
                      </motion.p>
                    </AnimatePresence>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
                    <MagneticButton>
                      <Link
                        to="/contact"
                        className="group/button relative inline-flex items-center gap-4 overflow-hidden rounded-full bg-primary px-7 py-4 text-sm font-black text-background shadow-[0_0_35px_color-mix(in_srgb,var(--color-primary)_35%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                      >
                        <span className="pointer-events-none absolute inset-0 -translate-x-full skew-x-12 bg-linear-to-r from-transparent via-white/60 to-transparent transition-transform duration-700 group-hover/button:translate-x-full motion-reduce:transition-none" />
                        <span className="relative">Get in Touch</span>
                        <span className="relative flex size-7 items-center justify-center rounded-full bg-black/10 transition-transform group-hover/button:rotate-45">
                          <ArrowUpRight size={17} strokeWidth={2.5} />
                        </span>
                      </Link>
                    </MagneticButton>

                    <MagneticButton>
                      <a
                        href={getResumeUrl()}
                        download
                        className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.04] px-7 py-4 text-sm font-bold text-foreground transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                      >
                        <Download size={18} />
                        Download Resume
                      </a>
                    </MagneticButton>
                  </div>
                  {import.meta.env.DEV && <ResumeEditor />}
                </div>

                {/* ============ RIGHT: 3D SCULPTURE ============ */}
                <div
                  style={{ transform: "translateZ(70px)" }}
                  className="relative min-w-0"
                >
                  <InfinitySculpture activeRole={activeRole} />

                  <div className="pointer-events-none flex flex-col items-center gap-2">
                    <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-muted">
                      Infinite Possibilities
                    </span>
                    <span className="flex items-center gap-2 text-[11px] text-primary/80">
                      <Move3d size={14} />
                      Drag to rotate · Tap to pulse
                    </span>
                  </div>
                </div>
              </div>

              {/* Signature */}
              <div
                style={{ transform: "translateZ(25px)" }}
                className="relative mx-6 flex items-center justify-center gap-4 border-t border-white/[0.07] pb-10 pt-7 text-center sm:mx-12"
              >
                <span className="h-px w-8 bg-primary/30" />
                <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
                  Curiosity Today. Innovation Tomorrow.
                </span>
                <span className="h-px w-8 bg-primary/30" />
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
