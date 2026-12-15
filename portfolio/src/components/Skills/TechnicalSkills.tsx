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
  Code2,
  Layers3,
  Server,
  Database,
  ArrowUpRight,
  ArrowDown,
  ArrowUp,
  Sparkles,
  Terminal,
  Check,
  Boxes,
  MousePointer2,
  Play,
  Pause,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";

import {
  SiJavascript,
  SiTypescript,
  SiHtml5,
  SiCss,
  SiReact,
  SiTailwindcss,
  SiNodedotjs,
  SiExpress,
  SiMongodb,
  SiPostgresql,
  SiPrisma,
} from "react-icons/si";

import { FaJava } from "react-icons/fa";

import type { IconType } from "react-icons";

// ============================================================
// TYPES
// ============================================================

interface Technology {
  name: string;
  icon: IconType | LucideIcon;
  color: string;
  description: string;
}

interface SkillCategory {
  id: string;
  title: string;
  /** short label used by the tabs */
  label: string;
  /** "<layer number> / <name>" – layer 01 is the foundation (bottom of the stack) */
  subtitle: string;
  icon: LucideIcon;
  description: string;
  technologies: Technology[];
  applications: string[];
}

// ============================================================
// CONSTANTS
// ============================================================

const EASE = [0.22, 1, 0.36, 1] as const;

const SPRING = { stiffness: 80, damping: 18, mass: 0.8 };

// 3D stack geometry
const PLATE = 300; // slab edge length in px
const GAP_OPEN = 92; // distance between layers (exploded)
const GAP_CLOSED = 34; // distance between layers (collapsed)
const EXTRA_OPEN = 108; // how far layers above the active one lift away
const EXTRA_CLOSED = 46;
const TILE_LIFT = 46; // how high a technology floats above its slab
const BASE_X = 58; // camera tilt
const BASE_Z = -38; // camera turn
const STAGE_Y = 64; // vertical centring of the stack

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

// ============================================================
// TECHNICAL SKILLS DATA
// Listed top of the stack first: what people see → what it stands on.
// ============================================================

const skillCategories: SkillCategory[] = [
  {
    id: "frontend",
    title: "Frontend Development",
    label: "Frontend",
    subtitle: "04 / User Experience",
    icon: Layers3,
    description:
      "Creating responsive, accessible and visually engaging user interfaces with modern web technologies.",
    technologies: [
      {
        name: "HTML5",
        icon: SiHtml5,
        color: "#E34F26",
        description: "Semantic and accessible webpage structure.",
      },
      {
        name: "CSS3",
        icon: SiCss,
        color: "#1572B6",
        description: "Responsive layouts, styling and animations.",
      },
      {
        name: "React.js",
        icon: SiReact,
        color: "#61DAFB",
        description: "Reusable components and interactive user interfaces.",
      },
      {
        name: "Tailwind CSS",
        icon: SiTailwindcss,
        color: "#06B6D4",
        description: "Utility-first styling and responsive interface design.",
      },
    ],
    applications: [
      "Responsive Web Design",
      "Component Architecture",
      "Interactive UI Development",
    ],
  },
  {
    id: "backend",
    title: "Backend Development",
    label: "Backend",
    subtitle: "03 / Application Logic",
    icon: Server,
    description:
      "Developing server-side functionality, RESTful APIs and application business logic.",
    technologies: [
      {
        name: "Node.js",
        icon: SiNodedotjs,
        color: "#68A063",
        description: "Server-side JavaScript application development.",
      },
      {
        name: "Express.js",
        icon: SiExpress,
        color: "#F8FAFC",
        description: "API development, routing and middleware.",
      },
      {
        name: "REST APIs",
        icon: Boxes,
        color: "#C2F527",
        description: "Communication between frontend and backend systems.",
      },
    ],
    applications: [
      "RESTful API Development",
      "Server-Side Logic",
      "Client-Server Integration",
    ],
  },
  {
    id: "database",
    title: "Database Management",
    label: "Database",
    subtitle: "02 / Data Architecture",
    icon: Database,
    description:
      "Working with relational and non-relational databases to organize and manage application data.",
    technologies: [
      {
        name: "MongoDB",
        icon: SiMongodb,
        color: "#47A248",
        description: "Flexible document-oriented data management.",
      },
      {
        name: "PostgreSQL",
        icon: SiPostgresql,
        color: "#4169E1",
        description: "Relational databases and structured queries.",
      },
      {
        name: "Prisma ORM",
        icon: SiPrisma,
        color: "#F8FAFC",
        description: "Type-safe database access and schema management.",
      },
    ],
    applications: ["Database Design", "CRUD Operations", "Data Modeling"],
  },
  {
    id: "programming",
    title: "Programming",
    label: "Programming",
    subtitle: "01 / Core Languages",
    icon: Code2,
    description:
      "Writing structured, maintainable code and developing logical problem-solving skills.",
    technologies: [
      {
        name: "Java",
        icon: FaJava,
        color: "#ED8B00",
        description: "Object-oriented programming and problem-solving.",
      },
      {
        name: "JavaScript",
        icon: SiJavascript,
        color: "#F7DF1E",
        description:
          "Dynamic application logic and interactive web experiences.",
      },
      {
        name: "TypeScript",
        icon: SiTypescript,
        color: "#3178C6",
        description: "Type-safe and maintainable application development.",
      },
    ],
    applications: [
      "Object-Oriented Programming",
      "Problem Solving",
      "Type-Safe Development",
    ],
  },
];

const layerCount = skillCategories.length;

/** Layer number shown on the slab: the bottom of the stack is 01. */
const levelAt = (index: number) => layerCount - index;

// Floating light motes drifting up through the stack (deterministic, SSR-safe)
const MOTES = Array.from({ length: 22 }, (_, i) => {
  const s = (n: number) => {
    const x = Math.sin(i * 97.13 + n * 31.7) * 10000;
    return x - Math.floor(x);
  };
  return {
    x: (s(1) - 0.5) * 600,
    y: (s(2) - 0.5) * 600,
    z0: s(3) * 120,
    z1: 220 + s(4) * 300,
    duration: 6 + s(5) * 7,
    size: 2 + s(6) * 2.5,
    delay: s(7) * 5,
  };
});

// ============================================================
// STACK TILE  (a technology floating above its slab)
// ============================================================

function StackTile({
  technology,
  index,
  count,
  selected,
  dimmed,
  rx,
  rz,
  isDrag,
  onSelect,
}: {
  technology: Technology;
  index: number;
  count: number;
  selected: boolean;
  dimmed: boolean;
  rx: MotionValue<number>;
  rz: MotionValue<number>;
  isDrag: () => boolean;
  onSelect: () => void;
}) {
  const reduce = useReducedMotion();
  const Icon = technology.icon;

  // Cancel the stage rotation so the tile always faces the viewer.
  const billboard = useTransform(
    [rx, rz],
    (latest: number[]) =>
      `translateZ(${TILE_LIFT}px) rotateZ(${-latest[1]}deg) rotateX(${-latest[0]}deg)`,
  );

  const left = `${((index + 0.5) / count) * 100}%`;
  const top = index % 2 === 0 ? "40%" : "60%";

  return (
    <>
      {/* Landing ring etched on the slab */}
      <span
        aria-hidden="true"
        style={{
          left,
          top,
          borderColor: selected ? technology.color : "#ffffff22",
          boxShadow: selected ? `0 0 24px ${technology.color}55` : undefined,
        }}
        className="pointer-events-none absolute size-14 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-[border-color,box-shadow] duration-500"
      />

      {selected && !reduce && (
        <motion.span
          aria-hidden="true"
          style={{ left, top, borderColor: technology.color }}
          animate={{ scale: [1, 1.9], opacity: [0.6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
          className="pointer-events-none absolute size-14 -translate-x-1/2 -translate-y-1/2 rounded-full border"
        />
      )}

      {/* Light tether between slab and tile */}
      <span
        aria-hidden="true"
        style={{
          left,
          top,
          width: 1,
          height: TILE_LIFT,
          transform: "rotateX(90deg)",
          transformOrigin: "top",
          background: `linear-gradient(to bottom, ${technology.color}${
            selected ? "dd" : "44"
          }, transparent)`,
        }}
        className="pointer-events-none absolute"
      />

      <motion.div
        style={{ left, top, transform: billboard }}
        className="absolute -translate-x-1/2 -translate-y-1/2"
      >
        <motion.button
          type="button"
          aria-label={`Select ${technology.name}`}
          aria-pressed={selected}
          onClick={(e) => {
            e.stopPropagation();
            if (isDrag()) return;
            onSelect();
          }}
          onFocus={onSelect}
          animate={{
            y: reduce || !selected ? 0 : [0, -8, 0],
            opacity: dimmed ? 0.5 : 1,
          }}
          transition={{
            y: {
              duration: 2.4,
              repeat: selected && !reduce ? Infinity : 0,
              ease: "easeInOut",
            },
            opacity: { duration: 0.3 },
          }}
          whileHover={reduce ? undefined : { scale: 1.14 }}
          whileTap={reduce ? undefined : { scale: 0.94 }}
          style={{
            boxShadow: selected ? `0 0 32px ${technology.color}40` : undefined,
            borderColor: selected ? `${technology.color}99` : undefined,
          }}
          className={`flex w-16 cursor-pointer flex-col items-center gap-1.5 rounded-xl border p-2 backdrop-blur-sm transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
            selected
              ? "bg-[#161f0c]"
              : "border-white/15 bg-surface hover:border-primary/40"
          }`}
        >
          <Icon
            size={26}
            style={{
              color: technology.color,
              filter: selected
                ? `drop-shadow(0 0 10px ${technology.color}90)`
                : undefined,
            }}
          />
          <span
            className={`w-full truncate text-center font-mono text-[9px] ${
              selected ? "text-foreground" : "text-muted"
            }`}
          >
            {technology.name}
          </span>
        </motion.button>
      </motion.div>
    </>
  );
}

// ============================================================
// SLAB  (one category, one layer of the stack)
// ============================================================

function Slab({
  category,
  level,
  targetZ,
  active,
  hovered,
  introDelay,
  selectedTech,
  rx,
  rz,
  isDrag,
  onSelectCategory,
  onSelectTech,
  onHover,
}: {
  category: SkillCategory;
  level: number;
  targetZ: number;
  active: boolean;
  hovered: boolean;
  introDelay: number;
  selectedTech: string;
  rx: MotionValue<number>;
  rz: MotionValue<number>;
  isDrag: () => boolean;
  onSelectCategory: () => void;
  onSelectTech: (name: string) => void;
  onHover: (hovering: boolean) => void;
}) {
  const reduce = useReducedMotion();
  const Icon = category.icon;

  return (
    <motion.div
      initial={reduce ? false : { z: targetZ + 420, opacity: 0 }}
      animate={{ z: targetZ, opacity: 1 }}
      transition={
        reduce
          ? { duration: 0 }
          : {
              z: {
                type: "spring",
                stiffness: 60,
                damping: 14,
                delay: introDelay,
              },
              opacity: { duration: 0.5, delay: introDelay },
            }
      }
      onClick={() => {
        if (isDrag()) return;
        onSelectCategory();
      }}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      style={{ transformStyle: "preserve-3d" }}
      className="absolute inset-0 cursor-pointer"
    >
      {/* Slab thickness (stacked plates read as a solid edge) */}
      {[-3, -6, -9, -12, -15].map((z, i) => (
        <div
          key={z}
          aria-hidden="true"
          className={`absolute inset-0 rounded-[26px] border transition-colors duration-500 ${
            active
              ? "border-primary/35 bg-[#1a2610]"
              : "border-primary/10 bg-[#10160a]"
          }`}
          style={{
            transform: `translateZ(${z}px)`,
            opacity: 1 - i * 0.05,
          }}
        />
      ))}

      {/* Slab face */}
      <div
        style={{ transformStyle: "preserve-3d" }}
        className={`absolute inset-0 rounded-[26px] border transition-[border-color,background-color,box-shadow] duration-500 ${
          active
            ? "border-primary/70 bg-primary/[0.1] shadow-[0_0_90px_#C2F52740]"
            : hovered
              ? "border-primary/40 bg-surface/55"
              : "border-white/15 bg-surface/40"
        }`}
      >
        {/* Glass sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[26px] bg-linear-to-br from-white/[0.07] via-transparent to-transparent"
        />

        {/* Grid etched into the plate */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[26px] bg-[linear-gradient(#C2F52712_1px,transparent_1px),linear-gradient(90deg,#C2F52712_1px,transparent_1px)] bg-size-[30px_30px]"
        />

        {/* Scanner sweep on the open layer */}
        {active && !reduce && (
          <motion.span
            aria-hidden="true"
            animate={{ top: ["5%", "95%", "5%"] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-x-4 h-px bg-linear-to-r from-transparent via-primary to-transparent shadow-[0_0_16px_#C2F527]"
          />
        )}

        {/* Corner brackets */}
        <span className="pointer-events-none absolute left-3 top-3 size-4 border-l border-t border-primary/60" />
        <span className="pointer-events-none absolute right-3 top-3 size-4 border-r border-t border-primary/60" />
        <span className="pointer-events-none absolute bottom-3 left-3 size-4 border-b border-l border-primary/60" />
        <span className="pointer-events-none absolute bottom-3 right-3 size-4 border-b border-r border-primary/60" />

        {/* Plate label (lies flat on the slab) */}
        <div className="pointer-events-none absolute left-6 top-5 flex items-center gap-2">
          <Icon
            size={16}
            className={active ? "text-primary" : "text-muted"}
            strokeWidth={1.6}
          />
          <span
            className={`font-display text-base font-bold tracking-tight ${
              active ? "text-foreground" : "text-muted"
            }`}
          >
            {category.label}
          </span>
        </div>

        <span
          className={`pointer-events-none absolute bottom-5 left-6 font-mono text-[9px] uppercase tracking-[0.2em] ${
            active ? "text-primary" : "text-muted/70"
          }`}
        >
          Layer {String(level).padStart(2, "0")}
        </span>

        <span
          className={`pointer-events-none absolute bottom-5 right-6 font-mono text-[9px] uppercase tracking-[0.2em] ${
            active ? "text-primary" : "text-muted/70"
          }`}
        >
          {category.technologies.length} tools
        </span>

        {/* Technologies floating above the slab */}
        {category.technologies.map((technology, index) => (
          <StackTile
            key={technology.name}
            technology={technology}
            index={index}
            count={category.technologies.length}
            selected={active && selectedTech === technology.name}
            dimmed={!active}
            rx={rx}
            rz={rz}
            isDrag={isDrag}
            onSelect={() => onSelectTech(technology.name)}
          />
        ))}
      </div>
    </motion.div>
  );
}

// ============================================================
// SMALL CONTROL BUTTON
// ============================================================

function ControlButton({
  icon: Icon,
  label,
  pressed,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  pressed?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium backdrop-blur-xl transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-primary ${
        pressed
          ? "border-primary/50 bg-primary/10 text-primary"
          : "border-white/10 bg-surface/50 text-muted hover:border-primary/30 hover:text-primary"
      }`}
    >
      <Icon size={14} />
      {label}
    </button>
  );
}

// ============================================================
// LAYER STACK  (the exploded, draggable 3D scene)
// ============================================================

function LayerStack({
  activeId,
  selectedTechs,
  exploded,
  tour,
  onSelectCategory,
  onSelectTech,
  onToggleExploded,
  onToggleTour,
}: {
  activeId: string;
  selectedTechs: Record<string, string>;
  exploded: boolean;
  tour: boolean;
  onSelectCategory: (id: string) => void;
  onSelectTech: (categoryId: string, name: string) => void;
  onToggleExploded: () => void;
  onToggleTour: () => void;
}) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const [hoverId, setHoverId] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [grabbing, setGrabbing] = useState(false);

  // Camera: raw targets → springs
  const yaw = useMotionValue(BASE_Z);
  const pitch = useMotionValue(BASE_X);
  const rz = useSpring(yaw, SPRING);
  const rx = useSpring(pitch, SPRING);

  const home = useRef({ yaw: BASE_Z, pitch: BASE_X });
  const pointer = useRef({ x: 0, y: 0, inside: false });
  const drag = useRef({ active: false, moved: 0, x: 0, y: 0 });

  const isDrag = () => drag.current.moved > 6;

  // Responsive scale
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setScale(w < 480 ? 0.56 : w < 640 ? 0.68 : w < 1024 ? 0.86 : 1);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Camera loop: idle sway, or pointer parallax while hovering
  useEffect(() => {
    let raf = 0;

    const loop = (t: number) => {
      let ox = 0;
      let oy = 0;

      if (!reduce) {
        if (pointer.current.inside || drag.current.active) {
          ox = pointer.current.x * 14;
          oy = -pointer.current.y * 6;
        } else {
          ox = Math.sin(t / 2600) * 7;
          oy = Math.cos(t / 3100) * 2.5;
        }
      }

      yaw.set(home.current.yaw + ox);
      pitch.set(home.current.pitch + oy);
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduce, yaw, pitch]);

  // Drag to orbit
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (!d.active) return;

      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      d.x = e.clientX;
      d.y = e.clientY;
      d.moved += Math.abs(dx) + Math.abs(dy);

      if (d.moved > 6) {
        setGrabbing(true);
        home.current.yaw += dx * 0.4;
        home.current.pitch = clamp(home.current.pitch - dy * 0.25, 30, 78);
      }
    };

    const up = () => {
      drag.current.active = false;
      setGrabbing(false);
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  function handleDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag.current = { active: true, moved: 0, x: e.clientX, y: e.clientY };
  }

  function handleMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (!sceneRef.current || e.pointerType !== "mouse") return;
    const rect = sceneRef.current.getBoundingClientRect();
    pointer.current = {
      x: (e.clientX - rect.left) / rect.width - 0.5,
      y: (e.clientY - rect.top) / rect.height - 0.5,
      inside: true,
    };
  }

  function resetView() {
    home.current = { yaw: BASE_Z, pitch: BASE_X };
  }

  const activeIndex = skillCategories.findIndex((c) => c.id === activeId);
  const activeCategory = skillCategories[activeIndex];
  const gap = exploded ? GAP_OPEN : GAP_CLOSED;
  const extra = exploded ? EXTRA_OPEN : EXTRA_CLOSED;
  const pillarHeight = (layerCount - 1) * gap + extra + 56;

  function handleKey(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    // Array order is top-of-stack first.
    const next = clamp(
      activeIndex + (e.key === "ArrowUp" ? -1 : 1),
      0,
      layerCount - 1,
    );
    onSelectCategory(skillCategories[next].id);
  }

  const corners: Array<[number, number, number]> = [
    [14, 14, 0],
    [PLATE - 14, 14, 1.1],
    [14, PLATE - 14, 2.2],
    [PLATE - 14, PLATE - 14, 3.3],
  ];

  return (
    <div className="min-w-0">
      <div
        ref={sceneRef}
        role="group"
        aria-label="3D stack of skill layers. Use arrow up and down to change layer."
        tabIndex={0}
        onKeyDown={handleKey}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerLeave={() => {
          pointer.current.inside = false;
        }}
        style={{ touchAction: "pan-y" }}
        className={`relative h-[440px] w-full select-none rounded-[30px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary/50 sm:h-[560px] lg:h-[660px] ${
          grabbing ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {/* Ground glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[6%] left-1/2 h-28 w-[75%] -translate-x-1/2 rounded-[100%] bg-primary/[0.14] blur-[70px]"
        />

        {/* Live readout */}
        <div className="pointer-events-none absolute left-0 top-0 z-10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeCategory.id}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduce ? 0 : -8 }}
              transition={{ duration: reduce ? 0 : 0.25 }}
              className="rounded-2xl border border-primary/15 bg-background/60 px-4 py-3 backdrop-blur-xl"
            >
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-primary">
                Layer {String(levelAt(activeIndex)).padStart(2, "0")} open
              </p>
              <p className="mt-1 font-display text-lg font-bold tracking-tight text-foreground">
                {activeCategory.title}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <motion.div
          style={{
            width: PLATE,
            height: PLATE,
            marginLeft: -PLATE / 2,
            marginTop: -PLATE / 2,
            y: STAGE_Y * scale,
            scale,
            transformPerspective: 1700,
            rotateX: rx,
            rotateZ: rz,
            transformStyle: "preserve-3d",
          }}
          className="absolute left-1/2 top-1/2"
        >
          {/* Platform: radial glow + counter-rotating rings */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[34%]"
            style={{ transform: "translateZ(-34px)" }}
          >
            <div className="absolute inset-[16%] rounded-full bg-[radial-gradient(circle,#C2F52722,transparent_65%)]" />

            <motion.div
              animate={{ rotate: reduce ? 0 : 360 }}
              transition={{
                duration: 60,
                repeat: reduce ? 0 : Infinity,
                ease: "linear",
              }}
              className="relative size-full rounded-full border border-dashed border-primary/25"
            >
              <span className="absolute left-1/2 top-0 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_24px_#C2F527]" />
              <span className="absolute bottom-0 left-1/2 size-2 -translate-x-1/2 translate-y-1/2 rounded-full bg-primary/60" />
            </motion.div>

            <motion.div
              animate={{ rotate: reduce ? 0 : -360 }}
              transition={{
                duration: 38,
                repeat: reduce ? 0 : Infinity,
                ease: "linear",
              }}
              className="absolute inset-[11%] rounded-full border border-white/10"
            >
              <span className="absolute right-0 top-1/2 size-1.5 -translate-y-1/2 translate-x-1/2 rounded-full bg-white/50" />
            </motion.div>

            <div className="absolute inset-[24%] rounded-full border border-primary/15" />
          </div>

          {/* Pillars threading every layer */}
          {corners.map(([x, y, delay]) => (
            <motion.div
              key={`${x}-${y}`}
              aria-hidden="true"
              initial={false}
              animate={{ height: pillarHeight }}
              transition={{ type: "spring", stiffness: 70, damping: 16 }}
              style={{
                left: x,
                top: y,
                width: 2,
                rotateX: 90,
                transformOrigin: "top",
              }}
              className="pointer-events-none absolute -translate-x-1/2 bg-linear-to-b from-primary/70 via-primary/25 to-transparent"
            >
              {!reduce && (
                <motion.span
                  animate={{ top: ["0%", "100%"] }}
                  transition={{
                    duration: 3.4,
                    repeat: Infinity,
                    ease: "linear",
                    delay,
                  }}
                  className="absolute -left-[3px] size-2 rounded-full bg-primary shadow-[0_0_14px_#C2F527]"
                />
              )}
            </motion.div>
          ))}

          {/* Layers */}
          {skillCategories.map((category, i) => {
            const fromBottom = layerCount - 1 - i;
            const active = i === activeIndex;
            const hovered = hoverId === category.id;

            const targetZ =
              fromBottom * gap +
              (i < activeIndex ? extra : 0) +
              (active ? 18 : 0) +
              (hovered && !active ? 10 : 0);

            return (
              <Slab
                key={category.id}
                category={category}
                level={levelAt(i)}
                targetZ={targetZ}
                active={active}
                hovered={hovered}
                introDelay={fromBottom * 0.16}
                selectedTech={selectedTechs[category.id]}
                rx={rx}
                rz={rz}
                isDrag={isDrag}
                onSelectCategory={() => onSelectCategory(category.id)}
                onSelectTech={(name) => onSelectTech(category.id, name)}
                onHover={(h) => setHoverId(h ? category.id : null)}
              />
            );
          })}

          {/* Light motes */}
          {!reduce &&
            MOTES.map((m, i) => (
              <motion.span
                key={i}
                aria-hidden="true"
                initial={{ z: m.z0, opacity: 0 }}
                animate={{ z: [m.z0, m.z1], opacity: [0, 0.85, 0] }}
                transition={{
                  duration: m.duration,
                  repeat: Infinity,
                  ease: "linear",
                  delay: m.delay,
                }}
                style={{
                  left: "50%",
                  top: "50%",
                  x: m.x,
                  y: m.y,
                  width: m.size,
                  height: m.size,
                }}
                className="pointer-events-none absolute rounded-full bg-primary shadow-[0_0_10px_#C2F527]"
              />
            ))}
        </motion.div>

        {/* Hint */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap font-mono text-[9px] uppercase tracking-widest text-muted"
        >
          <MousePointer2 size={12} className="text-primary" />
          Drag to orbit · Click a layer to open it
        </div>
      </div>

      {/* Scene controls */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <ControlButton
          icon={Layers3}
          label={exploded ? "Collapse stack" : "Explode stack"}
          pressed={exploded}
          onClick={onToggleExploded}
        />
        <ControlButton
          icon={tour ? Pause : Play}
          label={tour ? "Pause tour" : "Auto tour"}
          pressed={tour}
          onClick={onToggleTour}
        />
        <ControlButton icon={RotateCcw} label="Reset view" onClick={resetView} />
      </div>
    </div>
  );
}

// ============================================================
// TECHNOLOGY ICON (detail panel, tilts toward the cursor)
// ============================================================

function TechnologyIcon({
  technology,
  selected,
  onSelect,
}: {
  technology: Technology;
  selected: boolean;
  onSelect: () => void;
}) {
  const reduce = useReducedMotion();
  const Icon = technology.icon;

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const tiltY = useSpring(useTransform(mx, [-0.5, 0.5], [-16, 16]), {
    stiffness: 220,
    damping: 18,
  });
  const tiltX = useSpring(useTransform(my, [-0.5, 0.5], [16, -16]), {
    stiffness: 220,
    damping: 18,
  });

  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      onPointerMove={(e) => {
        if (reduce) return;
        const rect = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - rect.left) / rect.width - 0.5);
        my.set((e.clientY - rect.top) / rect.height - 0.5);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      whileHover={reduce ? undefined : { y: -6, scale: 1.05 }}
      whileTap={reduce ? undefined : { scale: 0.95 }}
      style={{
        rotateX: reduce ? 0 : tiltX,
        rotateY: reduce ? 0 : tiltY,
        transformPerspective: 600,
        borderColor: selected ? `${technology.color}66` : undefined,
      }}
      className={`group/icon relative flex min-w-0 flex-col items-center justify-center gap-3 rounded-2xl border p-4 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-primary ${
        selected
          ? "bg-primary/[0.07]"
          : "border-white/[0.07] bg-background/60 hover:border-primary/25"
      }`}
    >
      <span
        aria-hidden="true"
        style={{ backgroundColor: technology.color }}
        className={`pointer-events-none absolute left-1/2 top-5 size-12 -translate-x-1/2 rounded-full blur-2xl transition-opacity duration-500 ${
          selected ? "opacity-25" : "opacity-0 group-hover/icon:opacity-20"
        }`}
      />

      <motion.div
        animate={selected && !reduce ? { y: [0, -4, 0] } : { y: 0 }}
        transition={{
          duration: 2.5,
          repeat: selected && !reduce ? Infinity : 0,
          ease: "easeInOut",
        }}
        className="relative flex size-12 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.025]"
      >
        <Icon
          size={27}
          style={{
            color: technology.color,
            filter: selected
              ? `drop-shadow(0 0 12px ${technology.color}70)`
              : undefined,
          }}
        />
      </motion.div>

      <span
        className={`text-center text-[11px] font-medium leading-relaxed ${
          selected
            ? "text-primary"
            : "text-muted group-hover/icon:text-foreground"
        }`}
      >
        {technology.name}
      </span>

      {selected && (
        <span
          aria-hidden="true"
          className="absolute right-2 top-2 size-1.5 rounded-full bg-primary shadow-[0_0_10px_#C2F527]"
        />
      )}
    </motion.button>
  );
}

// ============================================================
// CATEGORY EMBLEM
// ============================================================

function CategoryEmblem({ icon: Icon }: { icon: LucideIcon }) {
  const reduce = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="relative flex size-20 shrink-0 items-center justify-center [perspective:700px]"
    >
      <div className="absolute inset-0 rounded-full bg-primary/10 blur-2xl" />

      <motion.div
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 rounded-full border border-dashed border-primary/25"
      >
        <span className="absolute left-1/2 top-0 size-1.5 rounded-full bg-primary shadow-[0_0_12px_#C2F527]" />
      </motion.div>

      <motion.div
        animate={
          reduce
            ? undefined
            : { rotateX: [10, -10, 10], rotateY: [-15, 15, -15] }
        }
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="relative size-14 [transform-style:preserve-3d]"
      >
        {Array.from({ length: 5 }).map((_, index) => (
          <span
            key={index}
            style={{ transform: `translateZ(${-index * 3}px)` }}
            className="absolute inset-0 rounded-2xl border border-primary/20 bg-[#18210e]"
          />
        ))}

        <div className="absolute inset-0 flex items-center justify-center rounded-2xl border border-primary/40 bg-linear-to-br from-primary/20 to-background shadow-[0_0_25px_#C2F52715] [transform:translateZ(3px)]">
          <Icon
            size={27}
            strokeWidth={1.5}
            className="text-primary drop-shadow-[0_0_8px_#C2F52760]"
          />
        </div>
      </motion.div>
    </div>
  );
}

// ============================================================
// STACK LINK  (jump to the layer below / above)
// ============================================================

function StackLink({
  label,
  target,
  fallback,
  arrow: Arrow,
  onGo,
}: {
  label: string;
  target?: SkillCategory;
  fallback: string;
  arrow: LucideIcon;
  onGo: (id: string) => void;
}) {
  const content = (
    <>
      <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
        <Arrow size={11} className="text-primary" />
        {label}
      </span>
      <span className="mt-1.5 block text-xs font-semibold text-foreground">
        {target ? target.label : fallback}
      </span>
    </>
  );

  if (!target) {
    return (
      <div className="rounded-xl border border-white/[0.06] bg-background/40 p-3">
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onGo(target.id)}
      className="rounded-xl border border-white/[0.08] bg-background/60 p-3 text-left transition-colors duration-300 hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-primary"
    >
      {content}
    </button>
  );
}

// ============================================================
// DETAIL PANEL  (the open layer)
// ============================================================

function CategoryPanel({
  category,
  level,
  below,
  above,
  selectedTech,
  onSelectTech,
  onSelectCategory,
}: {
  category: SkillCategory;
  level: number;
  below?: SkillCategory;
  above?: SkillCategory;
  selectedTech: string;
  onSelectTech: (name: string) => void;
  onSelectCategory: (id: string) => void;
}) {
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);

  const selected =
    category.technologies.find((t) => t.name === selectedTech) ??
    category.technologies[0];

  const SelectedIcon = selected.icon;

  return (
    <motion.div
      ref={panelRef}
      key={category.id}
      initial={reduce ? false : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24 }}
      transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
      onPointerMove={(e) => {
        const el = panelRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        el.style.setProperty("--my", `${e.clientY - rect.top}px`);
      }}
      className="relative overflow-hidden rounded-[30px] border border-white/[0.08] bg-surface/75 p-6 backdrop-blur-2xl sm:p-8"
    >
      {/* Cursor spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(460px_circle_at_var(--mx,80%)_var(--my,0%),#C2F52714,transparent_60%)]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(#ffffff04_1px,transparent_1px),linear-gradient(90deg,#ffffff04_1px,transparent_1px)] bg-size-[30px_30px] mask-[radial-gradient(ellipse_at_top_right,black,transparent_75%)]"
      />

      <span
        aria-hidden="true"
        className="absolute inset-x-[15%] top-0 h-px bg-linear-to-r from-transparent via-primary/60 to-transparent"
      />

      {/* Header */}
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-primary">
            {category.subtitle}
          </span>

          <h3 className="mt-3 font-display text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl">
            {category.title}
          </h3>
        </div>

        <CategoryEmblem icon={category.icon} />
      </div>

      <p className="relative mt-4 max-w-xl text-sm leading-[1.85] text-muted">
        {category.description}
      </p>

      {/* Technologies */}
      <div
        className={`relative mt-7 grid gap-3 ${
          category.technologies.length === 4
            ? "grid-cols-2 sm:grid-cols-4"
            : "grid-cols-3"
        }`}
      >
        {category.technologies.map((technology) => (
          <TechnologyIcon
            key={technology.name}
            technology={technology}
            selected={selected.name === technology.name}
            onSelect={() => onSelectTech(technology.name)}
          />
        ))}
      </div>

      {/* Inspector */}
      <div className="relative mt-5 min-h-28 overflow-hidden rounded-2xl border border-primary/10 bg-background/70 p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-widest text-muted">
            <Terminal size={13} className="text-primary" />
            Technology Details
          </span>

          <ArrowUpRight size={14} className="text-primary" />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selected.name}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -6 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            className="flex items-start gap-3"
          >
            <div
              style={{ boxShadow: `0 0 22px ${selected.color}30` }}
              className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03]"
            >
              <SelectedIcon size={21} style={{ color: selected.color }} />
            </div>

            <div>
              <h4 className="text-sm font-semibold text-foreground">
                {selected.name}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {selected.description}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Neighbouring layers */}
      <div className="relative mt-5 grid grid-cols-2 gap-3">
        <StackLink
          label="Built on"
          target={below}
          fallback="The foundation"
          arrow={ArrowDown}
          onGo={onSelectCategory}
        />
        <StackLink
          label="Powers"
          target={above}
          fallback="What users see"
          arrow={ArrowUp}
          onGo={onSelectCategory}
        />
      </div>

      {/* Applications */}
      <div className="relative mt-6 border-t border-white/[0.08] pt-5">
        <div className="mb-4 flex items-center justify-between">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
            Practical Applications
          </p>

          <p className="font-mono text-[9px] tracking-wider text-primary">
            LAYER {String(level).padStart(2, "0")} /{" "}
            {String(layerCount).padStart(2, "0")}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {category.applications.map((application) => (
            <span
              key={application}
              className="inline-flex items-center gap-2 rounded-full border border-primary/10 bg-primary/[0.035] px-3 py-2 text-[10px] text-muted"
            >
              <Check size={12} className="shrink-0 text-primary" />
              {application}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================
// CATEGORY TABS
// ============================================================

function CategoryTabs({
  active,
  onChange,
}: {
  active: string;
  onChange: (id: string) => void;
}) {
  const reduce = useReducedMotion();

  return (
    <div
      role="group"
      aria-label="Choose a skill layer"
      className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/[0.08] bg-surface/50 p-3 backdrop-blur-xl"
    >
      {skillCategories.map((category) => {
        const selected = active === category.id;
        const Icon = category.icon;

        return (
          <button
            key={category.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(category.id)}
            className={`relative isolate inline-flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-medium transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-primary ${
              selected ? "text-background" : "text-muted hover:text-primary"
            }`}
          >
            {selected && (
              <motion.span
                layoutId={reduce ? undefined : "active-skill-tab"}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 350, damping: 30 }
                }
                className="absolute inset-0 -z-10 rounded-xl bg-primary shadow-[0_0_24px_#C2F52730]"
              />
            )}

            <Icon size={14} />
            {category.label}
          </button>
        );
      })}
    </div>
  );
}

// ============================================================
// MAIN TECHNICAL SKILLS SECTION
// ============================================================

export default function TechnicalSkills() {
  const reduce = useReducedMotion();

  const [activeId, setActiveId] = useState(skillCategories[0].id);
  const [exploded, setExploded] = useState(true);
  const [tour, setTour] = useState(false);

  const [selectedTechs, setSelectedTechs] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        skillCategories.map((c) => [c.id, c.technologies[0].name]),
      ),
  );

  // Manual choices always end the auto tour.
  function pickCategory(id: string) {
    setTour(false);
    setActiveId(id);
  }

  function selectTech(categoryId: string, name: string) {
    setTour(false);
    setActiveId(categoryId);
    setSelectedTechs((prev) => ({ ...prev, [categoryId]: name }));
  }

  // Auto tour: walks the stack from the foundation upward.
  useEffect(() => {
    if (!tour) return;

    const id = window.setInterval(() => {
      setActiveId((prev) => {
        const i = skillCategories.findIndex((c) => c.id === prev);
        return skillCategories[(i - 1 + layerCount) % layerCount].id;
      });
    }, 3800);

    return () => window.clearInterval(id);
  }, [tour]);

  const activeIndex = Math.max(
    0,
    skillCategories.findIndex((c) => c.id === activeId),
  );
  const activeCategory = skillCategories[activeIndex];

  const technologyCount = skillCategories.reduce(
    (sum, c) => sum + c.technologies.length,
    0,
  );

  return (
    <section
      id="technical-skills"
      className="relative isolate w-full overflow-hidden section-space"
    >
      {/* Ambient lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-1/3 -z-10 size-[500px] rounded-full bg-primary/[0.04] blur-[160px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-2/3 -z-10 size-[450px] rounded-full bg-primary/[0.04] blur-[150px]"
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
              <Code2 size={16} className="text-primary" />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                Technical Skills / 02
              </span>
            </div>

            <h2 className="font-display text-[clamp(2.8rem,6vw,6rem)] font-bold leading-[0.95] tracking-[-0.055em] text-foreground">
              My technical
              <span className="mt-2 block text-primary">ecosystem.</span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-[1.85] text-muted sm:text-base">
            The languages, frameworks and technologies I work with to transform
            ideas into functional, scalable and engaging digital experiences.
          </p>
        </motion.div>

        {/* Layer tabs */}
        <div className="mb-8">
          <CategoryTabs active={activeId} onChange={pickCategory} />
        </div>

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
              {String(layerCount).padStart(2, "0")} Layers ·{" "}
              {String(technologyCount).padStart(2, "0")} Technologies
            </span>
          </div>

          <span className="hidden font-mono text-[9px] uppercase tracking-wider text-primary sm:block">
            Select a technology to explore
          </span>
        </div>

        {/* 3D stack + detail panel */}
        <div className="grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10 xl:gap-14">
          <LayerStack
            activeId={activeId}
            selectedTechs={selectedTechs}
            exploded={exploded}
            tour={tour}
            onSelectCategory={pickCategory}
            onSelectTech={selectTech}
            onToggleExploded={() => setExploded((v) => !v)}
            onToggleTour={() => setTour((v) => !v)}
          />

          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <AnimatePresence mode="wait" initial={false}>
              <CategoryPanel
                key={activeCategory.id}
                category={activeCategory}
                level={levelAt(activeIndex)}
                below={skillCategories[activeIndex + 1]}
                above={skillCategories[activeIndex - 1]}
                selectedTech={selectedTechs[activeCategory.id]}
                onSelectTech={(name) => selectTech(activeCategory.id, name)}
                onSelectCategory={pickCategory}
              />
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom signature */}
        <div className="mt-12 flex items-center justify-between gap-4 border-t border-white/[0.08] pt-6">
          <div className="flex items-center gap-3">
            <span className="h-px w-6 bg-primary/50" />
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
              Knowledge Into Practice
            </span>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <Sparkles size={15} className="text-primary" />
            <span className="font-mono text-[9px] uppercase tracking-widest text-primary">
              Built Through Learning
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}