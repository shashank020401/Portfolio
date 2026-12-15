import useProjects from "../hooks/useProjects";
import { loadCertifications } from "../data/certifications";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type PointerEvent,
} from "react";

import {
  animate,
  motion,
  useAnimationFrame,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  BookOpen,
  Braces,
  Code2,
  Cpu,
  Fingerprint,
  GitBranch,
  Layers3,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";

// ============================================================
// CONSTANTS
// ============================================================

const SPRING = { stiffness: 160, damping: 20, mass: 0.6 };
const EASE = [0.22, 1, 0.36, 1] as const;
const LIME = "#C2F527";

// ============================================================
// 3D TILT CARD — depth layers, cursor glare, glowing edge
// ============================================================

interface BentoCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  intensity?: number;
}

function BentoCard({
  children,
  className = "",
  delay = 0,
  intensity = 9,
}: BentoCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);

  const sx = useSpring(x, SPRING);
  const sy = useSpring(y, SPRING);

  const rotateX = useTransform(sy, [-0.5, 0.5], [intensity, -intensity]);
  const rotateY = useTransform(sx, [-0.5, 0.5], [-intensity, intensity]);

  const spotlight = useMotionTemplate`radial-gradient(460px circle at ${gx}% ${gy}%, rgba(194,245,39,0.14), transparent 70%)`;
  const glare = useMotionTemplate`radial-gradient(280px circle at ${gx}% ${gy}%, rgba(255,255,255,0.09), transparent 60%)`;
  const edge = useMotionTemplate`radial-gradient(260px circle at ${gx}% ${gy}%, rgba(194,245,39,0.95), transparent 65%)`;

  function handleMove(e: PointerEvent<HTMLDivElement>) {
    if (!ref.current || reduce || e.pointerType !== "mouse") return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    x.set(px - 0.5);
    y.set(py - 0.5);
    gx.set(px * 100);
    gy.set(py * 100);
  }

  function reset() {
    x.set(0);
    y.set(0);
    gx.set(50);
    gy.set(50);
  }

  const edgeMask = {
    WebkitMask:
      "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
    WebkitMaskComposite: "xor",
    maskComposite: "exclude",
  } as CSSProperties;

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 60, rotateX: 16, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: reduce ? 0 : 0.9,
        delay: reduce ? 0 : delay,
        ease: EASE,
      }}
      style={{ perspective: 1300 }}
      className={`min-w-0 ${className}`}
    >
      <motion.div
        ref={ref}
        onPointerMove={handleMove}
        onPointerLeave={reset}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="group relative h-full rounded-[28px] border border-white/[0.08] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)] transition-colors duration-500 hover:border-primary/30"
      >
        {/* Clipped glass layer */}
        <div className="absolute inset-0 overflow-hidden rounded-[28px] bg-[#14151C]/75 backdrop-blur-2xl">
          <motion.div
            aria-hidden="true"
            style={{ background: spotlight }}
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
          <motion.div
            aria-hidden="true"
            style={{ background: glare }}
            className="pointer-events-none absolute inset-0 opacity-0 mix-blend-overlay transition-opacity duration-500 group-hover:opacity-100"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(#ffffff05 1px,transparent 1px),linear-gradient(90deg,#ffffff05 1px,transparent 1px)",
              backgroundSize: "32px 32px",
              maskImage:
                "radial-gradient(ellipse at center,black,transparent 85%)",
              WebkitMaskImage:
                "radial-gradient(ellipse at center,black,transparent 85%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent group-hover:via-primary/60"
          />
        </div>

        {/* Cursor-following glowing border */}
        <motion.div
          aria-hidden="true"
          style={{ background: edge, ...edgeMask }}
          className="pointer-events-none absolute inset-0 rounded-[28px] p-px opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />

        {/* Content floats above the glass (real parallax depth) */}
        <div
          className="relative h-full"
          style={{ transform: "translateZ(30px)" }}
        >
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// CARD LABEL
// ============================================================

function CardLabel({
  icon,
  label,
  number,
}: {
  icon: ReactNode;
  label: string;
  number: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary shadow-[0_0_20px_#C2F52712]">
          {icon}
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
          {label}
        </span>
      </div>
      <span className="font-mono text-xs text-white/20">/ {number}</span>
    </div>
  );
}

// ============================================================
// DRAGGABLE HOLOGRAPHIC CUBE + ORBITING TECH RING
// ============================================================

const cubeFaces = [
  { t: "translateZ(60px)", icon: Braces, label: "React" },
  { t: "rotateY(180deg) translateZ(60px)", icon: Terminal, label: "Node" },
  { t: "rotateY(90deg) translateZ(60px)", icon: Layers3, label: "Mongo" },
  { t: "rotateY(-90deg) translateZ(60px)", icon: GitBranch, label: "REST" },
  { t: "rotateX(90deg) translateZ(60px)", icon: Fingerprint, label: "JWT" },
  { t: "rotateX(-90deg) translateZ(60px)", icon: Cpu, label: "AI" },
];

const orbitTech = ["React", "Node.js", "Express", "MongoDB", "JWT", "Tailwind"];

function OrbitChip({
  label,
  angle,
  ring,
  radius,
}: {
  label: string;
  angle: number;
  ring: MotionValue<number>;
  radius: number;
}) {
  const counter = useTransform(ring, (v) => -(v + angle));

  return (
    <div
      className="absolute left-1/2 top-1/2 size-0"
      style={{
        transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
        transformStyle: "preserve-3d",
      }}
    >
      <motion.span
        style={{ rotateY: counter, x: "-50%", y: "-50%" }}
        className="absolute left-0 top-0 whitespace-nowrap rounded-full border border-primary/30 bg-[#0B0C11]/90 px-3 py-1 font-mono text-[10px] text-primary shadow-[0_0_18px_#C2F52725]"
      >
        {label}
      </motion.span>
    </div>
  );
}

function DragCube() {
  const reduce = useReducedMotion();
  const rx = useMotionValue(-22);
  const ry = useMotionValue(30);
  const ring = useMotionValue(0);
  const dragging = useRef(false);
  const last = useRef({ x: 0, y: 0 });
  const [grabbing, setGrabbing] = useState(false);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    ring.set(ring.get() + delta * 0.022);
    if (!dragging.current) {
      ry.set(ry.get() + delta * 0.02);
      rx.set(rx.get() + (-22 - rx.get()) * 0.03);
    }
  });

  function down(e: PointerEvent<HTMLDivElement>) {
    dragging.current = true;
    setGrabbing(true);
    last.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    if (!dragging.current) return;
    const dx = e.clientX - last.current.x;
    const dy = e.clientY - last.current.y;
    last.current = { x: e.clientX, y: e.clientY };
    ry.set(ry.get() + dx * 0.7);
    rx.set(Math.max(-80, Math.min(80, rx.get() - dy * 0.7)));
  }

  function up() {
    dragging.current = false;
    setGrabbing(false);
  }

  return (
    <div className="relative">
      <div
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        role="img"
        aria-label="Interactive 3D cube of full stack technologies. Drag to rotate."
        style={{ perspective: 900, touchAction: "pan-y" }}
        className={`relative flex h-72 w-full select-none items-center justify-center ${
          grabbing ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        <div className="absolute size-44 rounded-full bg-primary/15 blur-[70px]" />

        {/* Orbit ring */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 size-0"
          style={{
            transformStyle: "preserve-3d",
            transform: "rotateX(-16deg)",
          }}
        >
          <motion.div
            style={{ rotateY: ring, transformStyle: "preserve-3d" }}
            className="absolute left-0 top-0 size-0"
          >
            {orbitTech.map((t, i) => (
              <OrbitChip
                key={t}
                label={t}
                angle={(360 / orbitTech.length) * i}
                ring={ring}
                radius={150}
              />
            ))}
          </motion.div>
        </div>

        {/* Cube */}
        <motion.div
          style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
          className="relative size-[120px]"
        >
          {cubeFaces.map(({ t, icon: Icon, label }) => (
            <div
              key={label}
              style={{ transform: t }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-2 border border-primary/60 bg-primary/[0.05] shadow-[inset_0_0_30px_#C2F52718]"
            >
              <div className="absolute inset-2.5 border border-primary/15" />
              <Icon size={30} strokeWidth={1.1} className="text-primary/80" />
              <span className="font-mono text-[9px] tracking-widest text-primary/60">
                {label}
              </span>
              <span className="absolute left-0 top-0 size-1.5 bg-primary" />
              <span className="absolute bottom-0 right-0 size-1.5 bg-primary" />
            </div>
          ))}
        </motion.div>

        {/* Ground ring */}
        <div className="absolute bottom-3 h-8 w-44 rounded-[100%] border border-primary/20 bg-primary/5 shadow-[0_0_30px_#C2F52718]" />
      </div>
      <p className="mt-1 text-center font-mono text-[9px] uppercase tracking-[0.2em] text-white/25">
        Drag to rotate
      </p>
    </div>
  );
}

// ============================================================
// AI NEURAL CORE + PROMPT PIPELINE
// ============================================================

function NeuralCore() {
  const reduce = useReducedMotion();

  return (
    <div className="mt-2">
      <div
        aria-hidden="true"
        className="relative flex h-44 items-center justify-center"
      >
        <div className="absolute size-28 rounded-full bg-primary/15 blur-[50px]" />

        {[0, 1, 2].map((ring) => (
          <motion.div
            key={ring}
            animate={
              reduce
                ? { rotate: ring * 60 }
                : { rotate: ring % 2 === 0 ? 360 : -360 }
            }
            transition={{
              duration: 12 + ring * 5,
              repeat: reduce ? 0 : Infinity,
              ease: "linear",
            }}
            style={{ width: 90 + ring * 30, height: 90 + ring * 30 }}
            className="absolute rounded-full border border-primary/20"
          >
            <span className="absolute left-1/2 top-0 size-2 rounded-full bg-primary shadow-[0_0_15px_#C2F527]" />
            <span className="absolute bottom-0 left-1/2 size-1.5 rounded-full bg-primary/50" />
          </motion.div>
        ))}

        <motion.div
          animate={reduce ? { scale: 1 } : { scale: [1, 1.1, 1] }}
          transition={{
            duration: 3,
            repeat: reduce ? 0 : Infinity,
            ease: "easeInOut",
          }}
          className="relative flex size-20 items-center justify-center rounded-3xl border border-primary/40 bg-primary/10 text-primary shadow-[0_0_40px_#C2F52725]"
        >
          <Cpu size={38} strokeWidth={1.3} />
        </motion.div>
      </div>

      {/* Aurevo pipeline */}
      <div
        aria-hidden="true"
        className="relative mb-5 mt-1 flex items-center justify-between"
      >
        <div className="absolute inset-x-6 top-1/2 h-px bg-white/10" />
        {!reduce && (
          <motion.span
            animate={{ left: ["8%", "92%"] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_12px_#C2F527]"
          />
        )}
        {["Prompt", "Gemini", "Layout"].map((s) => (
          <span
            key={s}
            className="relative rounded-full border border-white/10 bg-[#0B0C11] px-3 py-1 font-mono text-[9px] text-muted"
          >
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// LEARNING JOURNEY — line fills as you scroll
// ============================================================

const learningStages = [
  { title: "Explore", description: "AI Fundamentals — IBM", icon: BookOpen },
  {
    title: "Practice",
    description: "Java Full Stack — EduSkills",
    icon: Code2,
  },
  { title: "Build", description: "Google Cloud Data Analytics", icon: Layers3 },
  {
    title: "Improve",
    description: "AWS Academy cloud fundamentals",
    icon: GitBranch,
  },
];

function LearningJourney() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 85%", "end 55%"],
  });
  const fill = useSpring(scrollYProgress, { stiffness: 90, damping: 20 });

  return (
    <div ref={ref} className="relative mt-7 space-y-5">
      <div
        aria-hidden="true"
        className="absolute bottom-5 left-[19px] top-5 w-px bg-white/10"
      />
      <motion.div
        aria-hidden="true"
        style={{
          scaleY: reduce ? 1 : fill,
          transformOrigin: "top",
          boxShadow: "0 0 14px #C2F527",
        }}
        className="absolute bottom-5 left-[19px] top-5 w-px bg-primary"
      />

      {learningStages.map((stage, index) => {
        const Icon = stage.icon;
        return (
          <motion.div
            key={stage.title}
            initial={reduce ? false : { opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            whileHover={reduce ? undefined : { x: 8 }}
            viewport={{ once: true }}
            transition={{
              delay: reduce ? 0 : index * 0.12,
              duration: reduce ? 0 : 0.5,
            }}
            className="relative flex items-center gap-4"
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-[#14151C] text-primary shadow-[0_0_18px_#C2F52710]">
              <Icon size={17} strokeWidth={1.8} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-foreground">
                {stage.title}
              </h4>
              <p className="mt-1 text-xs text-muted">{stage.description}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

// ============================================================
// DEVELOPER TERMINAL — syntax-highlighted typing
// ============================================================

const CODE = `const developer = {
  name: "Punna Shashank",
  role: "Full Stack Developer",
  education: "B.Tech CSE (2023–2027)",
  stack: ["React", "Node.js", "Express", "MongoDB"],
  languages: ["Java", "JavaScript"],
  databases: ["MongoDB", "PostgreSQL"],
  ai: "ChatGPT",
  projects: ["Aurevo", "Curato"],
  internship: "InAmigos Foundation",
  mindset: "Always learning"
};`;

function highlight(line: string): ReactNode[] {
  return line.split(/("[^"]*"?)/g).flatMap<ReactNode>((seg, i) => {
    if (seg.startsWith('"')) {
      return [
        <span key={`s${i}`} className="text-primary">
          {seg}
        </span>,
      ];
    }
    const out: ReactNode[] = [];
    const re = /\bconst\b|\b[a-zA-Z]+(?=:)/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(seg))) {
      if (m.index > last) out.push(seg.slice(last, m.index));
      out.push(
        <span
          key={`k${i}-${m.index}`}
          className={m[0] === "const" ? "text-violet-400" : "text-sky-300"}
        >
          {m[0]}
        </span>,
      );
      last = m.index + m[0].length;
    }
    if (last < seg.length) out.push(seg.slice(last));
    return out;
  });
}

function DeveloperTerminal() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [text, setText] = useState("");

  useEffect(() => {
    if (reduce) {
      setText(CODE);
      return;
    }
    if (!inView) return;

    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setText(CODE.slice(0, index));
      if (index >= CODE.length) window.clearInterval(timer);
    }, 22);

    return () => window.clearInterval(timer);
  }, [reduce, inView]);

  const lines = text.split("\n");

  return (
    <div
      ref={ref}
      className="relative mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[#08090D]/90 shadow-[0_20px_60px_-20px_#C2F52725]"
    >
      <div className="flex items-center justify-between border-b border-white/[0.06] bg-white/[0.025] px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-red-400/80" />
          <span className="size-2 rounded-full bg-yellow-400/80" />
          <span className="size-2 rounded-full bg-primary/80" />
        </div>
        <span className="font-mono text-[10px] text-muted">developer.js</span>
        <Terminal size={13} className="text-muted" />
      </div>

      <div className="relative min-h-[300px] overflow-x-auto p-4">
        {/* scanline sweep */}
        {!reduce && (
          <motion.div
            aria-hidden="true"
            animate={{ top: ["-10%", "110%"] }}
            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-primary/[0.05] to-transparent"
          />
        )}

        <pre
          aria-hidden="true"
          className="whitespace-pre font-mono text-[10px] leading-[1.9] text-white/80 sm:text-xs"
        >
          {lines.map((l, i) => (
            <div key={i} className="flex gap-4">
              <span className="w-4 select-none text-right text-white/20">
                {i + 1}
              </span>
              <span>
                {highlight(l)}
                {i === lines.length - 1 && (
                  <span className="ml-0.5 inline-block h-3 w-1.5 animate-pulse bg-primary align-middle motion-reduce:animate-none" />
                )}
              </span>
            </div>
          ))}
        </pre>
        <span className="sr-only">{CODE}</span>
      </div>

      <div className="flex items-center gap-2 border-t border-white/[0.06] px-4 py-3">
        <span className="size-1.5 rounded-full bg-primary" />
        <span className="font-mono text-[9px] text-muted">Ready to build.</span>
      </div>
    </div>
  );
}

// ============================================================
// CREATIVE STACK — layers explode apart on hover
// ============================================================

const stackLayers = [
  { label: "Data", icon: null },
  { label: "API", icon: null },
  { label: "UI", icon: null },
  { label: "Cart", icon: Layers3 },
];

function CreativeVisual() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const gap = open ? 46 : 18;

  return (
    <div
      aria-hidden="true"
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={() => setOpen(false)}
      style={{ perspective: 900 }}
      className="relative flex min-h-56 items-center justify-center pt-24"
    >
      <div className="absolute size-40 rounded-full bg-primary/15 blur-[70px]" />

      {stackLayers.map(({ label, icon: Icon }, layer) => (
        <motion.div
          key={label}
          style={{ rotateX: 58, rotateZ: -38, zIndex: layer }}
          initial={false}
          animate={{ y: -layer * gap }}
          transition={
            reduce
              ? { duration: 0 }
              : { type: "spring", stiffness: 140, damping: 16 }
          }
          className="absolute flex size-28 items-start justify-start rounded-2xl border border-primary/35 bg-[#14151C]/90 p-3 shadow-[0_0_30px_#C2F52712]"
        >
          <span className="font-mono text-[10px] text-primary/70">{label}</span>
          {Icon && (
            <Icon
              size={40}
              strokeWidth={1}
              className="absolute inset-0 m-auto text-primary"
            />
          )}
        </motion.div>
      ))}
    </div>
  );
}

// ============================================================
// MAGNETIC CTA
// ============================================================

function MagneticLink() {
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 14 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 14 });

  function move(e: PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.3);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.45);
  }

  function leave() {
    x.set(0);
    y.set(0);
  }

  return (
    <div
      onPointerMove={move}
      onPointerLeave={leave}
      className="-m-6 mt-2 w-fit p-6"
    >
      <motion.div style={{ x, y }}>
        <Link
          to="/contact"
          className="group inline-flex w-fit items-center gap-3 rounded-full bg-primary px-7 py-3.5 text-sm font-black text-background transition-shadow duration-300 hover:shadow-[0_0_45px_#C2F52760] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          Let's Connect
          <ArrowUpRight
            size={18}
            className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </Link>
      </motion.div>
    </div>
  );
}

// ============================================================
// COUNTER + STATS
// ============================================================

function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => Math.round(v).toString());

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      mv.set(to);
      return;
    }
    const controls = animate(mv, to, { duration: 1.8, ease: EASE });
    return () => controls.stop();
  }, [inView, to, reduce, mv]);

  return (
    <span ref={ref} className="tabular-nums">
      <motion.span>{text}</motion.span>
      {suffix}
    </span>
  );
}

// ============================================================
// TECH MARQUEE
// ============================================================

const marquee = [
  "React",
  "Node.js",
  "Express.js",
  "MongoDB",
  "PostgreSQL",
  "Java",
  "JavaScript",
  "Tailwind CSS",
  "JWT Auth",
  "REST APIs",
  "Prisma",
];

function TechMarquee() {
  const reduce = useReducedMotion();
  const items = [...marquee, ...marquee];

  return (
    <div
      aria-hidden="true"
      className="relative mt-14 overflow-hidden"
      style={{
        maskImage:
          "linear-gradient(90deg,transparent,black 15%,black 85%,transparent)",
        WebkitMaskImage:
          "linear-gradient(90deg,transparent,black 15%,black 85%,transparent)",
      }}
    >
      <motion.div
        animate={reduce ? undefined : { x: ["0%", "-50%"] }}
        transition={{ duration: 32, repeat: Infinity, ease: "linear" }}
        className="flex w-max gap-3"
      >
        {items.map((t, i) => (
          <span
            key={i}
            className="rounded-full border border-white/10 bg-white/[0.03] px-5 py-2 font-mono text-xs text-muted"
          >
            {t}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

// ============================================================
// MAIN SECTION
// ============================================================

export default function DeveloperDNA() {
  const { projects } = useProjects();
  const [certificationCount, setCertificationCount] = useState(
    () => loadCertifications().length,
  );

  useEffect(() => {
    const refresh = () => setCertificationCount(loadCertifications().length);
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  const stats = [
    { value: projects.length, suffix: "", label: "Projects built" },
    { value: certificationCount, suffix: "", label: "Certifications" },
    { value: 1, suffix: "", label: "Internship completed" },
    { value: 4, suffix: " yr", label: "B.Tech CSE" },
  ];

  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const mx = useMotionValue(50);
  const my = useMotionValue(30);
  const cursorGlow = useMotionTemplate`radial-gradient(650px circle at ${mx}% ${my}%, rgba(194,245,39,0.07), transparent 65%)`;

  // heading parallax tilt
  const hx = useSpring(useMotionValue(0), { stiffness: 80, damping: 18 });
  const hy = useSpring(useMotionValue(0), { stiffness: 80, damping: 18 });
  const headRotX = useTransform(hy, [-0.5, 0.5], [6, -6]);
  const headRotY = useTransform(hx, [-0.5, 0.5], [-8, 8]);

  // scroll progress rail
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const rail = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  function onMove(e: PointerEvent<HTMLElement>) {
    if (reduce || e.pointerType !== "mouse" || !sectionRef.current) return;
    const r = sectionRef.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    mx.set(px * 100);
    my.set(py * 100);
    hx.set(px - 0.5);
    hy.set(py - 0.5);
  }

  return (
    <section
      ref={sectionRef}
      id="developer-dna"
      onPointerMove={onMove}
      className="relative isolate w-full overflow-hidden section-space"
    >
      {/* Scroll progress rail */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: rail, transformOrigin: "left" }}
        className="absolute inset-x-0 top-0 z-20 h-px bg-primary shadow-[0_0_14px_#C2F527]"
      />

      {/* Cursor-following ambient light */}
      <motion.div
        aria-hidden="true"
        style={{ background: cursorGlow }}
        className="pointer-events-none absolute inset-0 -z-10"
      />

      {/* Perspective grid floor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[460px] overflow-hidden"
        style={{
          perspective: 500,
          maskImage: "linear-gradient(to top,black,transparent 75%)",
          WebkitMaskImage: "linear-gradient(to top,black,transparent 75%)",
        }}
      >
        <motion.div
          style={{
            rotateX: 72,
            transformOrigin: "50% 100%",
            backgroundImage:
              "linear-gradient(rgba(194,245,39,0.2) 1px,transparent 1px),linear-gradient(90deg,rgba(194,245,39,0.2) 1px,transparent 1px)",
            backgroundSize: "64px 64px",
          }}
          animate={
            reduce ? undefined : { backgroundPositionY: ["0px", "64px"] }
          }
          transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
          className="absolute -inset-x-1/2 bottom-0 h-[200%]"
        />
      </div>

      {/* Ambient orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 -z-10 size-[700px] -translate-x-1/2 rounded-full bg-primary/[0.035] blur-[160px]"
      />

      <div className="mx-auto max-w-[1450px] px-6 sm:px-10 lg:px-16 xl:px-24">
        {/* ================= HEADING ================= */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduce ? 0 : 0.9, ease: EASE }}
          style={{ perspective: 1000 }}
          className="mb-12 text-center"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2">
            <Fingerprint size={16} className="text-primary" />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
              Developer DNA
            </span>
          </div>

          <motion.h2
            style={
              reduce ? undefined : { rotateX: headRotX, rotateY: headRotY }
            }
            className="text-[clamp(2.5rem,6vw,6rem)] font-black leading-[1.02] tracking-[-0.05em] text-foreground"
          >
            Built with Curiosity.
            <motion.span
              animate={
                reduce
                  ? undefined
                  : { backgroundPosition: ["0% 50%", "200% 50%"] }
              }
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              style={{
                backgroundImage: `linear-gradient(90deg,${LIME},#E9FF9A,#8BD400,${LIME})`,
                backgroundSize: "200% 100%",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                WebkitTextFillColor: "transparent",
                color: "transparent",
              }}
              className="block"
            >
              Driven by Code.
            </motion.span>
          </motion.h2>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            Computer Science Engineering undergraduate with hands-on experience
            in MERN stack development, AI integration, and responsive web
            applications.
          </p>
        </motion.div>

        {/* ================= STATS ================= */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduce ? 0 : 0.7, delay: 0.1 }}
          className="mb-8 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.06] md:grid-cols-4"
        >
          {stats.map((s) => (
            <div
              key={s.label}
              className="bg-[#0F1015]/90 px-6 py-6 text-center backdrop-blur-xl"
            >
              <div className="text-4xl font-black tracking-tight text-primary sm:text-5xl">
                <Counter to={s.value} suffix={s.suffix} />
              </div>
              <div className="mt-2 text-xs text-muted">{s.label}</div>
            </div>
          ))}
        </motion.div>

        {/* ================= BENTO GRID ================= */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-6">
          {/* CARD 01 */}
          <BentoCard className="md:col-span-4" delay={0.05}>
            <div className="p-6 sm:p-8">
              <CardLabel
                icon={<Code2 size={20} />}
                label="Full Stack Development"
                number="01"
              />

              <div className="mt-6 grid items-center gap-4 lg:grid-cols-[1fr_1fr]">
                <div>
                  <h3 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                    From ideas to
                    <span className="block text-primary">
                      working applications.
                    </span>
                  </h3>

                  <p className="mt-4 text-sm leading-relaxed text-muted">
                    Building responsive React interfaces, RESTful APIs, JWT
                    authentication, and database-driven applications using the
                    MERN stack.
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {[
                      "React",
                      "Node.js",
                      "Express.js",
                      "MongoDB",
                      "Tailwind CSS",
                    ].map((tech) => (
                      <motion.span
                        key={tech}
                        whileHover={reduce ? undefined : { y: -3, scale: 1.06 }}
                        className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[10px] text-muted transition-colors hover:border-primary/40 hover:text-primary"
                      >
                        {tech}
                      </motion.span>
                    ))}
                  </div>
                </div>

                <DragCube />
              </div>
            </div>
          </BentoCard>

          {/* CARD 02 */}
          <BentoCard className="md:col-span-2" delay={0.12}>
            <div className="p-6 sm:p-8">
              <CardLabel
                icon={<Cpu size={20} />}
                label="AI Integration"
                number="02"
              />

              <NeuralCore />

              <h3 className="text-2xl font-black text-foreground">
                Beyond
                <span className="text-primary"> traditional code.</span>
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-muted">
                Built Aurevo, an AI-powered website builder that transforms
                natural language prompts into responsive layouts using Google
                Gemini API.
              </p>
            </div>
          </BentoCard>

          {/* CARD 03 */}
          <BentoCard className="md:col-span-2" delay={0.15}>
            <div className="p-6 sm:p-8">
              <CardLabel
                icon={<BookOpen size={20} />}
                label="Continuous Learning"
                number="03"
              />

              <h3 className="mt-7 text-2xl font-black text-foreground">
                Never stop
                <span className="block text-primary">learning.</span>
              </h3>

              <LearningJourney />
            </div>
          </BentoCard>

          {/* CARD 04 */}
          <BentoCard className="md:col-span-4" delay={0.2} intensity={6}>
            <div className="p-6 sm:p-8">
              <CardLabel
                icon={<Terminal size={20} />}
                label="Behind the Code"
                number="04"
              />

              <h3 className="mt-6 text-2xl font-black text-foreground">
                A developer in{" "}
                <span className="text-primary">constant evolution.</span>
              </h3>

              <DeveloperTerminal />
            </div>
          </BentoCard>

          {/* CARD 05 */}
          <BentoCard className="md:col-span-3" delay={0.25}>
            <div className="p-6 sm:p-8">
              <CardLabel
                icon={<Sparkles size={20} />}
                label="Creative Engineering"
                number="05"
              />

              <div className="mt-6 grid items-center gap-4 lg:grid-cols-2">
                <div>
                  <h3 className="text-2xl font-black text-foreground">
                    Creativity meets
                    <span className="block text-primary">technology.</span>
                  </h3>

                  <p className="mt-4 text-sm leading-relaxed text-muted">
                    Developed Curato, a grocery delivery application with
                    product browsing, shopping cart, and order management using
                    reusable React components.
                  </p>

                  <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.2em] text-white/25">
                    Hover the stack
                  </p>
                </div>

                <CreativeVisual />
              </div>
            </div>
          </BentoCard>

          {/* CARD 06 */}
          <BentoCard className="md:col-span-3" delay={0.3}>
            <div className="flex h-full flex-col justify-between p-6 sm:p-8">
              <div>
                <CardLabel
                  icon={<Zap size={20} />}
                  label="What's Next"
                  number="06"
                />

                <div className="mt-7 flex items-center gap-2">
                  <span className="relative flex size-2">
                    <span className="absolute size-full animate-ping rounded-full bg-primary opacity-60 motion-reduce:animate-none" />
                    <span className="relative size-2 rounded-full bg-primary" />
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-primary">
                    Open to opportunities
                  </span>
                </div>

                <h3 className="mt-4 text-3xl font-black leading-tight text-foreground sm:text-4xl">
                  Ready for my
                  <span className="block text-primary">next chapter.</span>
                </h3>

                <p className="mt-4 text-sm leading-relaxed text-muted">
                  Completed a Web Developer Internship at InAmigos Foundation,
                  gaining practical experience in React, API integration,
                  debugging, and responsive web development. Seeking entry-level
                  development opportunities.
                </p>
              </div>

              <div className="mt-6">
                <MagneticLink />
              </div>
            </div>
          </BentoCard>
        </div>

        {/* ================= MARQUEE + PHILOSOPHY ================= */}
        <TechMarquee />

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduce ? 0 : 0.7 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-4 text-center"
        >
          <span className="h-px w-12 bg-primary/30" />
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted">
            Learn. Build. Iterate. Repeat.
          </span>
          <span className="h-px w-12 bg-primary/30" />
        </motion.div>
      </div>
    </section>
  );
}
