import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

import {
  Terminal,
  Workflow,
  ArrowUpRight,
  Check,
  Command,
  Monitor,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  MousePointer2,
} from "lucide-react";

import { SiGit, SiGithub, SiVite, SiNpm, SiVercel } from "react-icons/si";

import { VscVscode } from "react-icons/vsc";

import type { IconType } from "react-icons";

// ============================================================
// TYPES
// ============================================================

interface DeveloperTool {
  id: string;
  name: string;
  /** the step of the development workflow this tool owns */
  stage: string;
  category: string;
  description: string;
  icon: IconType;
  color: string;
  website: string;
  command: string;
  capabilities: string[];
}

// ============================================================
// CONSTANTS
// ============================================================

const EASE = [0.22, 1, 0.36, 1] as const;

const SPRING = { stiffness: 70, damping: 16, mass: 0.9 };

// 3D orbit geometry
const DESIGN_W = 620; // design-space width of the scene
const DESIGN_H = 600; // design-space height of the scene
const RADIUS = 240; // orbit radius
const CARD_W = 132;
const CARD_H = 150;
const FLOOR_Y = 150; // floor height below scene centre
const CARD_Y = FLOOR_Y - CARD_H / 2 - 6; // cards stand on the ring
const CAMERA_PITCH = -18; // look down onto the ring

const mod = (a: number, n: number) => ((a % n) + n) % n;

// ============================================================
// DEVELOPER TOOLS — ordered as the development workflow
// ============================================================

const tools: DeveloperTool[] = [
  {
    id: "vscode",
    name: "VS Code",
    stage: "Develop",
    category: "Development Environment",
    description:
      "Writing, organizing and debugging application code using a modern development environment.",
    icon: VscVscode,
    color: "#007ACC",
    website: "https://code.visualstudio.com/",
    command: "code .",
    capabilities: ["Code Editing", "Debugging", "Extensions"],
  },
  {
    id: "npm",
    name: "npm",
    stage: "Manage",
    category: "Package Management",
    description:
      "Managing project dependencies, installing packages and executing development scripts.",
    icon: SiNpm,
    color: "#CB3837",
    website: "https://www.npmjs.com/",
    command: "npm install",
    capabilities: [
      "Dependency Management",
      "Package Installation",
      "Development Scripts",
    ],
  },
  {
    id: "vite",
    name: "Vite",
    stage: "Build",
    category: "Frontend Build Tool",
    description:
      "Creating modern frontend applications with fast development servers and optimized production builds.",
    icon: SiVite,
    color: "#A855F7",
    website: "https://vite.dev/",
    command: "npm run dev",
    capabilities: [
      "Development Server",
      "Hot Module Replacement",
      "Production Builds",
    ],
  },
  {
    id: "git",
    name: "Git",
    stage: "Version",
    category: "Version Control",
    description:
      "Tracking source code changes, managing branches and maintaining project version history.",
    icon: SiGit,
    color: "#F05032",
    website: "https://git-scm.com/",
    command: 'git commit -m "Build something amazing"',
    capabilities: ["Version Control", "Branch Management", "Commit History"],
  },
  {
    id: "github",
    name: "GitHub",
    stage: "Publish",
    category: "Source Code Management",
    description:
      "Managing repositories, hosting source code and supporting collaborative development workflows.",
    icon: SiGithub,
    color: "#F8FAFC",
    website: "https://github.com/",
    command: "git push origin main",
    capabilities: ["Repositories", "Code Management", "Collaboration"],
  },
  {
    id: "vercel",
    name: "Vercel",
    stage: "Deploy",
    category: "Deployment Platform",
    description:
      "Deploying web applications and making projects accessible through modern cloud hosting.",
    icon: SiVercel,
    color: "#F8FAFC",
    website: "https://vercel.com/",
    command: "vercel --prod",
    capabilities: ["Web Deployment", "Cloud Hosting", "Production Builds"],
  },
];

const toolCount = tools.length;
const ANGLE = 360 / toolCount;

// ============================================================
// TYPEWRITER
// ============================================================

function useTypewriter(text: string, enabled: boolean) {
  const [count, setCount] = useState(enabled ? 0 : text.length);

  useEffect(() => {
    if (!enabled) {
      setCount(text.length);
      return;
    }

    setCount(0);
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setCount(i);
      if (i >= text.length) window.clearInterval(id);
    }, 38);

    return () => window.clearInterval(id);
  }, [text, enabled]);

  return text.slice(0, count);
}

// ============================================================
// RING CARD  (one tool standing on the orbit)
// ============================================================

function RingCard({
  tool,
  index,
  rot,
  pitch,
  yaw,
  selected,
  isDrag,
  onSelect,
}: {
  tool: DeveloperTool;
  index: number;
  rot: MotionValue<number>;
  pitch: MotionValue<number>;
  yaw: MotionValue<number>;
  selected: boolean;
  isDrag: () => boolean;
  onSelect: () => void;
}) {
  const reduce = useReducedMotion();
  const Icon = tool.icon;

  // Position on the circle, then cancel the camera tilt so the card faces the viewer.
  const transform = useTransform([rot, pitch, yaw], (v: number[]) => {
    const theta = ((index * ANGLE + v[0]) * Math.PI) / 180;
    const x = Math.sin(theta) * RADIUS;
    const z = Math.cos(theta) * RADIUS;
    return `translate3d(${x}px, ${CARD_Y}px, ${z}px) rotateY(${-v[2]}deg) rotateX(${-v[1]}deg)`;
  });

  // Cards at the back of the ring fade into the background.
  const opacity = useTransform(rot, (r: number) => {
    const c = Math.cos(((index * ANGLE + r) * Math.PI) / 180);
    return 0.4 + 0.6 * ((c + 1) / 2);
  });

  return (
    <motion.div
      style={{
        transform,
        opacity,
        width: CARD_W,
        height: CARD_H,
        marginLeft: -CARD_W / 2,
        marginTop: -CARD_H / 2,
      }}
      className="absolute left-1/2 top-1/2"
    >
      <motion.button
        type="button"
        aria-label={`${tool.name} — ${tool.stage}`}
        aria-pressed={selected}
        onClick={(e) => {
          e.stopPropagation();
          if (isDrag()) return;
          onSelect();
        }}
        whileHover={reduce ? undefined : { y: -6 }}
        whileTap={reduce ? undefined : { scale: 0.96 }}
        style={{
          borderColor: selected ? `${tool.color}99` : undefined,
          boxShadow: selected
            ? `0 0 46px ${tool.color}40, inset 0 0 30px ${tool.color}10`
            : undefined,
        }}
        className={`group relative flex size-full cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border p-3 text-center transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${
          selected
            ? "bg-[#10150a]"
            : "border-white/12 bg-surface hover:border-primary/35"
        }`}
      >
        {/* Sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-br from-white/[0.08] via-transparent to-transparent"
        />

        {/* Corner brackets */}
        <span className="pointer-events-none absolute left-2 top-2 size-2.5 border-l border-t border-white/25" />
        <span className="pointer-events-none absolute right-2 top-2 size-2.5 border-r border-t border-white/25" />

        <span
          className={`font-mono text-[8px] uppercase tracking-[0.18em] ${
            selected ? "text-primary" : "text-muted/70"
          }`}
        >
          {String(index + 1).padStart(2, "0")} · {tool.stage}
        </span>

        <Icon
          size={42}
          style={{
            color: tool.color,
            filter: selected
              ? `drop-shadow(0 0 14px ${tool.color}90)`
              : undefined,
          }}
        />

        <span className="font-display text-sm font-bold text-foreground">
          {tool.name}
        </span>
      </motion.button>
    </motion.div>
  );
}

// ============================================================
// HOLOGRAM  (the selected tool, floating above the ring)
// ============================================================

function ToolHologram({ tool, index }: { tool: DeveloperTool; index: number }) {
  const reduce = useReducedMotion();
  const Icon = tool.icon;

  return (
    <div className="pointer-events-none absolute left-1/2 top-2 z-0 -translate-x-1/2 text-center">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tool.id}
          initial={reduce ? false : { opacity: 0, scale: 0.7, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: -10 }}
          transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
          className="flex flex-col items-center"
        >
          <div className="relative flex size-32 items-center justify-center [perspective:700px]">
            <div
              style={{ backgroundColor: tool.color }}
              className="absolute inset-4 rounded-full opacity-25 blur-[36px]"
            />

            {/* Orbiting rings */}
            {[0, 1].map((n) => (
              <motion.div
                key={n}
                aria-hidden="true"
                style={{
                  rotateX: n === 0 ? 72 : 72,
                  rotateY: n === 0 ? 0 : 55,
                  borderColor: `${tool.color}${n === 0 ? "55" : "33"}`,
                }}
                animate={reduce ? undefined : { rotateZ: n === 0 ? 360 : -360 }}
                transition={{
                  duration: n === 0 ? 9 : 14,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="absolute inset-0 rounded-full border border-dashed"
              >
                <span
                  style={{
                    backgroundColor: tool.color,
                    boxShadow: `0 0 14px ${tool.color}`,
                  }}
                  className="absolute left-1/2 top-0 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
                />
              </motion.div>
            ))}

            {/* Extruded icon */}
            <motion.div
              animate={
                reduce
                  ? undefined
                  : {
                      rotateY: [-28, 28, -28],
                      rotateX: [8, -6, 8],
                      y: [0, -5, 0],
                    }
              }
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative size-[72px] [transform-style:preserve-3d]"
            >
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  style={{ transform: `translateZ(${-i * 3}px)` }}
                  className="absolute inset-0 rounded-2xl border border-white/10 bg-surface"
                />
              ))}

              <div
                style={{
                  borderColor: `${tool.color}70`,
                  background: `linear-gradient(145deg, ${tool.color}30, #08090D)`,
                }}
                className="absolute inset-0 flex items-center justify-center rounded-2xl border [transform:translateZ(4px)]"
              >
                <Icon
                  size={38}
                  style={{
                    color: tool.color,
                    filter: `drop-shadow(0 0 12px ${tool.color}80)`,
                  }}
                />
              </div>
            </motion.div>
          </div>

          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-primary">
            Stage {String(index + 1).padStart(2, "0")} · {tool.stage}
          </p>
          <p className="mt-1 font-display text-xl font-bold tracking-tight text-foreground">
            {tool.name}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ============================================================
// TOOL ORBIT  (the draggable 3D ring)
// ============================================================

function ToolOrbit({
  k,
  onTurn,
  onKeyStep,
}: {
  k: number;
  onTurn: (k: number) => void;
  onKeyStep: (delta: number) => void;
}) {
  const reduce = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);

  const [scale, setScale] = useState(1);
  const [grabbing, setGrabbing] = useState(false);

  const selected = mod(k, toolCount);
  const tool = tools[selected];

  // Ring rotation: raw target → spring
  const target = useMotionValue(-k * ANGLE);
  const rot = useSpring(target, SPRING);
  const spin = useTransform(rot, (r: number) => -r);

  // Camera
  const pitchTarget = useMotionValue(CAMERA_PITCH);
  const yawTarget = useMotionValue(0);
  const pitch = useSpring(pitchTarget, { stiffness: 90, damping: 20 });
  const yaw = useSpring(yawTarget, { stiffness: 90, damping: 20 });

  const drag = useRef({ active: false, moved: 0, x: 0 });
  const onTurnRef = useRef(onTurn);
  onTurnRef.current = onTurn;

  const isDrag = () => drag.current.moved > 6;

  // Keep the ring aligned with the selected tool.
  useEffect(() => {
    target.set(-k * ANGLE);
  }, [k, target]);

  // Fit the fixed design space into the available width.
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;

    const update = () => setScale(Math.min(1, el.clientWidth / DESIGN_W));
    update();

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Drag to spin, snap to the nearest tool on release.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (!d.active) return;

      const dx = e.clientX - d.x;
      d.x = e.clientX;
      d.moved += Math.abs(dx);

      if (d.moved > 6) {
        setGrabbing(true);
        target.set(target.get() + dx * 0.45);
      }
    };

    const up = () => {
      const d = drag.current;
      if (!d.active) return;
      d.active = false;
      setGrabbing(false);

      if (d.moved > 6) {
        const snapped = Math.round(-target.get() / ANGLE);
        target.set(-snapped * ANGLE);
        onTurnRef.current(snapped);
      }
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [target]);

  function handleDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag.current = { active: true, moved: 0, x: e.clientX };
  }

  function handleMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== "mouse" || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    yawTarget.set(nx * 12);
    pitchTarget.set(CAMERA_PITCH - ny * 8);
  }

  function handleLeave() {
    yawTarget.set(0);
    pitchTarget.set(CAMERA_PITCH);
  }

  function handleKey(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      onKeyStep(1);
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      onKeyStep(-1);
    }
  }

  return (
    <div
      ref={frameRef}
      role="group"
      aria-label="3D orbit of developer tools. Use arrow left and right to change tool."
      tabIndex={0}
      onKeyDown={handleKey}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ height: DESIGN_H * scale, touchAction: "pan-y" }}
      className={`relative w-full select-none rounded-[30px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary/50 ${
        grabbing ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      {/* Ground glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[4%] left-1/2 h-28 w-[80%] -translate-x-1/2 rounded-[100%] bg-primary/[0.13] blur-[70px]"
      />

      <div
        style={{
          width: DESIGN_W,
          height: DESIGN_H,
          marginLeft: -DESIGN_W / 2,
          transform: `scale(${scale})`,
          transformOrigin: "top center",
        }}
        className="absolute left-1/2 top-0"
      >
        {/* Hologram + beam to the floor (behind the cards) */}
        <ToolHologram tool={tool} index={selected} />

        <div
          aria-hidden="true"
          style={{
            background: `linear-gradient(to bottom, ${tool.color}90, transparent)`,
          }}
          className="pointer-events-none absolute left-1/2 top-[200px] h-[235px] w-px -translate-x-1/2 transition-[background] duration-500"
        />

        {/* 3D stage */}
        <motion.div
          style={{
            transformPerspective: 1400,
            transformStyle: "preserve-3d",
            rotateX: pitch,
            rotateY: yaw,
          }}
          className="absolute inset-0"
        >
          {/* Floor: lies flat, spins with the ring */}
          <div
            aria-hidden="true"
            style={{
              width: 600,
              height: 600,
              marginLeft: -300,
              marginTop: -300,
              transform: `translateY(${FLOOR_Y}px) rotateX(90deg)`,
            }}
            className="pointer-events-none absolute left-1/2 top-1/2"
          >
            <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,#C2F52718,transparent_62%)]" />

            <div className="absolute inset-[30px] rounded-full border border-white/10" />
            <div className="absolute inset-[60px] rounded-full border border-primary/35 shadow-[0_0_40px_#C2F52720]" />
            <div className="absolute inset-[140px] rounded-full border border-white/10" />

            {/* Packet circling the pipeline */}
            {!reduce && (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                className="absolute inset-[60px] rounded-full"
              >
                <span className="absolute left-1/2 top-0 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_22px_#C2F527]" />
              </motion.div>
            )}

            {/* Stations rotate with the cards */}
            <motion.div
              style={{ rotate: spin }}
              className="absolute inset-[60px] rounded-full"
            >
              {tools.map((t, i) => {
                const theta = (i * ANGLE * Math.PI) / 180;
                const active = i === selected;
                return (
                  <span
                    key={t.id}
                    style={{
                      left: `${50 + Math.sin(theta) * 50}%`,
                      top: `${50 + Math.cos(theta) * 50}%`,
                      backgroundColor: active ? t.color : "#ffffff30",
                      boxShadow: active ? `0 0 26px ${t.color}` : undefined,
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 ${
                      active ? "size-5" : "size-2.5"
                    }`}
                  />
                );
              })}
            </motion.div>
          </div>

          {/* Cards */}
          {tools.map((t, i) => (
            <RingCard
              key={t.id}
              tool={t}
              index={i}
              rot={rot}
              pitch={pitch}
              yaw={yaw}
              selected={i === selected}
              isDrag={isDrag}
              onSelect={() => {
                // nearest turn that lands on card i
                let d = i - selected;
                if (d > toolCount / 2) d -= toolCount;
                if (d < -toolCount / 2) d += toolCount;
                onTurn(k + d);
              }}
            />
          ))}
        </motion.div>
      </div>

      {/* Hint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap font-mono text-[9px] uppercase tracking-widest text-muted"
      >
        <MousePointer2 size={12} className="text-primary" />
        Drag to spin · Click a tool to bring it forward
      </div>
    </div>
  );
}

// ============================================================
// INTERACTIVE TERMINAL
// ============================================================

function DeveloperTerminal({
  tool,
  index,
  running,
}: {
  tool: DeveloperTool;
  index: number;
  running: boolean;
}) {
  const reduce = useReducedMotion();
  const typed = useTypewriter(tool.command, !reduce);
  const finished = typed.length === tool.command.length;

  const cursor = (
    <motion.span
      animate={reduce ? { opacity: 1 } : { opacity: [1, 0, 1] }}
      transition={{ duration: 1.1, repeat: reduce ? 0 : Infinity }}
      className="inline-block h-3.5 w-1.5 translate-y-0.5 bg-primary"
    />
  );

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-background/90">
      {/* Terminal header */}
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-white/[0.025] px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-red-400" />
          <span className="size-2 rounded-full bg-yellow-400" />
          <span className="size-2 rounded-full bg-green-400" />
        </div>

        <div className="flex items-center gap-2">
          <Terminal size={12} className="text-primary" />
          <span className="font-mono text-[10px] text-muted">
            developer@workspace
          </span>
        </div>

        <Command size={13} className="text-muted" />
      </div>

      {/* Terminal content */}
      <div className="min-h-48 p-5 font-mono text-xs leading-6">
        <p className="text-muted">~/portfolio/workspace</p>

        {running ? (
          <div className="mt-2">
            {tools.slice(0, index).map((t) => (
              <p key={t.id} className="break-all text-muted">
                <span className="mr-2 text-primary">✓</span>
                {t.command}
              </p>
            ))}
            <p className="break-all text-foreground">
              <span className="mr-2 text-primary">$</span>
              {typed}
              {!finished && cursor}
            </p>
            {finished && <p className="text-primary/80"># {tool.stage}…</p>}
          </div>
        ) : (
          <div className="mt-2">
            <p className="break-all text-foreground">
              <span className="mr-2 text-primary">$</span>
              {typed}
              {!finished && cursor}
            </p>

            <AnimatePresence>
              {finished && (
                <motion.div
                  initial={reduce ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduce ? 0 : 0.3 }}
                  className="mt-3"
                >
                  <p className="text-primary/80"># {tool.category}</p>
                  {tool.capabilities.map((c) => (
                    <p key={c} className="text-muted">
                      <span className="mr-2 text-primary">✓</span>
                      {c}
                    </p>
                  ))}
                  <p className="mt-1">
                    <span className="mr-2 text-primary">$</span>
                    {cursor}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// WORKSPACE INSPECTOR
// ============================================================

function WorkspaceInspector({
  tool,
  index,
  running,
  onStep,
}: {
  tool: DeveloperTool;
  index: number;
  running: boolean;
  onStep: (delta: number) => void;
}) {
  const reduce = useReducedMotion();
  const Icon = tool.icon;

  const prev = index > 0 ? tools[index - 1] : undefined;
  const next = index < toolCount - 1 ? tools[index + 1] : undefined;

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, x: 25 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: reduce ? 0 : 0.8, ease: EASE }}
      className="relative isolate flex h-full flex-col overflow-hidden rounded-[30px] border border-white/[0.08] bg-surface/75 p-6 backdrop-blur-2xl sm:p-8"
    >
      {/* Ambient glow in the tool's colour */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: tool.color }}
        className="pointer-events-none absolute -right-20 -top-20 -z-10 size-64 rounded-full opacity-[0.12] blur-[100px] transition-colors duration-700"
      />

      <span
        aria-hidden="true"
        className="absolute inset-x-[15%] top-0 h-px bg-linear-to-r from-transparent via-primary/60 to-transparent"
      />

      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-5">
        <div className="flex items-center gap-2">
          <Monitor size={16} className="text-primary" />
          <span className="font-mono text-[9px] uppercase tracking-widest text-muted">
            Workspace Inspector
          </span>
        </div>

        <span className="flex items-center gap-2 font-mono text-[9px] text-primary">
          <span className="relative flex size-1.5">
            {!reduce && (
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/70" />
            )}
            <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
          </span>
          {running ? "RUNNING" : "ACTIVE"}
        </span>
      </div>

      {/* Selected tool */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tool.id}
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduce ? 0 : -10 }}
          transition={{ duration: reduce ? 0 : 0.25 }}
        >
          <div className="mt-7 flex items-center gap-4">
            <div
              style={{
                borderColor: `${tool.color}40`,
                backgroundColor: `${tool.color}10`,
                boxShadow: `0 0 30px ${tool.color}25`,
              }}
              className="flex size-16 shrink-0 items-center justify-center rounded-2xl border"
            >
              <Icon size={34} style={{ color: tool.color }} />
            </div>

            <div>
              <h3 className="font-display text-3xl font-bold tracking-tight text-foreground">
                {tool.name}
              </h3>
              <p className="mt-1 text-xs text-primary">
                {tool.category} · Stage {String(index + 1).padStart(2, "0")} /{" "}
                {String(toolCount).padStart(2, "0")}
              </p>
            </div>
          </div>

          <p className="mt-6 min-h-20 text-sm leading-[1.85] text-muted">
            {tool.description}
          </p>

          <div className="mt-5">
            <p className="mb-4 font-mono text-[9px] uppercase tracking-widest text-muted">
              Key Capabilities
            </p>

            <div className="flex flex-wrap gap-2">
              {tool.capabilities.map((capability) => (
                <span
                  key={capability}
                  className="inline-flex items-center gap-2 rounded-full border border-primary/10 bg-primary/5 px-3 py-2 text-[10px] text-muted"
                >
                  <Check size={12} className="text-primary" />
                  {capability}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Neighbouring stages */}
      <div className="mt-6 grid grid-cols-2 gap-3">
        {[
          {
            label: "Before",
            t: prev,
            delta: -1,
            fallback: "Start of the flow",
          },
          { label: "After", t: next, delta: 1, fallback: "In production" },
        ].map(({ label, t, delta, fallback }) =>
          t ? (
            <button
              key={label}
              type="button"
              onClick={() => onStep(delta)}
              className="rounded-xl border border-white/[0.08] bg-background/60 p-3 text-left transition-colors duration-300 hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                {label}
              </span>
              <span className="mt-1.5 flex items-center gap-2 text-xs font-semibold text-foreground">
                <t.icon size={14} style={{ color: t.color }} />
                {t.name}
              </span>
            </button>
          ) : (
            <div
              key={label}
              className="rounded-xl border border-white/[0.06] bg-background/40 p-3"
            >
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                {label}
              </span>
              <span className="mt-1.5 block text-xs font-semibold text-foreground">
                {fallback}
              </span>
            </div>
          ),
        )}
      </div>

      {/* Terminal */}
      <div className="mt-6 flex-1">
        <DeveloperTerminal tool={tool} index={index} running={running} />
      </div>

      {/* External website */}
      <a
        href={tool.website}
        target="_blank"
        rel="noopener noreferrer"
        className="group mt-6 flex items-center justify-between rounded-xl border border-primary/15 bg-primary/5 px-4 py-3.5 text-xs font-semibold text-primary transition-colors duration-300 hover:bg-primary hover:text-background focus-visible:outline-2 focus-visible:outline-primary"
      >
        Visit Official Website
        <ArrowUpRight
          size={17}
          className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      </a>
    </motion.div>
  );
}

// ============================================================
// PIPELINE TRACK  (the development workflow, clickable)
// ============================================================

function PipelineTrack({
  selected,
  running,
  onSelect,
  onToggleRun,
}: {
  selected: number;
  running: boolean;
  onSelect: (index: number) => void;
  onToggleRun: () => void;
}) {
  const reduce = useReducedMotion();

  return (
    <div className="mt-6 rounded-[26px] border border-white/[0.08] bg-surface/60 p-5 backdrop-blur-xl sm:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Workflow size={20} className="text-primary" />
          <h3 className="font-display text-xl font-bold">
            Development Workflow
          </h3>
        </div>

        <button
          type="button"
          aria-pressed={running}
          onClick={onToggleRun}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-primary ${
            running
              ? "border-primary/50 bg-primary/10 text-primary"
              : "border-primary bg-primary text-background hover:shadow-[0_0_24px_#C2F52750]"
          }`}
        >
          {running ? <Pause size={14} /> : <Play size={14} />}
          {running ? "Stop pipeline" : "Run pipeline"}
        </button>
      </div>

      <div className="relative grid grid-cols-3 gap-y-6 sm:grid-cols-6">
        {/* Connection line with progress */}
        <div
          aria-hidden="true"
          className="absolute inset-x-[8.333%] top-7 hidden h-px bg-white/10 sm:block"
        >
          <motion.div
            initial={false}
            animate={{ width: `${(selected / (toolCount - 1)) * 100}%` }}
            transition={{ duration: reduce ? 0 : 0.7, ease: EASE }}
            className="relative h-full bg-primary shadow-[0_0_14px_#C2F527]"
          >
            <span className="absolute -right-1 top-1/2 size-2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_14px_#C2F527]" />
          </motion.div>
        </div>

        {tools.map((t, i) => {
          const Icon = t.icon;
          const active = i === selected;
          const passed = i < selected;

          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(i)}
              className="group relative flex flex-col items-center text-center focus-visible:outline-2 focus-visible:outline-primary"
            >
              <motion.span
                whileHover={reduce ? undefined : { y: -5 }}
                style={{
                  borderColor: active ? `${t.color}aa` : undefined,
                  boxShadow: active ? `0 0 30px ${t.color}40` : undefined,
                }}
                className={`relative flex size-14 items-center justify-center rounded-2xl border bg-background transition-colors duration-500 ${
                  active
                    ? ""
                    : passed
                      ? "border-primary/30"
                      : "border-white/10 group-hover:border-primary/30"
                }`}
              >
                <Icon
                  size={24}
                  style={{
                    color: t.color,
                    opacity: active || passed ? 1 : 0.6,
                  }}
                />

                <span
                  className={`absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full border font-mono text-[8px] ${
                    passed
                      ? "border-primary bg-primary text-background"
                      : "border-primary/20 bg-surface text-primary"
                  }`}
                >
                  {passed ? (
                    <Check size={10} />
                  ) : (
                    String(i + 1).padStart(2, "0")
                  )}
                </span>
              </motion.span>

              <span
                className={`mt-4 text-sm font-semibold ${
                  active ? "text-foreground" : "text-muted"
                }`}
              >
                {t.stage}
              </span>
              <span className="mt-0.5 text-xs text-muted">{t.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// MAIN TOOLS AND PLATFORMS SECTION
// ============================================================

export default function ToolsAndPlatforms() {
  const reduce = useReducedMotion();

  // Unbounded turn counter keeps the ring spinning the short way round.
  const [k, setK] = useState(2); // start on Vite
  const [running, setRunning] = useState(false);

  const selected = mod(k, toolCount);
  const tool = tools[selected];

  function turnTo(nextK: number) {
    setRunning(false);
    setK(nextK);
  }

  function stepBy(delta: number) {
    setRunning(false);
    setK((prev) => prev + delta);
  }

  function selectStage(i: number) {
    setRunning(false);
    setK((prev) => {
      let d = i - mod(prev, toolCount);
      if (d > toolCount / 2) d -= toolCount;
      if (d < -toolCount / 2) d += toolCount;
      return prev + d;
    });
  }

  function toggleRun() {
    if (running) {
      setRunning(false);
      return;
    }

    // jump to stage 01, then let the effect walk the pipeline
    setK((prev) => {
      let d = -mod(prev, toolCount);
      if (d < -toolCount / 2) d += toolCount;
      return prev + d;
    });
    setRunning(true);
  }

  // Pipeline run: advance one stage at a time until Deploy.
  useEffect(() => {
    if (!running) return;

    const id = window.setTimeout(() => {
      if (selected >= toolCount - 1) {
        setRunning(false);
      } else {
        setK((prev) => prev + 1);
      }
    }, 2400);

    return () => window.clearTimeout(id);
  }, [running, selected]);

  return (
    <section
      id="tools-and-platforms"
      className="relative isolate w-full scroll-mt-28 overflow-hidden py-24 sm:py-32"
    >
      {/* Ambient background lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-1/3 -z-10 size-[500px] rounded-full bg-primary/[0.04] blur-[160px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-1/2 -z-10 size-[450px] rounded-full bg-primary/[0.04] blur-[150px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(#ffffff03_1px,transparent_1px),linear-gradient(90deg,#ffffff03_1px,transparent_1px)] bg-size-[80px_80px] mask-[radial-gradient(ellipse_at_center,black,transparent_80%)]"
      />

      <div className="mx-auto max-w-[1450px] px-6 sm:px-10 lg:px-16 xl:px-24">
        {/* Section heading */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduce ? 0 : 0.8, ease: EASE }}
          className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-primary/20 bg-primary/5 px-4 py-2">
              <Terminal size={16} className="text-primary" />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                Tools & Platforms / 03
              </span>
            </div>

            <h2 className="font-display text-[clamp(2.8rem,6vw,6rem)] font-bold leading-[0.95] tracking-[-0.055em] text-foreground">
              My developer
              <span className="mt-2 block text-primary">workspace.</span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-[1.85] text-muted sm:text-base">
            The essential tools and platforms I use to develop, manage, build
            and deploy modern web applications.
          </p>
        </motion.div>

        {/* Status line */}
        <div className="mb-5 flex items-center justify-between gap-3">
          <div role="status" className="flex items-center gap-2">
            <span className="relative flex size-1.5">
              {!reduce && (
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/70" />
              )}
              <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
            </span>
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
              {String(toolCount).padStart(2, "0")} Developer Tools · Stage{" "}
              {String(selected + 1).padStart(2, "0")} /{" "}
              {String(toolCount).padStart(2, "0")}
            </span>
          </div>

          <span className="hidden font-mono text-[9px] uppercase tracking-wider text-primary sm:block">
            Select a tool to explore
          </span>
        </div>

        {/* Orbit + inspector */}
        <div className="grid items-stretch gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="min-w-0">
            <ToolOrbit k={k} onTurn={turnTo} onKeyStep={stepBy} />

            {/* Orbit controls */}
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                aria-label="Previous tool"
                onClick={() => stepBy(-1)}
                className="inline-flex size-11 items-center justify-center rounded-full border border-white/10 bg-surface/50 text-muted backdrop-blur-xl transition-colors duration-300 hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="min-w-28 text-center font-mono text-[10px] uppercase tracking-widest text-muted">
                {tool.stage} · {tool.name}
              </span>

              <button
                type="button"
                aria-label="Next tool"
                onClick={() => stepBy(1)}
                className="inline-flex size-11 items-center justify-center rounded-full border border-white/10 bg-surface/50 text-muted backdrop-blur-xl transition-colors duration-300 hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <WorkspaceInspector
            tool={tool}
            index={selected}
            running={running}
            onStep={stepBy}
          />
        </div>

        {/* Workflow */}
        <PipelineTrack
          selected={selected}
          running={running}
          onSelect={selectStage}
          onToggleRun={toggleRun}
        />

        {/* Bottom signature */}
        <div className="mt-12 flex items-center justify-between gap-4 border-t border-white/[0.08] pt-6">
          <div className="flex items-center gap-3">
            <span className="h-px w-6 bg-primary/50" />
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
              From Code to Deployment
            </span>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <Workflow size={15} className="text-primary" />
            <span className="font-mono text-[9px] uppercase tracking-widest text-primary">
              Build. Manage. Deploy.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
