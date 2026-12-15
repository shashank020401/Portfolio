import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import type { IconType } from "react-icons";
import {
  SiReact,
  SiTypescript,
  SiJavascript,
  SiTailwindcss,
  SiNodedotjs,
  SiExpress,
  SiMongodb,
  SiPostgresql,
  SiPrisma,
  SiGit,
  SiGithub,
  SiVercel,
  SiRender,
  SiHtml5,
  SiNeon,
} from "react-icons/si";
import { DiVisualstudio } from "react-icons/di";
import { FaJava } from "react-icons/fa";
import OpenAI from '@lobehub/icons/es/OpenAI/components/Mono';

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

type Group = "Frontend" | "Backend" | "Data" | "Tools";

interface Technology {
  name: string;
  icon: IconType;
  group: Group;
  color: string;
  about: string;
}

const technologies: Technology[] = [
  { name: "React", icon: SiReact, group: "Frontend", color: "#61DAFB", about: "Component-based interfaces that stay fast as they grow." },
  { name: "TypeScript", icon: SiTypescript, group: "Frontend", color: "#4C9BE8", about: "Types that catch mistakes before users do." },
  { name: "JavaScript", icon: SiJavascript, group: "Frontend", color: "#F7DF1E", about: "The language behind interaction on the web." },
  { name: "Tailwind CSS", icon: SiTailwindcss, group: "Frontend", color: "#38BDF8", about: "Utility classes for consistent, custom styling." },
  { name: "HTML5", icon: SiHtml5, group: "Frontend", color: "#FF6B3D", about: "A markup language used to structure and display content on the web." },
  { name: "Node.js", icon: SiNodedotjs, group: "Backend", color: "#6CC24A", about: "JavaScript on the server, for APIs and services." },
  { name: "Express.js", icon: SiExpress, group: "Backend", color: "#E5E7EB", about: "A small, direct framework for HTTP APIs." },
  { name: "ChatGPT", icon: OpenAI, group: "Backend", color: "#10A37F", about: "Generative AI features inside real products." },
  { name: "Java", icon: FaJava, group: "Backend", color: "#F89820", about: "A high-level, object-oriented programming language and software platform." },
  { name: "MongoDB", icon: SiMongodb, group: "Data", color: "#47A248", about: "Flexible document storage for evolving data." },
  { name: "PostgreSQL", icon: SiPostgresql, group: "Data", color: "#7AA7E0", about: "Relational data with strong guarantees." },
  { name: "Prisma", icon: SiPrisma, group: "Data", color: "#5EEAD4", about: "A type-safe bridge between code and database." },
  { name: "Neon", icon: SiNeon, group: "Data", color: "#34D59A", about: "A serverless Postgres database platform for developers." },
  { name: "Git", icon: SiGit, group: "Tools", color: "#F05032", about: "Version history, branching and safe experiments." },
  { name: "GitHub", icon: SiGithub, group: "Tools", color: "#F5F5F5", about: "Code review, collaboration and automation." },
  { name: "Vercel", icon: SiVercel, group: "Tools", color: "#FFFFFF", about: "Frontend deployments with a preview for every change." },
  { name: "Render", icon: SiRender, group: "Tools", color: "#8B9DFF", about: "Hosting for backends, databases and workers." },
  { name: "Visual Studio", icon: DiVisualstudio, group: "Tools", color: "#B07CF0", about: "Microsoft's full-featured IDE, best known for .NET, C#, C++, cloud and game development." },
];

const groups: Group[] = ["Frontend", "Backend", "Data", "Tools"];
const groupColor: Record<Group, string> = {
  Frontend: "#61DAFB",
  Backend: "#A78BFA",
  Data: "#34D59A",
  Tools: "#FF8A5B",
};

const filters = ["All", ...groups] as const;
type Filter = (typeof filters)[number];

const layouts = ["Sphere", "Orbits", "Helix", "Ring"] as const;
type Layout = (typeof layouts)[number];

const homePitch: Record<Layout, number> = {
  Sphere: -0.25,
  Orbits: -0.42,
  Helix: -0.08,
  Ring: -0.38,
};

/* ------------------------------------------------------------------ */
/* 3D math                                                             */
/* ------------------------------------------------------------------ */

type Vec = { x: number; y: number; z: number };

const TAU = Math.PI * 2;
const COUNT = technologies.length;
const FOCAL = 3.4;

const orbitRadius = (g: number) => 0.48 + g * 0.21;
const orbitTiltX = [0.32, -0.26, 0.18, -0.12];
const orbitTiltZ = [-0.35, 0.28, 0.12, -0.14];

function orbitPoint(g: number, angle: number): Vec {
  const r = orbitRadius(g);
  const x = r * Math.cos(angle);
  const z = r * Math.sin(angle);
  const y1 = -z * Math.sin(orbitTiltX[g]);
  const z1 = z * Math.cos(orbitTiltX[g]);
  return {
    x: x * Math.cos(orbitTiltZ[g]) - y1 * Math.sin(orbitTiltZ[g]),
    y: x * Math.sin(orbitTiltZ[g]) + y1 * Math.cos(orbitTiltZ[g]),
    z: z1,
  };
}

function helixPoint(strand: number, k: number): Vec {
  const perStrand = Math.ceil(COUNT / 2);
  const angle = k * 0.72 + strand * Math.PI;
  return {
    x: Math.cos(angle) * 0.62,
    y: (k / (perStrand - 1)) * 1.9 - 0.95,
    z: Math.sin(angle) * 0.62,
  };
}

function ringPoint(a: number): Vec {
  return { x: Math.cos(a) * 1.12, y: Math.sin(a * 3) * 0.16, z: Math.sin(a) * 1.12 };
}

function layoutPoint(layout: Layout, i: number, time: number): Vec {
  if (layout === "Sphere") {
    const y = 1 - ((i + 0.5) / COUNT) * 2;
    const r = Math.sqrt(1 - y * y);
    const a = i * Math.PI * (3 - Math.sqrt(5));
    return { x: Math.cos(a) * r, y, z: Math.sin(a) * r };
  }
  if (layout === "Orbits") {
    const g = groups.indexOf(technologies[i].group);
    const members = technologies.filter((t) => t.group === technologies[i].group);
    const slot = members.indexOf(technologies[i]);
    const speed = (g % 2 ? -1 : 1) * (0.26 - g * 0.04);
    return orbitPoint(g, (slot / members.length) * TAU + g * 0.8 + time * speed);
  }
  if (layout === "Helix") return helixPoint(i % 2, Math.floor(i / 2));
  return ringPoint((i / COUNT) * TAU);
}

function project(p: Vec, yaw: number, pitch: number) {
  const x = p.x * Math.cos(yaw) + p.z * Math.sin(yaw);
  const z1 = -p.x * Math.sin(yaw) + p.z * Math.cos(yaw);
  const y = p.y * Math.cos(pitch) - z1 * Math.sin(pitch);
  const z = p.y * Math.sin(pitch) + z1 * Math.cos(pitch);
  const k = FOCAL / (FOCAL - z);
  return { x: x * k, y: y * k, z, k };
}

const stars = Array.from({ length: 160 }, (_, i) => {
  const rnd = (n: number) => {
    const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  return {
    p: { x: (rnd(1) - 0.5) * 4.6, y: (rnd(2) - 0.5) * 3.4, z: (rnd(3) - 0.5) * 3 },
    size: 0.4 + rnd(4) * 1.4,
    phase: rnd(5) * TAU,
  };
});

/* ------------------------------------------------------------------ */
/* 3D stage                                                            */
/* ------------------------------------------------------------------ */

interface StageProps {
  filter: Filter;
  layout: Layout;
  selected: number | null;
  onSelect: (index: number | null) => void;
  onInteract: () => void;
  onStep: (direction: 1 | -1) => void;
}

function TechStage(props: StageProps) {
  const reduce = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const core = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLButtonElement | null)[]>([]);
  const rotation = useRef({ yaw: 0, pitch: -0.25, spin: 0.0028 });
  const pointer = useRef({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  // The loop reads live props from a ref, so it is created only once
  const live = useRef(props);
  live.current = props;

  useEffect(() => {
    const el = stage.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx) return;

    // Every node starts at the core and bursts outward on first view
    const position: Vec[] = technologies.map(() => ({ x: 0, y: 0, z: 0 }));
    const weight: Record<Layout, number> = { Sphere: 0, Orbits: 0, Helix: 0, Ring: 0 };
    let frame = 0;
    let visible = false;
    let last = performance.now();
    let time = 0;
    let orbitTime = 0;
    let previous: number | null = null;
    let burst = 1;

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(el);

    const render = (now: number) => {
      frame = requestAnimationFrame(render);
      const dt = Math.min((now - last) / 16.67, 3);
      last = now;
      if (!visible) return;

      const { filter, layout, selected } = live.current;
      const ease = (amount: number) => (reduce ? 1 : 1 - Math.pow(1 - amount, dt));
      if (!reduce) {
        time += dt / 60;
        if (selected === null) orbitTime += dt / 60;
      }
      if (selected !== previous) {
        previous = selected;
        burst = 0;
      }
      burst = Math.min(burst + dt / 50, 1);

      /* Canvas sizing */
      const w = el.clientWidth;
      const h = el.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(w, h) * 0.34;

      /* Node positions */
      technologies.forEach((t, i) => {
        const target = layoutPoint(layout, i, orbitTime);
        const boost = filter === "All" ? 1 : t.group === filter ? 1.1 : 0.72;
        const p = position[i];
        p.x += (target.x * boost - p.x) * ease(0.07);
        p.y += (target.y * boost - p.y) * ease(0.07);
        p.z += (target.z * boost - p.z) * ease(0.07);
      });

      /* Camera */
      const rot = rotation.current;
      if (!drag.current?.moved) {
        if (selected !== null) {
          const p = position[selected];
          const yaw = -Math.atan2(p.x, p.z);
          const pitch = Math.atan2(p.y, Math.hypot(p.x, p.z));
          rot.yaw += Math.atan2(Math.sin(yaw - rot.yaw), Math.cos(yaw - rot.yaw)) * ease(0.08);
          rot.pitch += (pitch - rot.pitch) * ease(0.08);
          rot.spin = 0.0028;
        } else {
          if (!reduce && !drag.current) {
            rot.yaw += rot.spin * dt;
            rot.spin += (0.0028 - rot.spin) * ease(0.025);
          }
          rot.pitch += (homePitch[layout] - rot.pitch) * ease(0.04);
        }
      }
      const parallax = reduce || selected !== null ? 0 : 1;
      const yaw = rot.yaw + pointer.current.x * 0.22 * parallax;
      const pitch = rot.pitch - pointer.current.y * 0.16 * parallax;
      const toScreen = (p: Vec) => {
        const s = project(p, yaw, pitch);
        return { x: cx + s.x * radius, y: cy + s.y * radius, z: s.z, k: s.k };
      };

      /* Stars */
      ctx.fillStyle = "#ffffff";
      stars.forEach((s) => {
        const q = project(s.p, yaw * 0.25, pitch * 0.25);
        ctx.globalAlpha = 0.12 + 0.3 * (0.5 + 0.5 * Math.sin(time * 1.6 + s.phase));
        ctx.beginPath();
        ctx.arc(cx + q.x * radius, cy + q.y * radius, s.size * q.k * 0.8, 0, TAU);
        ctx.fill();
      });

      const path = (points: Vec[], color: string, alpha: number, width = 1) => {
        ctx.strokeStyle = color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = width;
        ctx.beginPath();
        points.forEach((p, i) => {
          const q = toScreen(p);
          if (i) ctx.lineTo(q.x, q.y);
          else ctx.moveTo(q.x, q.y);
        });
        ctx.stroke();
      };
      const circle = (r: number, y: number) =>
        Array.from({ length: 73 }, (_, i) => ({
          x: Math.cos((i / 72) * TAU) * r,
          y,
          z: Math.sin((i / 72) * TAU) * r,
        }));

      /* Holographic floor with a sweeping radar beam */
      [0.45, 0.8, 1.15].forEach((r, i) => path(circle(r, 1.22), "#C2F527", 0.16 - i * 0.035));
      for (let s = 0; s < 12; s++) {
        const a = (s / 12) * TAU;
        path([{ x: 0, y: 1.22, z: 0 }, { x: Math.cos(a) * 1.15, y: 1.22, z: Math.sin(a) * 1.15 }], "#C2F527", 0.05);
      }
      for (let s = 0; s < 14; s++) {
        const a = time * 1.1 - s * 0.045;
        path([{ x: 0, y: 1.22, z: 0 }, { x: Math.cos(a) * 1.15, y: 1.22, z: Math.sin(a) * 1.15 }], "#C2F527", 0.22 * (1 - s / 14), 2);
      }

      /* Guides fade in and out with the active formation */
      layouts.forEach((name) => {
        weight[name] += ((name === layout ? 1 : 0) - weight[name]) * ease(0.06);
      });

      groups.forEach((g, gi) => {
        if (weight.Orbits < 0.01) return;
        const orbit = Array.from({ length: 97 }, (_, i) => orbitPoint(gi, (i / 96) * TAU));
        path(orbit, groupColor[g], weight.Orbits * (filter === "All" || filter === g ? 0.45 : 0.08), 1.2);
      });

      if (weight.Helix > 0.01) {
        const steps = (Math.ceil(COUNT / 2) - 1) * 6;
        [0, 1].forEach((strand) =>
          path(
            Array.from({ length: steps + 1 }, (_, i) => helixPoint(strand, i / 6)),
            strand ? "#61DAFB" : "#C2F527",
            weight.Helix * 0.55,
            2,
          ),
        );
        for (let k = 0; k < COUNT / 2; k++) {
          path([helixPoint(0, k), helixPoint(1, k)], "#ffffff", weight.Helix * 0.16);
        }
      }

      if (weight.Ring > 0.01) {
        path(Array.from({ length: 145 }, (_, i) => ringPoint((i / 144) * TAU)), "#C2F527", weight.Ring * 0.4, 1.5);
      }

      /* Constellation lines inside each category */
      groups.forEach((g) => {
        const members = technologies.flatMap((t, i) => (t.group === g ? [position[i]] : []));
        const lit = filter === g;
        path([...members, members[0]], groupColor[g], lit ? 0.6 : weight.Sphere * 0.13, lit ? 1.5 : 1);
      });

      /* Energy beams from the core, with travelling pulses */
      ctx.globalCompositeOperation = "lighter";
      const origin = toScreen({ x: 0, y: 0, z: 0 });
      technologies.forEach((t, i) => {
        const q = toScreen(position[i]);
        const lit = selected === i || filter === t.group;
        ctx.strokeStyle = t.color;
        ctx.globalAlpha = lit ? 0.55 : 0.07;
        ctx.lineWidth = selected === i ? 2.5 : 1;
        ctx.beginPath();
        ctx.moveTo(origin.x, origin.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();

        const travel = (time * 0.45 + i * 0.137) % 1;
        ctx.fillStyle = t.color;
        ctx.globalAlpha = (lit ? 1 : 0.5) * Math.sin(travel * Math.PI);
        ctx.beginPath();
        ctx.arc(origin.x + (q.x - origin.x) * travel, origin.y + (q.y - origin.y) * travel, lit ? 3 : 1.8, 0, TAU);
        ctx.fill();
      });

      /* Shockwave around a newly selected node */
      if (selected !== null && !reduce) {
        const q = toScreen(position[selected]);
        ctx.strokeStyle = technologies[selected].color;
        [0, 0.25].forEach((delay) => {
          const t = Math.max(burst - delay, 0);
          ctx.globalAlpha = (1 - burst) * 0.9;
          ctx.lineWidth = 3 * (1 - t);
          ctx.beginPath();
          ctx.arc(q.x, q.y, 34 + t * 150, 0, TAU);
          ctx.stroke();
        });
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;

      /* Core: z-index sits between the back and front icons */
      if (core.current) {
        core.current.style.transform = `translate(-50%, -50%) rotateX(${pitch * 30}deg) rotateY(${Math.sin(yaw) * 18}deg)`;
        core.current.style.opacity = String(layout === "Helix" ? 0.35 : 1);
      }

      /* Icons */
      const base = w < 500 ? 0.8 : 1;
      technologies.forEach((t, i) => {
        const node = nodes.current[i];
        if (!node) return;
        const q = toScreen(position[i]);
        const depth = Math.max(0, Math.min(1, (q.z + 1) / 2));
        const match = filter === "All" || t.group === filter;
        const active = selected === i;
        const scale = base * q.k * (active ? 1.28 : 0.88);
        node.style.transform = `translate3d(${q.x}px, ${q.y}px, 0) translate(-50%, -50%) scale(${scale})`;
        node.style.zIndex = String(active ? 900 : Math.round(500 + q.z * 200));
        node.style.opacity = String(active ? 1 : match ? 0.28 + depth * 0.72 : 0.1);
        const label = node.lastElementChild as HTMLElement;
        label.style.opacity = String(active ? 1 : Math.max(0, (depth - 0.45) * 2.4));
      });
    };

    frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [reduce]);

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    if (e.pointerType === "mouse") {
      pointer.current.x = (e.clientX - box.left) / box.width - 0.5;
      pointer.current.y = (e.clientY - box.top) / box.height - 0.5;
    }
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      live.current.onInteract();
      live.current.onSelect(null);
    }
    const rot = rotation.current;
    rot.spin = Math.max(-0.09, Math.min(0.09, dx * 0.006));
    rot.yaw += dx * 0.006;
    rot.pitch = Math.max(-1.2, Math.min(1.2, rot.pitch - dy * 0.006));
    d.x = e.clientX;
    d.y = e.clientY;
  };

  const endDrag = () => {
    drag.current = null;
  };

  const handleKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      props.onStep(e.key === "ArrowRight" ? 1 : -1);
    }
    if (e.key === "Escape") {
      props.onInteract();
      props.onSelect(null);
    }
  };

  return (
    <div
      ref={stage}
      tabIndex={0}
      role="group"
      aria-label="Interactive 3D technology map. Use arrow keys to browse."
      onKeyDown={handleKey}
      onPointerDown={(e) => {
        drag.current = { x: e.clientX, y: e.clientY, moved: false };
      }}
      onPointerMove={handleMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={() => {
        endDrag();
        pointer.current = { x: 0, y: 0 };
      }}
      className="relative isolate h-[440px] w-full cursor-grab touch-pan-y select-none rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-primary active:cursor-grabbing sm:h-[640px]"
    >
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full [mask-image:linear-gradient(to_bottom,black_82%,transparent)]" />

      {/* Reactor core */}
      <div
        ref={core}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 z-[500] size-28 transition-opacity [transform-style:preserve-3d] sm:size-40"
      >
        <div className="absolute inset-4 animate-pulse rounded-full bg-primary/30 blur-2xl" />
        {[0, 60, 120].map((angle, i) => (
          <motion.div
            key={angle}
            className="absolute inset-0 rounded-full border border-primary/25 border-t-primary"
            initial={{ rotateX: 68, rotateY: angle }}
            animate={reduce ? undefined : { rotateZ: i % 2 ? -360 : 360 }}
            transition={{ duration: 6 + i * 3, repeat: Infinity, ease: "linear" }}
          />
        ))}
        <div className="absolute inset-[33%] rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff,#C2F527_38%,#1a2405_82%)] shadow-[0_0_60px_#C2F52799]" />
      </div>

      {technologies.map((t, i) => {
        const Icon = t.icon;
        const active = props.selected === i;
        return (
          <button
            key={t.name}
            type="button"
            ref={(node) => {
              nodes.current[i] = node;
            }}
            onClick={() => {
              props.onInteract();
              props.onSelect(active ? null : i);
            }}
            onFocus={(e) => {
              if (e.currentTarget.matches(":focus-visible")) {
                props.onInteract();
                props.onSelect(i);
              }
            }}
            aria-label={t.name}
            aria-pressed={active}
            className="group absolute left-0 top-0 rounded-2xl opacity-0 outline-none will-change-transform focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span
              className="relative flex size-14 items-center justify-center overflow-hidden rounded-2xl border transition-[box-shadow,transform] duration-300 group-hover:scale-110 sm:size-16"
              style={{
                color: t.color,
                borderColor: active ? t.color : `${t.color}55`,
                background: `linear-gradient(145deg, ${t.color}2e, #0b0d10 55%, #050607)`,
                boxShadow: active
                  ? `0 0 50px ${t.color}aa, inset 0 0 24px ${t.color}55`
                  : `0 0 18px ${t.color}26, inset 0 1px 0 rgba(255,255,255,0.18), 0 14px 30px rgba(0,0,0,0.55)`,
              }}
            >
              <span className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/15 to-transparent" />
              <Icon className="relative size-7 sm:size-8" />
            </span>
            <span className="absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white">
              {t.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Holographic info card                                               */
/* ------------------------------------------------------------------ */

function HoloCard({ current, filter }: { current: Technology | null; filter: Filter }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(my, [0, 1], [10, -10]), { stiffness: 180, damping: 18 });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-12, 12]), { stiffness: 180, damping: 18 });
  const glareX = useTransform(mx, (v) => `${v * 100}%`);
  const glareY = useTransform(my, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(260px circle at ${glareX} ${glareY}, rgba(255,255,255,0.13), transparent 70%)`;

  const color = current?.color ?? (filter === "All" ? "#C2F527" : groupColor[filter]);
  const list = technologies.filter((t) => filter === "All" || t.group === filter);
  const Icon = current?.icon;

  return (
    <div className="mt-7 [perspective:900px]">
      <motion.div
        onPointerMove={(e) => {
          if (reduce) return;
          const box = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - box.left) / box.width);
          my.set((e.clientY - box.top) / box.height);
        }}
        onPointerLeave={() => {
          mx.set(0.5);
          my.set(0.5);
        }}
        style={{ rotateX, rotateY, borderColor: `${color}55`, boxShadow: `0 20px 60px -20px ${color}55` }}
        className="relative min-h-[172px] overflow-hidden rounded-3xl border bg-white/[0.04] p-6 backdrop-blur-xl [transform-style:preserve-3d]"
      >
        <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: glare }} />
        <div aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div
              key={current?.name ?? filter}
              initial={reduce ? false : { opacity: 0, y: 14, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: reduce ? 0 : -14, filter: reduce ? "blur(0px)" : "blur(8px)" }}
              transition={{ duration: 0.22 }}
            >
              <div className="flex items-center gap-4">
                <span
                  className="flex size-12 shrink-0 items-center justify-center rounded-2xl text-xl font-black"
                  style={{ color, background: `${color}1f`, boxShadow: `inset 0 0 18px ${color}33` }}
                >
                  {Icon ? <Icon className="size-6" /> : list.length}
                </span>
                <div>
                  <h3 className="text-2xl font-bold" style={{ color }}>
                    {current?.name ?? (filter === "All" ? "Full stack" : filter)}
                  </h3>
                  <p className="text-xs font-semibold text-muted">
                    {current?.group ?? `${list.length} technologies`}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                {current?.about ?? list.map((t) => t.name).join(" · ")}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export default function TechMarquee() {
  const reduce = useReducedMotion();
  const [filter, setFilter] = useState<Filter>("All");
  const [layout, setLayout] = useState<Layout>("Sphere");
  const [selected, setSelected] = useState<number | null>(null);
  const [touring, setTouring] = useState(false);
  const current = selected === null ? null : technologies[selected];

  const visibleIndexes = useMemo(
    () => technologies.flatMap((t, i) => (filter === "All" || t.group === filter ? [i] : [])),
    [filter],
  );

  const advance = (direction: 1 | -1) => {
    setSelected((previous) => {
      const at = previous === null ? -1 : visibleIndexes.indexOf(previous);
      const next = at < 0 ? (direction === 1 ? 0 : visibleIndexes.length - 1) : at + direction;
      return visibleIndexes[(next + visibleIndexes.length) % visibleIndexes.length];
    });
  };

  const step = (direction: 1 | -1) => {
    setTouring(false);
    advance(direction);
  };

  useEffect(() => {
    if (!touring) return;
    advance(1);
    const timer = window.setInterval(() => advance(1), 2600);
    return () => window.clearInterval(timer);
    // advance depends only on visibleIndexes
  }, [touring, visibleIndexes]);

  const control =
    "flex size-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-foreground hover:border-primary/60 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary";

  return (
    <section
      id="technologies"
      className="relative isolate w-full overflow-hidden border-y border-white/[0.06] section-space"
    >
      {/* Ambient aurora */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-40 top-10 size-[480px] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute -right-32 bottom-0 size-[520px] rounded-full bg-[#7c3aed]/15 blur-[130px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      </div>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-6 left-1/2 -z-10 -translate-x-1/2 text-[22vw] font-black leading-none text-transparent [-webkit-text-stroke:1px_rgba(194,245,39,0.09)]"
      >
        STACK
      </span>

      <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 lg:grid-cols-[2fr_3fr]">
        <motion.div
          className="min-w-0"
          initial={reduce ? false : { opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <h2 className="text-4xl font-black tracking-tight text-foreground sm:text-6xl">
            Powered by{" "}
            <span className="bg-gradient-to-r from-primary via-[#8ef5c4] to-[#61DAFB] bg-clip-text text-transparent">
              technology.
            </span>
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
            Drag to spin, switch the formation, or tap any icon to pull it forward.
          </p>

          <div className="mt-8 flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => {
                  setFilter(f);
                  setSelected(null);
                  setTouring(false);
                }}
                className="relative rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary"
              >
                {filter === f && (
                  <motion.span
                    layoutId="tech-filter"
                    className="absolute inset-0 rounded-full bg-primary shadow-[0_0_24px_#C2F52766]"
                  />
                )}
                <span className={`relative ${filter === f ? "text-black" : ""}`}>{f}</span>
              </button>
            ))}
          </div>

          <HoloCard current={current} filter={filter} />

          <Link
            to="/skills"
            className="group mt-8 inline-flex items-center gap-3 rounded-full border border-primary/40 bg-primary/5 px-6 py-3 text-sm font-semibold text-primary hover:bg-primary/10"
          >
            Explore my tech stack
            <ArrowUpRight
              size={17}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </motion.div>

        <div className="min-w-0">
          <TechStage
            filter={filter}
            layout={layout}
            selected={selected}
            onSelect={setSelected}
            onInteract={() => setTouring(false)}
            onStep={step}
          />

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <div className="flex rounded-full border border-white/10 bg-black/40 p-1 backdrop-blur-xl">
              {layouts.map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={layout === l}
                  onClick={() => {
                    setLayout(l);
                    setSelected(null);
                    setTouring(false);
                  }}
                  className="relative rounded-full px-3.5 py-2 text-xs font-bold text-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary sm:px-5"
                >
                  {layout === l && (
                    <motion.span layoutId="tech-layout" className="absolute inset-0 rounded-full bg-white" />
                  )}
                  <span className={`relative ${layout === l ? "text-black" : ""}`}>{l}</span>
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button type="button" aria-label="Previous technology" onClick={() => step(-1)} className={control}>
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                aria-label={touring ? "Pause tour" : "Start auto tour"}
                onClick={() => setTouring((v) => !v)}
                className={control}
              >
                {touring ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <button type="button" aria-label="Next technology" onClick={() => step(1)} className={control}>
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}