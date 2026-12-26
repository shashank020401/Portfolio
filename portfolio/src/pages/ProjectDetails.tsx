import { useEffect, useRef, useState, type PointerEvent } from "react";

import { Link, useParams } from "react-router-dom";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Globe2,
  Layers3,
  Code2,
  CalendarDays,
  CheckCircle2,
  Maximize2,
  X,
  Sparkles,
  Monitor,
  Terminal,
  ChevronRight,
  FolderOpen,
  ImageOff,
  type LucideIcon,
  Zap,
  Box,
  Workflow,
  Cpu,
} from "lucide-react";

import {
  SiGithub,
  SiReact,
  SiTypescript,
  SiJavascript,
  SiTailwindcss,
  SiNodedotjs,
  SiExpress,
  SiMongodb,
  SiPostgresql,
  SiPrisma,
  SiGooglegemini,
  SiHtml5,
  SiVite,
  SiVercel,
  SiJsonwebtokens,
} from "react-icons/si";

import useProjects from "../hooks/useProjects.ts";
import type { Project } from "../data/projects";
import { FaCss3Alt } from "react-icons/fa";
// ============================================================
// CONSTANTS
// ============================================================

const EASE = [0.22, 1, 0.36, 1] as const;

const SPRING = {
  stiffness: 120,
  damping: 24,
  mass: 0.8,
};

const featureIcons: LucideIcon[] = [Zap, Layers3, Workflow, Cpu, Box, Code2];

// ============================================================
// TECHNOLOGY ICONS
// ============================================================

const technologyIcons = {
  react: { icon: SiReact, color: "#61DAFB" },
  typescript: { icon: SiTypescript, color: "#3178C6" },
  javascript: { icon: SiJavascript, color: "#F7DF1E" },
  tailwind: { icon: SiTailwindcss, color: "#06B6D4" },
  node: { icon: SiNodedotjs, color: "#339933" },
  express: { icon: SiExpress, color: "#FFFFFF" },
  mongodb: { icon: SiMongodb, color: "#47A248" },
  postgresql: { icon: SiPostgresql, color: "#4169E1" },
  prisma: { icon: SiPrisma, color: "#FFFFFF" },
  gemini: { icon: SiGooglegemini, color: "#8AB4F8" },
  html: { icon: SiHtml5, color: "#E34F26" },
  css: { icon: FaCss3Alt, color: "#1572B6" },
  vite: { icon: SiVite, color: "#646CFF" },
  vercel: { icon: SiVercel, color: "#FFFFFF" },
  jwt: { icon: SiJsonwebtokens, color: "#FFFFFF" },
};

function getTechnology(name: string) {
  const normalized = name.toLowerCase();

  const match = Object.entries(technologyIcons).find(([key]) =>
    normalized.includes(key),
  );

  return (
    match?.[1] ?? {
      icon: Code2,
      color: "#C2F527",
    }
  );
}

// ============================================================
// PROJECT IMAGE
// ============================================================

function ProjectImage({
  project,
  className = "",
}: {
  project: Project;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!project.image || failed) {
    return (
      <div
        className={`
          flex flex-col items-center justify-center
          gap-5 bg-background text-muted
          ${className}
        `}
      >
        <div
          className="
            flex size-24 items-center justify-center
            rounded-3xl border border-primary/20
            bg-primary/5 text-primary
          "
        >
          <Monitor size={42} strokeWidth={1.2} />
        </div>

        <span className="font-display text-2xl font-bold">{project.name}</span>

        <span className="font-mono text-xs uppercase tracking-widest">
          Project Preview
        </span>
      </div>
    );
  }

  return (
    <img
      src={project.image}
      alt={`${project.name} website preview`}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

// ============================================================
// FULLSCREEN IMAGE PREVIEW
// ============================================================

function ImagePreview({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;

    dialog?.showModal();

    document.body.style.overflow = "hidden";

    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="preview-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="
        fixed inset-0 m-auto w-[95vw]
        max-w-[1400px] overflow-hidden
        rounded-3xl border border-white/15
        bg-surface text-foreground
        backdrop:bg-black/90
        backdrop:backdrop-blur-xl
      "
    >
      <div
        className="
          flex items-center justify-between
          gap-4 border-b border-white/10 p-5
        "
      >
        <div>
          <p className="font-mono text-[10px] uppercase text-primary">
            Project Preview
          </p>

          <h2
            id="preview-title"
            className="mt-1 font-display text-lg font-bold"
          >
            {project.name}
          </h2>
        </div>

        <button
          autoFocus
          type="button"
          onClick={onClose}
          aria-label="Close project preview"
          className="
            flex size-10 items-center justify-center
            rounded-xl border border-white/10
            text-muted transition-colors
            hover:border-primary/30 hover:text-primary
          "
        >
          <X size={20} />
        </button>
      </div>

      <div className="bg-background p-3 sm:p-6">
        <ProjectImage
          project={project}
          className="
            mx-auto min-h-40 max-h-[75dvh]
            w-full rounded-xl object-contain
          "
        />
      </div>
    </dialog>
  );
}

// ============================================================
// INTERACTIVE 3D BROWSER
// ============================================================

function ProjectBrowser({
  project,
  onPreview,
}: {
  project: Project;
  onPreview: () => void;
}) {
  const reduce = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const smoothX = useSpring(mouseX, SPRING);
  const smoothY = useSpring(mouseY, SPRING);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [8, -8]);

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);

  const spotlight = useTransform(
    [glowX, glowY],
    ([x, y]) =>
      `radial-gradient(
        500px circle at ${x}% ${y}%,
        rgba(194,245,39,0.14),
        transparent 75%
      )`,
  );

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType !== "mouse") return;

    const rect = event.currentTarget.getBoundingClientRect();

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

  let displayUrl = "Project Preview";

  if (project.liveUrl) {
    try {
      displayUrl = new URL(project.liveUrl).hostname;
    } catch {
      displayUrl = "Project Preview";
    }
  }

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 40, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: reduce ? 0 : 1,
        delay: reduce ? 0 : 0.25,
        ease: EASE,
      }}
      className="relative min-w-0"
    >
      {/* Ambient glow */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-[15%]
          rounded-full bg-primary/10 blur-[100px]
        "
      />

      {/* Preview header */}

      <div
        className="
          mb-5 flex items-center justify-between
          gap-3 border-b border-white/10 pb-4
        "
      >
        <div className="flex items-center gap-2">
          <Monitor size={17} className="text-primary" />

          <span
            className="
              font-mono text-[10px] uppercase
              tracking-widest text-muted
            "
          >
            Interactive Project Preview
          </span>
        </div>

        <span
          className="
            hidden font-mono text-[9px]
            tracking-widest text-primary sm:block
          "
        >
          PROJECT / 01
        </span>
      </div>

      {/* 3D perspective container */}

      <div
        onPointerMove={handleMove}
        onPointerLeave={resetPointer}
        className="relative [perspective:1800px]"
      >
        <motion.div
          style={{
            rotateX: reduce ? 0 : rotateX,
            rotateY: reduce ? 0 : rotateY,
          }}
          className="relative [transform-style:preserve-3d]"
        >
          {/* Rear browser layers */}

          <div
            aria-hidden="true"
            className="
              absolute -right-3 top-3 hidden size-full
              rounded-3xl border border-primary/15
              bg-primary/[0.025]
              [transform:translateZ(-30px)_rotateZ(2deg)]
              sm:block
            "
          />

          <div
            aria-hidden="true"
            className="
              absolute -right-6 top-6 hidden size-full
              rounded-3xl border border-primary/10
              bg-primary/[0.015]
              [transform:translateZ(-60px)_rotateZ(4deg)]
              lg:block
            "
          />

          {/* Main browser */}

          <div
            className="
              relative isolate overflow-hidden
              rounded-[24px] border border-white/15
              bg-surface shadow-[0_35px_100px_#00000080]
            "
          >
            <motion.div
              aria-hidden="true"
              style={{ background: spotlight }}
              className="pointer-events-none absolute inset-0 z-10"
            />

            {/* Browser toolbar */}

            <div
              className="
                relative z-20 flex items-center gap-3
                border-b border-white/10
                bg-background/90 px-4 py-4
              "
            >
              <div
                aria-hidden="true"
                className="flex shrink-0 items-center gap-1.5"
              >
                <span className="size-2 rounded-full bg-red-400" />
                <span className="size-2 rounded-full bg-yellow-400" />
                <span className="size-2 rounded-full bg-green-400" />
              </div>

              <div
                className="
                  flex min-w-0 flex-1 items-center
                  justify-center gap-2 rounded-lg
                  border border-white/10
                  bg-surface px-3 py-2
                "
              >
                <Globe2 size={13} className="shrink-0 text-primary" />

                <span className="truncate font-mono text-[10px] text-muted">
                  {displayUrl}
                </span>
              </div>

              <button
                type="button"
                onClick={onPreview}
                aria-label="View fullscreen screenshot"
                title="Fullscreen preview"
                className="
                  flex size-8 shrink-0 items-center
                  justify-center rounded-lg
                  border border-white/10 text-muted
                  transition-colors hover:text-primary
                "
              >
                <Maximize2 size={15} />
              </button>
            </div>

            {/* Screenshot */}

            <button
              type="button"
              onClick={onPreview}
              aria-label={`Enlarge ${project.name} screenshot`}
              className="
                group relative block w-full
                cursor-zoom-in overflow-hidden
              "
            >
              <ProjectImage
                project={project}
                className="
                  aspect-[16/10] w-full object-cover
                  object-top transition-transform
                  duration-700 motion-safe:group-hover:scale-[1.025]
                "
              />

              <div
                className="
                  absolute inset-0 flex items-center
                  justify-center bg-black/40 opacity-0
                  transition-opacity group-hover:opacity-100
                  group-focus-visible:opacity-100
                "
              >
                <span
                  className="
                    flex items-center gap-2 rounded-full
                    border border-white/20 bg-background/90
                    px-5 py-3 text-xs font-semibold
                    text-foreground backdrop-blur-xl
                  "
                >
                  <Maximize2 size={16} className="text-primary" />
                  Expand Preview
                </span>
              </div>
            </button>

            {/* Browser footer */}

            <div
              className="
                flex items-center justify-between
                gap-3 border-t border-white/10
                bg-background/80 p-4
              "
            >
              <div className="flex items-center gap-2">
                <span
                  className="
                    size-1.5 rounded-full bg-primary
                    shadow-[0_0_10px_#C2F527]
                  "
                />

                <span className="font-mono text-[9px] uppercase text-muted">
                  {project.status}
                </span>
              </div>

              <span className="font-mono text-[9px] text-primary">
                {project.year}
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      <div
        className="
          mt-10 flex items-center justify-between
          gap-3 border-t border-white/10 pt-5
        "
      >
        <span className="font-mono text-[9px] uppercase tracking-widest text-muted">
          Designed. Developed. Delivered.
        </span>

        <button
          type="button"
          onClick={onPreview}
          className="
            flex items-center gap-2
            text-xs text-primary hover:underline
          "
        >
          <Maximize2 size={14} />
          Full Preview
        </button>
      </div>
    </motion.div>
  );
}

// ============================================================
// PROJECT ACTION BUTTONS
// ============================================================

function ProjectActions({ project }: { project: Project }) {
  const reduce = useReducedMotion();

  return (
    <div className="flex flex-wrap items-center gap-4">
      {project.liveUrl && (
        <motion.a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          whileHover={reduce ? undefined : { y: -4 }}
          whileTap={reduce ? undefined : { scale: 0.97 }}
          className="
            group inline-flex items-center gap-3
            rounded-full bg-primary px-6 py-4
            text-sm font-bold text-background
            shadow-[0_0_30px_#C2F52725]
            transition-shadow hover:shadow-[0_0_45px_#C2F52750]
          "
        >
          <Globe2 size={18} />
          Live Demo
          <ArrowUpRight
            size={17}
            className="
              transition-transform
              group-hover:-translate-y-0.5
              group-hover:translate-x-0.5
            "
          />
        </motion.a>
      )}

      {project.githubUrl && (
        <motion.a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          whileHover={reduce ? undefined : { y: -4 }}
          whileTap={reduce ? undefined : { scale: 0.97 }}
          className="
            inline-flex items-center gap-3
            rounded-full border border-white/15
            bg-surface/60 px-6 py-4
            text-sm font-semibold backdrop-blur-xl
            transition-colors hover:border-primary/40
            hover:text-primary
          "
        >
          <SiGithub className="size-5" />
          Source Code
          <ArrowUpRight size={16} />
        </motion.a>
      )}
    </div>
  );
}

// ============================================================
// PROJECT HERO
// ============================================================

function ProjectHero({
  project,
  onPreview,
}: {
  project: Project;
  onPreview: () => void;
}) {
  const reduce = useReducedMotion();

  return (
    <section className="relative isolate py-12 sm:py-20">
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0 -z-10
          bg-[linear-gradient(#ffffff04_1px,transparent_1px),linear-gradient(90deg,#ffffff04_1px,transparent_1px)]
          bg-size-[70px_70px]
          mask-[radial-gradient(ellipse_at_center,black,transparent_80%)]
        "
      />

      <div className="mx-auto max-w-[1450px] px-6 sm:px-10 lg:px-16 xl:px-24">
        {/* Breadcrumb */}

        <nav
          aria-label="Breadcrumb"
          className="
            mb-12 flex flex-wrap items-center
            gap-3 text-xs text-muted
          "
        >
          <Link to="/" className="hover:text-primary">
            Home
          </Link>

          <ChevronRight size={13} />

          <Link to="/projects" className="hover:text-primary">
            Projects
          </Link>

          <ChevronRight size={13} />

          <span aria-current="page" className="text-primary">
            {project.name}
          </span>
        </nav>

        <div
          className="
            grid items-center gap-14
            lg:grid-cols-[0.9fr_1.1fr]
            xl:gap-20
          "
        >
          {/* Left content */}

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduce ? 0 : 0.9,
              ease: EASE,
            }}
            className="min-w-0"
          >
            <Link
              to="/projects"
              className="
                mb-8 inline-flex items-center gap-2
                text-xs text-muted transition-colors
                hover:text-primary
              "
            >
              <ArrowLeft size={16} />
              Back to Projects
            </Link>

            <div className="mb-7 flex flex-wrap gap-3">
              <span
                className="
                  rounded-full border border-primary/20
                  bg-primary/5 px-4 py-2
                  font-mono text-[10px] uppercase
                  tracking-widest text-primary
                "
              >
                {project.category}
              </span>

              <span
                className="
                  inline-flex items-center gap-2
                  rounded-full border border-white/10
                  bg-surface/70 px-4 py-2
                  text-xs text-muted
                "
              >
                <span
                  className={`size-1.5 rounded-full ${
                    project.status === "Completed"
                      ? "bg-primary"
                      : "bg-yellow-400"
                  }`}
                />

                {project.status}
              </span>
            </div>

            <h1
              className="
                break-words font-display
                text-[clamp(3.5rem,7vw,7rem)]
                font-bold leading-[0.95]
                tracking-[-0.065em]
              "
            >
              {project.name}
              <span className="text-primary">.</span>
            </h1>

            <div className="mt-6 flex items-center gap-3">
              <span className="h-px w-8 shrink-0 bg-primary" />

              <p
                className="
                  font-mono text-xs uppercase
                  leading-relaxed tracking-widest text-primary
                "
              >
                {project.title}
              </p>
            </div>

            <p
              className="
                mt-7 max-w-xl text-base
                leading-[1.9] text-muted
              "
            >
              {project.description}
            </p>

            <div className="mt-9">
              <ProjectActions project={project} />
            </div>

            {/* Project metadata */}

            <div
              className="
                mt-10 grid grid-cols-2 gap-4
                border-t border-white/10 pt-7
              "
            >
              <div className="flex items-center gap-3">
                <CalendarDays size={20} className="text-primary" />

                <div>
                  <p className="font-mono text-[9px] uppercase text-muted">
                    Project Year
                  </p>

                  <p className="mt-1 text-sm font-semibold">{project.year}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Layers3 size={20} className="text-primary" />

                <div>
                  <p className="font-mono text-[9px] uppercase text-muted">
                    Technologies
                  </p>

                  <p className="mt-1 text-sm font-semibold">
                    {project.technologies.length} Technologies
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right browser */}

          <ProjectBrowser project={project} onPreview={onPreview} />
        </div>
      </div>
    </section>
  );
}

// ============================================================
// SECTION HEADING
// ============================================================

function SectionHeading({
  number,
  label,
  title,
  highlight,
  icon: Icon,
}: {
  number: string;
  label: string;
  title: string;
  highlight: string;
  icon: LucideIcon;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        duration: reduce ? 0 : 0.7,
        ease: EASE,
      }}
      className="mb-10"
    >
      <div
        className="
          mb-5 inline-flex items-center gap-3
          rounded-full border border-primary/20
          bg-primary/5 px-4 py-2
        "
      >
        <Icon size={16} className="text-primary" />

        <span
          className="
            font-mono text-[10px] uppercase
            tracking-widest text-primary
          "
        >
          {label} / {number}
        </span>
      </div>

      <h2
        className="
          font-display text-[clamp(2.5rem,5vw,4.5rem)]
          font-bold leading-[1.05] tracking-[-0.055em]
        "
      >
        {title} <span className="text-primary">{highlight}</span>
      </h2>
    </motion.div>
  );
}

// ============================================================
// PROJECT OVERVIEW
// ============================================================

function ProjectOverview({ project }: { project: Project }) {
  const reduce = useReducedMotion();

  return (
    <section className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-[1450px] px-6 sm:px-10 lg:px-16 xl:px-24">
        <SectionHeading
          number="02"
          label="Project Overview"
          title="Behind the"
          highlight="project."
          icon={FolderOpen}
        />

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{
            duration: reduce ? 0 : 0.8,
            ease: EASE,
          }}
          className="
            relative isolate overflow-hidden
            rounded-[30px] border border-white/10
            bg-surface/70 p-7 backdrop-blur-xl
            sm:p-10 lg:p-12
          "
        >
          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute
              -right-20 -top-20 -z-10
              size-80 rounded-full
              bg-primary/[0.06] blur-[100px]
            "
          />

          <div
            className="
              grid items-center gap-10
              lg:grid-cols-[1.4fr_0.6fr]
            "
          >
            <div>
              <div className="mb-6 flex items-center gap-3">
                <div
                  className="
                    flex size-12 items-center justify-center
                    rounded-2xl border border-primary/20
                    bg-primary/10 text-primary
                  "
                >
                  <Terminal size={23} />
                </div>

                <div>
                  <p className="font-mono text-[9px] uppercase text-primary">
                    Project Introduction
                  </p>

                  <h3 className="mt-1 font-display text-xl font-bold">
                    About {project.name}
                  </h3>
                </div>
              </div>

              <p
                className="
                  whitespace-pre-line text-base
                  leading-[1.95] text-muted sm:text-lg
                "
              >
                {project.overview || project.description}
              </p>
            </div>

            {/* Technical summary */}

            <div
              className="
                space-y-5 rounded-2xl
                border border-white/10
                bg-background/70 p-6
              "
            >
              <p className="font-mono text-[10px] uppercase tracking-widest text-primary">
                Project Information
              </p>

              {[
                ["Name", project.name],
                ["Category", project.category],
                ["Year", project.year],
                ["Status", project.status],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="
                    flex flex-wrap items-center
                    justify-between gap-3
                    border-b border-white/[0.06] pb-4
                    last:border-0 last:pb-0
                  "
                >
                  <span className="text-xs text-muted">{label}</span>

                  <span className="text-sm font-semibold">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ============================================================
// TECHNOLOGY CARD
// ============================================================

function TechnologyCard({ name, index }: { name: string; index: number }) {
  const reduce = useReducedMotion();

  const { icon: Icon, color } = getTechnology(name);

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        duration: reduce ? 0 : 0.5,
        delay: reduce ? 0 : Math.min(index * 0.06, 0.4),
        ease: EASE,
      }}
      whileHover={reduce ? undefined : { y: -8, rotateX: 5, rotateY: -5 }}
      className="
        group relative isolate overflow-hidden
        rounded-[22px] border border-white/10
        bg-surface/70 p-6 backdrop-blur-xl
        transition-colors hover:border-primary/30
      "
    >
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(circle at 50% 0%, ${color}18, transparent 70%)`,
        }}
        className="
          pointer-events-none absolute inset-0
          -z-10 opacity-0 transition-opacity
          duration-500 group-hover:opacity-100
        "
      />

      <div className="flex flex-col items-center gap-5 text-center">
        <motion.div
          whileHover={reduce ? undefined : { rotateY: 25, scale: 1.1 }}
          style={{
            color,
            backgroundColor: `${color}10`,
            borderColor: `${color}25`,
          }}
          className="
            flex size-16 items-center justify-center
            rounded-2xl border
            [transform-style:preserve-3d]
          "
        >
          <Icon className="size-8" />
        </motion.div>

        <h3 className="text-sm font-semibold">{name}</h3>
      </div>
    </motion.div>
  );
}

// ============================================================
// TECHNOLOGY STACK
// ============================================================

function TechnologyStack({ project }: { project: Project }) {
  if (!project.technologies.length) return null;

  return (
    <section className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-[1450px] px-6 sm:px-10 lg:px-16 xl:px-24">
        <SectionHeading
          number="03"
          label="Technology Stack"
          title="Powered by"
          highlight="technology."
          icon={Code2}
        />

        <div
          className="
            grid grid-cols-2 gap-4
            sm:grid-cols-3 lg:grid-cols-4
            xl:grid-cols-5
            [perspective:1200px]
          "
        >
          {project.technologies.map((technology, index) => (
            <TechnologyCard
              key={`${technology}-${index}`}
              name={technology}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================
// INTERACTIVE 3D FEATURE CARD
// ============================================================

function FeatureCard({ feature, index }: { feature: string; index: number }) {
  const reduce = useReducedMotion();

  const Icon = featureIcons[index % featureIcons.length];

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const smoothX = useSpring(x, SPRING);
  const smoothY = useSpring(y, SPRING);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [7, -7]);

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType !== "mouse") return;

    const rect = event.currentTarget.getBoundingClientRect();

    x.set(
      Math.max(
        -0.5,
        Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5),
      ),
    );

    y.set(
      Math.max(
        -0.5,
        Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5),
      ),
    );
  }

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        duration: reduce ? 0 : 0.7,
        delay: reduce ? 0 : Math.min(index * 0.08, 0.4),
        ease: EASE,
      }}
      onPointerMove={handleMove}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      className="h-full [perspective:1200px]"
    >
      <motion.div
        style={{
          rotateX: reduce ? 0 : rotateX,
          rotateY: reduce ? 0 : rotateY,
        }}
        className="
          group relative isolate flex h-full
          min-h-[220px] flex-col overflow-hidden
          rounded-[26px] border border-white/10
          bg-surface/70 p-7 backdrop-blur-xl
          transition-colors hover:border-primary/30
        "
      >
        {/* Glow */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -right-12 -top-12 -z-10
            size-40 rounded-full bg-primary/10
            opacity-0 blur-[65px]
            transition-opacity group-hover:opacity-100
          "
        />

        <div className="flex items-start justify-between">
          <div
            className="
              flex size-14 items-center justify-center
              rounded-2xl border border-primary/20
              bg-primary/10 text-primary
              shadow-[0_0_25px_#C2F52710]
            "
          >
            <Icon size={25} strokeWidth={1.7} />
          </div>

          <span
            className="
              font-mono text-xs tracking-widest
              text-muted
            "
          >
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        <h3
          className="
            mt-8 break-words font-display
            text-xl font-semibold leading-relaxed
          "
        >
          {feature}
        </h3>

        <div className="mt-auto flex items-center gap-2 pt-6">
          <CheckCircle2 size={15} className="text-primary" />

          <span className="font-mono text-[9px] uppercase tracking-widest text-muted">
            Project Feature
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// KEY FEATURES
// ============================================================

function KeyFeatures({ project }: { project: Project }) {
  if (!project.features.length) return null;

  return (
    <section className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-[1450px] px-6 sm:px-10 lg:px-16 xl:px-24">
        <SectionHeading
          number="04"
          label="Key Features"
          title="Built with"
          highlight="purpose."
          icon={Sparkles}
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {project.features.map((feature, index) => (
            <FeatureCard
              key={`${feature}-${index}`}
              feature={feature}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================
// PROJECT NAVIGATION
// ============================================================

function ProjectNavigation({
  previous,
  next,
}: {
  previous?: Project;
  next?: Project;
}) {
  const reduce = useReducedMotion();

  return (
    <section className="relative pb-24 pt-16">
      <div className="mx-auto max-w-[1450px] px-6 sm:px-10 lg:px-16 xl:px-24">
        <div className="border-t border-white/10 pt-12">
          <div className="mb-8 flex items-center justify-between gap-4">
            <span
              className="
                font-mono text-[10px] uppercase
                tracking-widest text-primary
              "
            >
              Continue Exploring
            </span>

            <Link
              to="/projects"
              className="
                flex items-center gap-2
                text-xs text-muted hover:text-primary
              "
            >
              All Projects
              <ArrowUpRight size={15} />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {previous && (
              <Link
                to={`/projects/${previous.slug}`}
                className="
                  group flex items-center gap-5
                  rounded-[24px] border border-white/10
                  bg-surface/70 p-6 backdrop-blur-xl
                  transition-colors hover:border-primary/30
                "
              >
                <motion.div
                  whileHover={reduce ? undefined : { x: -4 }}
                  className="
                    flex size-12 shrink-0 items-center
                    justify-center rounded-xl
                    border border-white/10 text-primary
                  "
                >
                  <ArrowLeft size={22} />
                </motion.div>

                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[9px] uppercase tracking-widest text-muted">
                    Previous Project
                  </p>

                  <h3
                    className="
                      mt-2 truncate font-display
                      text-2xl font-bold
                      group-hover:text-primary
                    "
                  >
                    {previous.name}
                  </h3>
                </div>
              </Link>
            )}

            {next && (
              <Link
                to={`/projects/${next.slug}`}
                className="
                  group flex items-center justify-end gap-5
                  rounded-[24px] border border-white/10
                  bg-surface/70 p-6 backdrop-blur-xl
                  transition-colors hover:border-primary/30
                  md:col-start-2
                "
              >
                <div className="min-w-0 flex-1 text-right">
                  <p className="font-mono text-[9px] uppercase tracking-widest text-muted">
                    Next Project
                  </p>

                  <h3
                    className="
                      mt-2 truncate font-display
                      text-2xl font-bold
                      group-hover:text-primary
                    "
                  >
                    {next.name}
                  </h3>
                </div>

                <motion.div
                  whileHover={reduce ? undefined : { x: 4 }}
                  className="
                    flex size-12 shrink-0 items-center
                    justify-center rounded-xl
                    border border-primary/20
                    bg-primary/10 text-primary
                  "
                >
                  <ArrowRight size={22} />
                </motion.div>
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// PROJECT NOT FOUND
// ============================================================

function ProjectNotFound() {
  return (
    <section
      className="
        flex min-h-[70vh] items-center
        justify-center px-6 py-20 text-center
      "
    >
      <div>
        <div
          className="
            mx-auto flex size-24 items-center
            justify-center rounded-3xl
            border border-primary/20
            bg-primary/5 text-primary
          "
        >
          <ImageOff size={42} strokeWidth={1.3} />
        </div>

        <p className="mt-8 font-mono text-sm tracking-widest text-primary">
          ERROR / 404
        </p>

        <h1
          className="
            mt-4 font-display text-5xl
            font-bold tracking-tight
          "
        >
          Project not found<span className="text-primary">.</span>
        </h1>

        <p className="mx-auto mt-5 max-w-md leading-relaxed text-muted">
          This project may have been removed or the requested link is no longer
          available.
        </p>

        <Link
          to="/projects"
          className="
            mt-8 inline-flex items-center gap-3
            rounded-full bg-primary px-6 py-4
            text-sm font-bold text-background
          "
        >
          <ArrowLeft size={18} />
          Back to Projects
        </Link>
      </div>
    </section>
  );
}

// ============================================================
// MAIN PROJECT DETAILS PAGE
// ============================================================

export default function ProjectDetails() {
  const { slug } = useParams<{ slug: string }>();

  const { projects } = useProjects();

  const [previewOpen, setPreviewOpen] = useState(false);

  const currentIndex = projects.findIndex((project) => project.slug === slug);

  const project = projects[currentIndex];

  useEffect(() => {
    setPreviewOpen(false);
  }, [slug]);

  if (!project) {
    return <ProjectNotFound />;
  }

  const previous = currentIndex > 0 ? projects[currentIndex - 1] : undefined;

  const next =
    currentIndex < projects.length - 1 ? projects[currentIndex + 1] : undefined;

  return (
    <div key={project.slug} className="relative w-full overflow-hidden">
      <ProjectHero project={project} onPreview={() => setPreviewOpen(true)} />

      <ProjectOverview project={project} />

      <TechnologyStack project={project} />

      <KeyFeatures project={project} />

      <ProjectNavigation previous={previous} next={next} />

      {previewOpen && (
        <ImagePreview project={project} onClose={() => setPreviewOpen(false)} />
      )}
    </div>
  );
}
