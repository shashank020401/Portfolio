import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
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
  ArrowDown,
  ArrowUpRight,
  Braces,
  Code2,
  Cpu,
  Database,
  Fingerprint,
  GraduationCap,
  MapPin,
  MousePointer2,
  RotateCw,
  ScanLine,
  Sparkles,
  Terminal,
  UserRound,
} from "lucide-react";

import { Link } from "react-router-dom";

// ============================================================
// CONSTANTS  (edit the content here)
// ============================================================

const EASE = [0.22, 1, 0.36, 1] as const;

const SPRING = { stiffness: 110, damping: 20, mass: 0.8 };

const profile = {
  name: "Punna Shashank",
  role: "Full Stack Developer",
  location: "Hyderabad, India",
  image: "/images/profile.webp",
};

const roles = [
  "Full Stack Developer",
  "AI Enthusiast",
  "Problem Solver",
  "Continuous Learner",
];

/** Chips that orbit the card in real 3D. Swap in your own stack. */
const orbitItems = [
  { icon: Code2, label: "React" },
  { icon: Braces, label: "TypeScript" },
  { icon: Terminal, label: "Node.js" },
  { icon: Cpu, label: "AI / ML" },
  { icon: Database, label: "Databases" },
  { icon: Sparkles, label: "Tailwind" },
];

/** Shown on the back of the card. */
const dossier = [
  { label: "Name", value: profile.name },
  { label: "Role", value: profile.role },
  { label: "Focus", value: "Web applications" },
  { label: "Interest", value: "Artificial Intelligence" },
  { label: "Based in", value: profile.location },
  { label: "Status", value: "Open to work" },
];

const toolkit = ["React", "TypeScript", "Node.js", "Tailwind", "REST APIs", "SQL"];

// ============================================================
// PARTICLE FIELD  (canvas network that reacts to the cursor)
// ============================================================

function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    type Particle = { x: number; y: number; vx: number; vy: number; r: number };

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mouse = { x: -9999, y: -9999 };
    let particles: Particle[] = [];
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

      const count = Math.min(95, Math.floor((w * h) / 15000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.4 + 0.5,
      }));
    };

    const onMove = (e: globalThis.PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const LINK = 130;
    const MOUSE_LINK = 190;

    const frame = () => {
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!reduce) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;

          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const d = Math.hypot(dx, dy);
          if (d < 120 && d > 0) {
            p.x += (dx / d) * 0.9;
            p.y += (dy / d) * 0.9;
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(194,245,39,0.55)";
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < LINK) {
            ctx.strokeStyle = `rgba(194,245,39,${(1 - d / LINK) * 0.16})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (md < MOUSE_LINK) {
          ctx.strokeStyle = `rgba(194,245,39,${(1 - md / MOUSE_LINK) * 0.45})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }

      if (!reduce) raf = requestAnimationFrame(frame);
    };

    resize();
    frame();

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, [reduce]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 size-full opacity-70"
    />
  );
}

// ============================================================
// TEXT HELPERS
// ============================================================

function useScramble(text: string) {
  const [output, setOutput] = useState(text);
  const reduce = useReducedMotion();
  const raf = useRef(0);

  const run = useCallback(() => {
    if (reduce) {
      setOutput(text);
      return;
    }

    const glyphs = "!<>-_\\/[]{}=+*^?#01";
    const duration = 950;
    const start = performance.now();
    cancelAnimationFrame(raf.current);

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);

      setOutput(
        text
          .split("")
          .map((char, i) => {
            if (char === " ") return " ";
            if (i < progress * text.length) return char;
            return glyphs[Math.floor(Math.random() * glyphs.length)];
          })
          .join(""),
      );

      if (progress < 1) raf.current = requestAnimationFrame(tick);
    };

    raf.current = requestAnimationFrame(tick);
  }, [text, reduce]);

  useEffect(() => {
    const id = window.setTimeout(run, 800);
    return () => {
      window.clearTimeout(id);
      cancelAnimationFrame(raf.current);
    };
  }, [run]);

  return [output, run] as const;
}

function ScrambleName({ text }: { text: string }) {
  const [output, rerun] = useScramble(text);

  return (
    <span
      aria-label={text}
      onPointerEnter={rerun}
      className="cursor-default text-primary"
    >
      <span aria-hidden="true">{output}.</span>
    </span>
  );
}

function RoleRotator() {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % roles.length),
      2600,
    );
    return () => window.clearInterval(id);
  }, [reduce]);

  return (
    <span className="relative inline-flex h-5 items-center overflow-hidden font-mono text-xs text-muted sm:text-sm">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={roles[index]}
          initial={reduce ? false : { y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduce ? undefined : { y: -16, opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="block whitespace-nowrap"
        >
          {roles[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function RevealLine({
  text,
  delay = 0,
  className = "",
}: {
  text: string;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <span className="block overflow-hidden pb-2">
      <motion.span
        initial={reduce ? false : { y: "110%", opacity: 0 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{
          duration: reduce ? 0 : 0.9,
          delay: reduce ? 0 : delay,
          ease: EASE,
        }}
        className={`block ${className}`}
      >
        {text}
      </motion.span>
    </span>
  );
}

// ============================================================
// MAGNETIC WRAPPER  (buttons lean toward the cursor)
// ============================================================

function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const x = useSpring(0, { stiffness: 220, damping: 16, mass: 0.4 });
  const y = useSpring(0, { stiffness: 220, damping: 16, mass: 0.4 });

  function onMove(e: PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.3);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.35);
  }

  function onLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ x, y }}
      className="inline-block"
    >
      {children}
    </motion.div>
  );
}

// ============================================================
// 3D BUILDING BLOCKS
// ============================================================

/** A flat element pushed forward/backward in 3D space. */
function Layer({
  z,
  className = "",
  style,
  children,
}: {
  z: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <div
      className={`absolute ${className}`}
      style={{
        transform: `translateZ(${z}px)`,
        transformStyle: "preserve-3d",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function OrbitChip({
  angle,
  phase,
  radius,
  icon: Icon,
  label,
}: {
  angle: MotionValue<number>;
  phase: number;
  radius: number;
  icon: typeof Code2;
  label: string;
}) {
  const rad = (a: number) => ((a + phase) * Math.PI) / 180;

  const x = useTransform(angle, (a) => Math.sin(rad(a)) * radius);
  const z = useTransform(angle, (a) => Math.cos(rad(a)) * radius);
  const y = useTransform(angle, (a) => Math.cos(rad(a)) * -radius * 0.14);
  const depth = useTransform(angle, (a) => (Math.cos(rad(a)) + 1) / 2);
  const opacity = useTransform(depth, (d) => 0.3 + d * 0.7);
  const scale = useTransform(depth, (d) => 0.78 + d * 0.32);

  return (
    <motion.div
      style={{ x, y, z, opacity, scale }}
      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
    >
      <div className="flex items-center gap-2 rounded-full border border-primary/25 bg-surface px-3 py-2 shadow-[0_10px_30px_#00000080]">
        <Icon size={14} className="text-primary" strokeWidth={1.8} />
        <span className="font-mono text-[10px] tracking-wide text-foreground">
          {label}
        </span>
      </div>
    </motion.div>
  );
}

function OrbitChips({ angle }: { angle: MotionValue<number> }) {
  const [radius, setRadius] = useState(235);

  useEffect(() => {
    const update = () => setRadius(window.innerWidth < 640 ? 0 : 235);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  if (radius === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{ transformStyle: "preserve-3d" }}
    >
      {orbitItems.map((item, i) => (
        <OrbitChip
          key={`${item.label}-${radius}`}
          angle={angle}
          phase={(360 / orbitItems.length) * i}
          radius={radius}
          icon={item.icon}
          label={item.label}
        />
      ))}
    </div>
  );
}

function FloatingBadge({
  icon: Icon,
  label,
  value,
  z,
  delay = 0,
  className = "",
}: {
  icon: typeof Code2;
  label: string;
  value: string;
  z: number;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <div
      className={`absolute hidden sm:block ${className}`}
      style={{ transform: `translateZ(${z}px)` }}
    >
      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: reduce ? 0 : delay, ease: EASE }}
      >
        <motion.div
          animate={reduce ? { y: 0 } : { y: [0, -10, 0] }}
          transition={{
            duration: 4.5,
            delay,
            repeat: reduce ? 0 : Infinity,
            ease: "easeInOut",
          }}
          className="flex items-center gap-3 rounded-2xl border border-primary/20 bg-surface p-3 shadow-[0_20px_50px_#00000080]"
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
            <Icon size={19} strokeWidth={1.6} />
          </div>

          <div>
            <p className="font-mono text-[8px] uppercase tracking-widest text-muted">
              {label}
            </p>
            <p className="mt-1 text-xs font-bold text-foreground">{value}</p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

// ============================================================
// BACKDROP FOR THE 3D SCENE
// ============================================================

function SceneBackdrop() {
  const reduce = useReducedMotion();

  const fade =
    "radial-gradient(ellipse at center, black 20%, transparent 70%)";

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {/* Perspective floor grid */}
      <div
        className="absolute inset-x-0 bottom-[3%] h-[36%]"
        style={{
          transform: "perspective(520px) rotateX(64deg)",
          maskImage: fade,
          WebkitMaskImage: fade,
        }}
      >
        <motion.div
          className="size-full"
          style={{
            backgroundImage:
              "linear-gradient(rgba(194,245,39,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(194,245,39,.35) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
          animate={reduce ? undefined : { backgroundPositionY: ["0px", "44px"] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
        />
      </div>

      {/* Flat orbit rings */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          animate={{ rotate: reduce ? 0 : 360 }}
          transition={{ duration: 50, repeat: reduce ? 0 : Infinity, ease: "linear" }}
          className="absolute aspect-square w-[94%] rounded-full border border-dashed border-primary/15"
        >
          <span className="absolute left-1/2 top-0 size-2 rounded-full bg-primary shadow-[0_0_20px_#C2F527]" />
        </motion.div>

        <motion.div
          animate={{ rotate: reduce ? 0 : -360 }}
          transition={{ duration: 34, repeat: reduce ? 0 : Infinity, ease: "linear" }}
          className="absolute aspect-square w-[80%] rounded-full border border-white/10"
        >
          <span className="absolute right-0 top-1/2 size-2 rounded-full bg-primary shadow-[0_0_15px_#C2F527]" />
        </motion.div>

        <div className="absolute size-[60%] rounded-full bg-primary/[0.08] blur-[100px]" />
      </div>
    </div>
  );
}

// ============================================================
// THE 3D SCENE  (tilting, flippable, layered identity card)
// ============================================================

function Scene3D() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const active = useRef(false);
  const reduce = useReducedMotion();

  const [imageError, setImageError] = useState(false);
  const [flipped, setFlipped] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const smoothX = useSpring(mouseX, SPRING);
  const smoothY = useSpring(mouseY, SPRING);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [16, -16]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-22, 22]);

  const shadowX = useTransform(smoothX, [-0.5, 0.5], [40, -40]);
  const shadowScale = useTransform(smoothY, [-0.5, 0.5], [1.1, 0.88]);

  const spotlight = useTransform(
    [glowX, glowY],
    ([x, y]: number[]) =>
      `radial-gradient(360px circle at ${x}% ${y}%, rgba(194,245,39,0.18), transparent 70%)`,
  );

  const foilPosition = useTransform(
    [glowX, glowY],
    ([x, y]: number[]) => `${x}% ${y}%`,
  );

  // Orbit angle shared by all chips
  const angle = useMotionValue(0);

  useEffect(() => {
    if (reduce) {
      angle.set(0);
      return;
    }
    const controls = animate(angle, 360, {
      duration: 38,
      repeat: Infinity,
      ease: "linear",
    });
    return () => controls.stop();
  }, [angle, reduce]);

  // Idle drift so the scene always feels alive, even without a cursor
  useEffect(() => {
    if (reduce) return;
    let raf = 0;

    const loop = (t: number) => {
      if (!active.current) {
        const x = Math.sin(t / 1700) * 0.28;
        const y = Math.cos(t / 2300) * 0.18;
        mouseX.set(x);
        mouseY.set(y);
        glowX.set(50 + x * 100);
        glowY.set(50 + y * 100);
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduce, mouseX, mouseY, glowX, glowY]);

  function handleMove(e: PointerEvent<HTMLDivElement>) {
    if (!sceneRef.current || reduce) return;
    active.current = true;

    const rect = sceneRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    mouseX.set(x - 0.5);
    mouseY.set(y - 0.5);
    glowX.set(x * 100);
    glowY.set(y * 100);
  }

  function handleLeave() {
    active.current = false;
  }

  function toggleFlip() {
    setFlipped((f) => !f);
  }

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleFlip();
    }
  }

  const faceBase: CSSProperties = {
    transformStyle: "preserve-3d",
    backfaceVisibility: "hidden",
    WebkitBackfaceVisibility: "hidden",
  };

  return (
    <div
      ref={sceneRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="relative h-[560px] w-full max-w-[640px] sm:h-[680px]"
      style={{ perspective: 1500, touchAction: "pan-y" }}
    >
      <SceneBackdrop />

      {/* Ground shadow */}
      <motion.div
        aria-hidden="true"
        style={{ x: shadowX, scale: shadowScale }}
        className="pointer-events-none absolute bottom-[9%] left-1/2 h-8 w-[55%] -translate-x-1/2 rounded-[100%] bg-black/70 blur-xl"
      />

      {/* Tilt group: everything inside rotates together */}
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="absolute inset-0 flex items-center justify-center"
      >
        {/* Deep ring behind the card for parallax */}
        <motion.div
          aria-hidden="true"
          animate={{ rotate: reduce ? 0 : 360 }}
          transition={{ duration: 60, repeat: reduce ? 0 : Infinity, ease: "linear" }}
          className="absolute aspect-square w-[78%] rounded-full border border-primary/20"
          style={{ transform: "translateZ(-90px)" }}
        >
          <span className="absolute left-0 top-1/2 size-2.5 rounded-full bg-primary shadow-[0_0_25px_#C2F527]" />
        </motion.div>

        <OrbitChips angle={angle} />

        {/* Card wrapper */}
        <div
          role="button"
          tabIndex={0}
          aria-pressed={flipped}
          aria-label={
            flipped
              ? "Developer card, showing details. Activate to flip back."
              : "Developer card. Activate to flip and see details."
          }
          onClick={toggleFlip}
          onKeyDown={onKey}
          className="relative h-[430px] w-[300px] cursor-pointer rounded-[30px] outline-none focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-primary sm:h-[480px] sm:w-[335px]"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Flip container */}
          <motion.div
            className="absolute inset-0"
            style={{ transformStyle: "preserve-3d" }}
            initial={false}
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={
              reduce
                ? { duration: 0 }
                : { type: "spring", stiffness: 70, damping: 13, mass: 0.9 }
            }
          >
            {/* Extruded plates give the card physical thickness */}
            {[-7, -14, -21].map((z, i) => (
              <div
                key={z}
                aria-hidden="true"
                className="absolute inset-0 rounded-[30px] border border-primary/15 bg-surface"
                style={{
                  transform: `translateZ(${z}px)`,
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  opacity: 0.7 - i * 0.15,
                }}
              />
            ))}

            {/* ================= FRONT ================= */}
            <div
              className="absolute inset-0 rounded-[30px] border border-primary/30 bg-linear-to-br from-surface via-surface to-background shadow-[0_40px_120px_#00000090]"
              style={faceBase}
            >
              {/* Cursor light */}
              <motion.div
                aria-hidden="true"
                style={{ background: spotlight }}
                className="pointer-events-none absolute inset-0 rounded-[30px]"
              />

              {/* Header */}
              <Layer
                z={30}
                className="inset-x-4 top-4 flex items-center justify-between px-1"
              >
                <div className="flex items-center gap-2">
                  <Fingerprint size={17} className="text-primary" />
                  <span className="font-mono text-[9px] uppercase tracking-widest text-muted">
                    Developer Identity
                  </span>
                </div>

                <span className="rounded-full border border-primary/20 bg-primary/5 px-2 py-1 font-mono text-[8px] text-primary">
                  ID / 001
                </span>
              </Layer>

              {/* Photograph */}
              <Layer
                z={18}
                className="inset-x-4 bottom-[68px] top-14 overflow-hidden rounded-[22px] border border-white/10 bg-background"
              >
                {imageError ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-linear-to-br from-surface to-background">
                    <div className="flex size-24 items-center justify-center rounded-full border border-primary/20 bg-primary/5 text-primary">
                      <UserRound size={45} strokeWidth={1.2} />
                    </div>
                    <span className="text-5xl font-black tracking-tighter text-primary">
                      SP.
                    </span>
                  </div>
                ) : (
                  <img
                    src={profile.image}
                    alt={profile.name}
                    draggable={false}
                    onError={() => setImageError(true)}
                    className="absolute inset-0 size-full object-cover object-center"
                  />
                )}

                {/* Cinematic gradient */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/90 via-transparent to-black/20"
                />

                {/* Scan lines */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(#C2F52708_1px,transparent_1px)] bg-size-[100%_5px] opacity-40"
                />

                {/* Holographic foil that slides with the cursor */}
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-60"
                  style={{
                    backgroundImage:
                      "linear-gradient(115deg, transparent 25%, rgba(194,245,39,.35) 38%, rgba(90,220,255,.28) 48%, rgba(190,120,255,.25) 58%, transparent 72%)",
                    backgroundSize: "250% 250%",
                    backgroundPosition: foilPosition,
                    mixBlendMode: "color-dodge",
                  }}
                />

                {/* Scanner beam */}
                <motion.div
                  aria-hidden="true"
                  animate={{ top: reduce ? "50%" : ["0%", "100%", "0%"] }}
                  transition={{
                    duration: 7,
                    repeat: reduce ? 0 : Infinity,
                    ease: "linear",
                  }}
                  className="pointer-events-none absolute inset-x-0 h-px bg-linear-to-r from-transparent via-primary/80 to-transparent shadow-[0_0_20px_#C2F527]"
                />

                {/* Corner brackets */}
                <span className="absolute left-4 top-4 size-5 border-l border-t border-primary/60" />
                <span className="absolute right-4 top-4 size-5 border-r border-t border-primary/60" />
                <span className="absolute bottom-4 left-4 size-5 border-b border-l border-primary/60" />
                <span className="absolute bottom-4 right-4 size-5 border-b border-r border-primary/60" />
              </Layer>

              {/* Name floats well above the photo */}
              <Layer z={75} className="inset-x-8 bottom-[92px]">
                <div className="flex items-center gap-2">
                  <ScanLine size={14} className="text-primary" />
                  <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-primary">
                    Personal Profile
                  </span>
                </div>

                <h3 className="mt-2 text-xl font-black tracking-tight text-white drop-shadow-[0_4px_12px_#000] sm:text-2xl">
                  {profile.name}
                </h3>

                <p className="mt-1 text-xs text-white/75">{profile.role}</p>
              </Layer>

              {/* Footer */}
              <Layer
                z={40}
                className="inset-x-4 bottom-4 flex items-center justify-between px-2"
              >
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-primary shadow-[0_0_12px_#C2F527]" />
                  <span className="font-mono text-[9px] uppercase tracking-wider text-primary">
                    Open to Work
                  </span>
                </div>

                <span className="flex items-center gap-1.5 font-mono text-[9px] text-muted">
                  <RotateCw size={12} />
                  Flip
                </span>
              </Layer>
            </div>

            {/* ================= BACK ================= */}
            <div
              className="absolute inset-0 rounded-[30px] border border-primary/30 bg-linear-to-br from-surface via-background to-surface shadow-[0_40px_120px_#00000090]"
              style={{ ...faceBase, transform: "rotateY(180deg)" }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[30px] bg-[linear-gradient(#C2F52706_1px,transparent_1px),linear-gradient(90deg,#C2F52706_1px,transparent_1px)] bg-size-[24px_24px]"
              />

              <Layer
                z={30}
                className="inset-x-5 top-5 flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <Braces size={17} className="text-primary" />
                  <span className="font-mono text-[9px] uppercase tracking-widest text-muted">
                    Details
                  </span>
                </div>

                <span className="rounded-full border border-primary/20 bg-primary/5 px-2 py-1 font-mono text-[8px] text-primary">
                  ID / 001
                </span>
              </Layer>

              <Layer z={45} className="inset-x-5 top-16">
                <dl>
                  {dossier.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-baseline justify-between gap-4 border-b border-white/[0.07] py-2.5"
                    >
                      <dt className="font-mono text-[9px] uppercase tracking-widest text-muted">
                        {row.label}
                      </dt>
                      <dd className="text-right text-xs font-semibold text-foreground">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Layer>

              <Layer z={70} className="inset-x-5 bottom-14">
                <p className="mb-3 font-mono text-[9px] uppercase tracking-widest text-primary">
                  Toolkit
                </p>

                <div className="flex flex-wrap gap-2">
                  {toolkit.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 font-mono text-[10px] text-foreground"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </Layer>

              <Layer
                z={30}
                className="inset-x-5 bottom-5 flex items-center justify-end"
              >
                <span className="flex items-center gap-1.5 font-mono text-[9px] text-muted">
                  <RotateCw size={12} />
                  Flip back
                </span>
              </Layer>
            </div>
          </motion.div>

          {/* Badges float in front of the card, outside the flip */}
          <FloatingBadge
            icon={Code2}
            label="Specialization"
            value="Full Stack"
            z={130}
            delay={0.5}
            className="-left-24 top-[16%]"
          />

          <FloatingBadge
            icon={Cpu}
            label="Interest"
            value="Artificial Intelligence"
            z={160}
            delay={0.8}
            className="-right-28 top-[48%]"
          />

          <FloatingBadge
            icon={GraduationCap}
            label="Career Stage"
            value="Fresher"
            z={110}
            delay={1}
            className="-left-16 bottom-[6%]"
          />
        </div>
      </motion.div>

      {/* Interaction hint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap font-mono text-[9px] uppercase tracking-widest text-muted"
      >
        <MousePointer2 size={12} className="text-primary" />
        Move to tilt · Click to flip
      </div>
    </div>
  );
}

// ============================================================
// MAIN ABOUT HERO
// ============================================================

export default function AboutHero() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  function handleSectionMove(e: PointerEvent<HTMLElement>) {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }

  return (
    <section
      ref={sectionRef}
      id="about-hero"
      onPointerMove={handleSectionMove}
      style={{ "--mx": "70%", "--my": "40%" } as CSSProperties}
      className="relative isolate flex min-h-[calc(100svh-96px)] w-full items-center overflow-hidden py-12 sm:py-16 lg:py-20"
    >
      {/* Particle network */}
      <ParticleField />

      {/* Technical grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(#ffffff04_1px,transparent_1px),linear-gradient(90deg,#ffffff04_1px,transparent_1px)] bg-size-[60px_60px] mask-[radial-gradient(ellipse_at_center,black,transparent_80%)]"
      />

      {/* Cursor spotlight across the whole section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(600px circle at var(--mx) var(--my), rgba(194,245,39,0.07), transparent 60%)",
        }}
      />

      <div className="relative mx-auto w-full max-w-[1450px] px-6 sm:px-10 lg:px-16 xl:px-24">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          {/* ============== LEFT: INTRODUCTION ============== */}
          <div className="relative z-20">
            <motion.div
              initial={reduce ? false : { opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: reduce ? 0 : 0.7 }}
              className="mb-8 inline-flex items-center gap-3 rounded-full border border-primary/20 bg-primary/5 px-4 py-2.5 backdrop-blur-xl"
            >
              <Fingerprint size={17} className="text-primary" />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                About Me / 01
              </span>
            </motion.div>

            <h1 className="font-display text-[clamp(3rem,6.2vw,6.8rem)] font-bold leading-[0.95] tracking-[-0.065em] text-foreground">
              <RevealLine text="Beyond the" delay={0.1} />
              <RevealLine text="Code." delay={0.2} className="text-primary" />
              <RevealLine text="Meet the" delay={0.3} />
              <RevealLine
                text="Developer."
                delay={0.4}
                className="text-primary"
              />
            </h1>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0 : 0.7,
                delay: reduce ? 0 : 0.5,
              }}
              className="mt-6"
            >
              <p className="text-xl font-semibold text-foreground">
                Hey, I'm <ScrambleName text={profile.name} />
              </p>

              <div className="mt-3 flex items-center gap-3">
                <Terminal size={16} className="text-primary" />
                <RoleRotator />
              </div>
            </motion.div>

            <motion.p
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0 : 0.8,
                delay: reduce ? 0 : 0.6,
              }}
              className="mt-6 max-w-xl text-sm leading-[1.9] text-muted sm:text-base"
            >
              I'm an aspiring full-stack developer driven by curiosity,
              creativity, and a passion for technology. I enjoy transforming
              ideas into responsive web applications, exploring AI-powered
              solutions, and continuously improving my skills through hands-on
              projects.
            </motion.p>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0 : 0.7,
                delay: reduce ? 0 : 0.7,
              }}
              className="mt-7 flex flex-wrap gap-3"
            >
              {[
                { icon: MapPin, label: profile.location },
                { icon: GraduationCap, label: "Fresher" },
                { icon: Sparkles, label: "Continuous Learner" },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-2 rounded-full border border-white/10 bg-surface/60 px-3.5 py-2 text-xs text-muted backdrop-blur-xl transition-colors hover:border-primary/30 hover:text-foreground"
                >
                  <Icon size={14} className="text-primary" />
                  {label}
                </div>
              ))}
            </motion.div>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0 : 0.7,
                delay: reduce ? 0 : 0.8,
              }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <Magnetic>
                <motion.a
                  href="#personal-profile"
                  whileHover={reduce ? undefined : { scale: 1.03 }}
                  whileTap={{ scale: reduce ? 1 : 0.96 }}
                  className="group inline-flex items-center gap-3 rounded-full bg-primary px-6 py-4 text-sm font-bold text-background shadow-[0_0_25px_#C2F52720] transition-shadow duration-300 hover:shadow-[0_0_45px_#C2F52750] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                >
                  Discover My Journey
                  <ArrowDown
                    size={17}
                    className="transition-transform group-hover:translate-y-1 motion-reduce:transition-none"
                  />
                </motion.a>
              </Magnetic>

              <Magnetic>
                <Link
                  to="/contact"
                  className="group inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.035] px-6 py-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                >
                  Let's Connect
                  <ArrowUpRight
                    size={17}
                    className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>
              </Magnetic>
            </motion.div>
          </div>

          {/* ============== RIGHT: 3D SCENE ============== */}
          <div className="relative flex min-w-0 items-center justify-center">
            <Scene3D />
          </div>
        </div>

        {/* Bottom signature */}
        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: reduce ? 0 : 0.8,
            delay: reduce ? 0 : 1,
          }}
          className="mt-12 flex items-center justify-between gap-4 border-t border-white/[0.08] pt-6 lg:mt-16"
        >
          <div className="flex items-center gap-3">
            <span className="h-px w-6 bg-primary/50" />
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
              Curiosity Meets Technology
            </span>
          </div>

          <span className="hidden font-mono text-[9px] uppercase tracking-[0.2em] text-primary sm:block">
            Always Learning. Always Building.
          </span>
        </motion.div>
      </div>
    </section>
  );
}