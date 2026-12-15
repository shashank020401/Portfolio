import {
  useState,
  type PointerEvent,
} from "react";

import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";

import { Link } from "react-router-dom";

import {
  ArrowDown,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Layers3,
  Globe,
  Code2,
  Sparkles,
  ShoppingCart,
  Maximize2,
  Monitor,
  Command,
  ExternalLink,
  FolderOpen,
  Plus,
  Server,
  Layout,
  Boxes,
  type LucideIcon,
} from "lucide-react";

import useProjects from "../../hooks/useProjects";

import type { Project } from "../../data/projects";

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
// PROJECT UTILITIES
// ============================================================

function getProjectIcon(project: Project): LucideIcon {
  switch (project.category) {
    case "Artificial Intelligence":
      return Sparkles;

    case "Frontend":
      return Layout;

    case "Backend":
      return Server;

    case "Full Stack":
      return project.slug === "curato"
        ? ShoppingCart
        : Layers3;

    default:
      return Code2;
  }
}

function getProjectDomain(project: Project): string {
  if (!project.liveUrl) {
    return `${project.slug} / preview`;
  }

  try {
    return new URL(project.liveUrl).hostname;
  } catch {
    return `${project.slug} / preview`;
  }
}

function formatNumber(value: number): string {
  return String(value).padStart(2, "0");
}

// ============================================================
// ANIMATED TEXT REVEAL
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
            : {
                y: "110%",
                opacity: 0,
                rotate: 3,
              }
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
// MAGNETIC EXPLORE BUTTON
// ============================================================

function ExploreButton() {
  const reduce = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, SPRING);
  const springY = useSpring(y, SPRING);

  function handleMove(
    event: PointerEvent<HTMLDivElement>,
  ) {
    if (
      reduce ||
      event.pointerType !== "mouse"
    ) {
      return;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    x.set(
      (event.clientX -
        rect.left -
        rect.width / 2) *
        0.18,
    );

    y.set(
      (event.clientY -
        rect.top -
        rect.height / 2) *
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
        href="#projects-grid"
        style={{
          x: reduce ? 0 : springX,
          y: reduce ? 0 : springY,
        }}
        whileTap={
          reduce
            ? undefined
            : { scale: 0.96 }
        }
        className="
          group relative inline-flex
          items-center gap-4 overflow-hidden
          rounded-full bg-primary
          px-7 py-4 text-sm font-bold
          text-background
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

        <FolderOpen size={19} />

        Explore My Projects

        <ArrowDown
          size={18}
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
// PROJECT SCREENSHOT
// ============================================================

function ProjectImage({
  project,
}: {
  project: Project;
}) {
  const [failed, setFailed] =
    useState(false);

  const Icon = getProjectIcon(project);

  return (
    <div
      className="
        relative aspect-video w-full
        overflow-hidden bg-background
      "
    >
      {project.image && !failed ? (
        <img
          src={project.image}
          alt={`${project.name} application screenshot`}
          onError={() => setFailed(true)}
          draggable={false}
          className="
            size-full object-cover object-top
          "
        />
      ) : (
        <div
          className="
            relative flex size-full
            flex-col items-center
            justify-center overflow-hidden
            bg-linear-to-br from-surface
            via-background to-[#17200c]
          "
        >
          {/* Technical grid */}

          <div
            aria-hidden="true"
            className="
              absolute inset-0
              bg-[linear-gradient(#ffffff06_1px,transparent_1px),linear-gradient(90deg,#ffffff06_1px,transparent_1px)]
              bg-size-[25px_25px]
            "
          />

          {/* Ambient lighting */}

          <div
            aria-hidden="true"
            className="
              absolute size-48 rounded-full
              bg-primary/10 blur-[80px]
            "
          />

          {/* Project icon */}

          <div
            className="
              relative flex size-16
              items-center justify-center
              rounded-2xl border
              border-primary/30 bg-primary/10
              text-primary sm:size-20
            "
          >
            <Icon className="size-8 sm:size-10" />
          </div>

          <p
            className="
              relative mt-4 font-display
              text-3xl font-bold
              text-foreground sm:text-4xl
            "
          >
            {project.name}
            <span className="text-primary">
              .
            </span>
          </p>

          <p
            className="
              relative mt-2 px-4 text-center
              text-xs text-muted
            "
          >
            {project.title}
          </p>

          <span
            className="
              relative mt-4 font-mono
              text-[8px] uppercase
              tracking-widest text-primary/70
            "
          >
            Project Preview
          </span>
        </div>
      )}
    </div>
  );
}

// ============================================================
// DYNAMIC BROWSER WINDOW
// ============================================================

function BrowserWindow({
  project,
  index,
  total,
  decorative = false,
}: {
  project: Project;
  index: number;
  total: number;
  decorative?: boolean;
}) {
  return (
    <div
      className="
        relative overflow-hidden
        rounded-2xl border border-white/15
        bg-surface
        shadow-[0_30px_90px_#00000070]
        sm:rounded-3xl
      "
    >
      {/* Browser toolbar */}

      <div
        className="
          flex items-center gap-3
          border-b border-white/10
          bg-[#111219] px-3 py-3
          sm:px-4
        "
      >
        <div className="flex shrink-0 gap-1.5">
          <span className="size-2 rounded-full bg-[#FF605C]" />
          <span className="size-2 rounded-full bg-[#FFBD44]" />
          <span className="size-2 rounded-full bg-[#00CA4E]" />
        </div>

        {/* Dynamic address bar */}

        <div
          className="
            flex min-w-0 flex-1
            items-center justify-center gap-2
            rounded-lg border border-white/[0.07]
            bg-background/80 px-2 py-2
          "
        >
          <Globe
            size={11}
            className="shrink-0 text-primary"
          />

          <span
            className="
              truncate font-mono
              text-[8px] text-muted
              sm:text-[10px]
            "
          >
            {getProjectDomain(project)}
          </span>
        </div>

        {decorative ? (
          <Maximize2
            size={13}
            className="text-muted"
          />
        ) : project.liveUrl ? (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${project.name} live website`}
            className="
              shrink-0 text-muted
              transition-colors
              hover:text-primary
              focus-visible:outline-2
              focus-visible:outline-primary
            "
          >
            <Maximize2 size={14} />
          </a>
        ) : (
          <Link
            to={`/projects/${project.slug}`}
            aria-label={`View ${project.name} details`}
            className="
              shrink-0 text-muted
              hover:text-primary
            "
          >
            <ArrowUpRight size={14} />
          </Link>
        )}
      </div>

      {/* Dynamic screenshot */}

      <ProjectImage
        key={`${project.id}-${project.image}`}
        project={project}
      />

      {/* Browser footer */}

      <div
        className="
          flex items-center justify-between
          gap-2 border-t border-white/10
          px-4 py-3
        "
      >
        <div className="flex items-center gap-2">
          <span
            className="
              size-1.5 rounded-full
              bg-primary
              shadow-[0_0_10px_#C2F527]
            "
          />

          <span
            className="
              font-mono text-[8px]
              uppercase tracking-wider
              text-muted
            "
          >
            Project Showcase
          </span>
        </div>

        <span className="font-mono text-[9px] text-primary">
          {formatNumber(index + 1)}
          {" / "}
          {formatNumber(total)}
        </span>
      </div>
    </div>
  );
}

// ============================================================
// FLOATING HOLOGRAPHIC LABEL
// ============================================================

function FloatingLabel({
  icon: Icon,
  title,
  subtitle,
  className,
  delay = 0,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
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
          : { y: [0, -10, 0] }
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
        shadow-[0_15px_40px_#00000050]
        backdrop-blur-2xl sm:flex
        ${className}
      `}
    >
      <div
        className="
          flex size-10 shrink-0
          items-center justify-center
          rounded-xl border border-primary/20
          bg-primary/10 text-primary
        "
      >
        <Icon size={19} />
      </div>

      <div>
        <p
          className="
            font-mono text-[8px]
            uppercase tracking-widest
            text-muted
          "
        >
          {subtitle}
        </p>

        <p
          className="
            mt-1 text-xs font-semibold
            text-foreground
          "
        >
          {title}
        </p>
      </div>
    </motion.div>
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
        h-[45%] [perspective:900px]
      "
    >
      <div
        className="
          absolute inset-0 rounded-full
          bg-primary/[0.04] blur-[45px]
        "
      />

      <div
        className="
          absolute inset-0
          [transform:rotateX(70deg)]
          [transform-style:preserve-3d]
        "
      >
        <motion.div
          animate={
            reduce
              ? { rotate: 0 }
              : { rotate: 360 }
          }
          transition={{
            duration: reduce ? 0 : 35,
            repeat: reduce ? 0 : Infinity,
            ease: "linear",
          }}
          className="
            absolute inset-0 rounded-full
            border border-dashed
            border-primary/30
          "
        >
          <span
            className="
              absolute left-1/2 top-0
              size-2 rounded-full bg-primary
              shadow-[0_0_15px_#C2F527]
            "
          />
        </motion.div>

        <div
          className="
            absolute inset-[12%]
            rounded-full border
            border-primary/15
          "
        />

        <motion.div
          animate={
            reduce
              ? { rotate: 0 }
              : { rotate: -360 }
          }
          transition={{
            duration: reduce ? 0 : 25,
            repeat: reduce ? 0 : Infinity,
            ease: "linear",
          }}
          className="
            absolute inset-[25%]
            rounded-full border border-dashed
            border-primary/25
          "
        />

        <div
          className="
            absolute inset-[38%]
            rounded-full border
            border-primary/20 bg-primary/5
          "
        />
      </div>
    </div>
  );
}

// ============================================================
// EMPTY PROJECT SHOWCASE
// ============================================================

function EmptyShowcase() {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={
        reduce
          ? false
          : { opacity: 0, scale: 0.95 }
      }
      animate={{
        opacity: 1,
        scale: 1,
      }}
      transition={{
        duration: reduce ? 0 : 0.7,
      }}
      className="
        relative flex min-h-[480px]
        flex-col items-center
        justify-center overflow-hidden
        rounded-[32px] border
        border-dashed border-primary/25
        bg-surface/50 p-8 text-center
        backdrop-blur-xl
      "
    >
      <div
        aria-hidden="true"
        className="
          absolute size-64 rounded-full
          bg-primary/5 blur-[100px]
        "
      />

      <motion.div
        animate={
          reduce
            ? { y: 0 }
            : { y: [0, -10, 0] }
        }
        transition={{
          duration: reduce ? 0 : 5,
          repeat: reduce ? 0 : Infinity,
          ease: "easeInOut",
        }}
        className="
          relative flex size-24
          items-center justify-center
          rounded-3xl border
          border-primary/25 bg-primary/10
          text-primary
          shadow-[0_0_40px_#C2F52715]
        "
      >
        <Boxes size={44} strokeWidth={1.5} />
      </motion.div>

      <h3
        className="
          relative mt-8 font-display
          text-3xl font-bold
        "
      >
        More ideas.
        <span className="block text-primary">
          Coming soon.
        </span>
      </h3>

      <p
        className="
          relative mt-4 max-w-xs
          text-sm leading-relaxed text-muted
        "
      >
        New projects will appear here as
        they are added to the portfolio.
      </p>

      <a
        href="#projects-grid"
        className="
          relative mt-8 inline-flex
          items-center gap-2 rounded-full
          border border-primary/20
          bg-primary/5 px-5 py-3
          text-xs font-semibold text-primary
          hover:bg-primary/10
        "
      >
        <Plus size={16} />

        Project Collection
      </a>
    </motion.div>
  );
}

// ============================================================
// DYNAMIC PROJECT SHOWCASE
// ============================================================

function ProjectShowcase({
  projects,
}: {
  projects: Project[];
}) {
  const reduce = useReducedMotion();

  // Track project ID instead of index.
  // This preserves selection when projects are edited.

  const [activeId, setActiveId] =
    useState<string | null>(
      projects[0]?.id ?? null,
    );

  const selectedIndex = projects.findIndex(
    (project) => project.id === activeId,
  );

  const activeIndex = Math.max(
    selectedIndex,
    0,
  );

  const activeProject =
    projects[activeIndex];

  const secondaryIndex =
    projects.length > 1
      ? (activeIndex + 1) % projects.length
      : -1;

  const secondaryProject =
    secondaryIndex >= 0
      ? projects[secondaryIndex]
      : undefined;

  // Pointer motion

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const smoothX = useSpring(
    mouseX,
    SPRING,
  );

  const smoothY = useSpring(
    mouseY,
    SPRING,
  );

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
        350px circle at ${x}% ${y}%,
        rgba(194,245,39,0.09),
        transparent 75%
      )`,
  );

  function handleMove(
    event: PointerEvent<HTMLDivElement>,
  ) {
    if (
      reduce ||
      event.pointerType !== "mouse"
    ) {
      return;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    const x = Math.max(
      0,
      Math.min(
        1,
        (event.clientX - rect.left) /
          rect.width,
      ),
    );

    const y = Math.max(
      0,
      Math.min(
        1,
        (event.clientY - rect.top) /
          rect.height,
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

  // Functional carousel navigation

  function navigateProject(direction: number) {
    if (projects.length < 2) return;

    const nextIndex =
      (activeIndex +
        direction +
        projects.length) %
      projects.length;

    setActiveId(
      projects[nextIndex].id,
    );
  }

  // Safe empty state

  if (!activeProject) {
    return <EmptyShowcase />;
  }

  const ActiveIcon =
    getProjectIcon(activeProject);

  return (
    <motion.div
      initial={
        reduce
          ? false
          : {
              opacity: 0,
              scale: 0.92,
              y: 30,
            }
      }
      animate={{
        opacity: 1,
        scale: 1,
        y: 0,
      }}
      transition={{
        duration: reduce ? 0 : 1.2,
        delay: reduce ? 0 : 0.3,
        ease: EASE,
      }}
      className="
        relative mx-auto w-full
        max-w-[700px] min-w-0
      "
    >
      {/* Showcase header */}

      <div
        className="
          flex items-center justify-between
          gap-3 border-b border-white/10
          pb-4
        "
      >
        <div className="flex items-center gap-2">
          <Monitor
            size={17}
            className="text-primary"
          />

          <span
            className="
              font-mono text-[9px]
              uppercase tracking-[0.18em]
              text-muted
            "
          >
            Interactive Project Showcase
          </span>
        </div>

        <span
          className="
            flex shrink-0 items-center gap-2
            rounded-full border
            border-primary/15 bg-primary/5
            px-3 py-1.5 font-mono
            text-[8px] text-primary
          "
        >
          <span className="size-1.5 rounded-full bg-primary" />

          {formatNumber(projects.length)} PROJECTS
        </span>
      </div>

      {/* Interactive 3D scene */}

      <div
        onPointerMove={handleMove}
        onPointerLeave={resetPointer}
        className="
          relative my-6 flex
          min-h-[300px] items-center
          justify-center py-10
          [perspective:1600px]
          sm:min-h-[420px] sm:py-16
          lg:min-h-[460px]
        "
      >
        {/* Technical grid */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0
            bg-[linear-gradient(#ffffff06_1px,transparent_1px),linear-gradient(90deg,#ffffff06_1px,transparent_1px)]
            bg-size-[30px_30px]
            mask-[radial-gradient(ellipse_at_center,black,transparent_80%)]
          "
        />

        {/* Cursor lighting */}

        <motion.div
          aria-hidden="true"
          style={{
            background: spotlight,
          }}
          className="
            pointer-events-none
            absolute inset-0
          "
        />

        <HolographicPlatform />

        {/* 3D browser layers */}

        <motion.div
          style={{
            rotateX: reduce ? 0 : rotateX,
            rotateY: reduce ? 0 : rotateY,
          }}
          className="
            relative w-[94%]
            [transform-style:preserve-3d]
            sm:w-[84%]
          "
        >
          {/* Secondary project browser */}

          {secondaryProject && (
            <motion.div
              aria-hidden="true"
              animate={
                reduce
                  ? { y: 0 }
                  : { y: [0, -8, 0] }
              }
              transition={{
                duration: reduce ? 0 : 7,
                repeat: reduce ? 0 : Infinity,
                ease: "easeInOut",
              }}
              className="
                pointer-events-none absolute
                -right-[10%] -top-[16%]
                hidden w-[85%]
                opacity-40 sm:block
              "
            >
              <div
                className="
                  [transform:translateZ(-80px)_rotateZ(7deg)]
                "
              >
                <BrowserWindow
                  project={secondaryProject}
                  index={secondaryIndex}
                  total={projects.length}
                  decorative
                />
              </div>
            </motion.div>
          )}

          {/* Main project browser */}

          <AnimatePresence
            mode="wait"
            initial={false}
          >
            <motion.div
              key={activeProject.id}
              initial={
                reduce
                  ? false
                  : {
                      opacity: 0,
                      x: 20,
                      scale: 0.95,
                    }
              }
              animate={{
                opacity: 1,
                x: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                x: reduce ? 0 : -20,
                scale: reduce ? 1 : 0.95,
              }}
              transition={{
                duration: reduce ? 0 : 0.35,
                ease: EASE,
              }}
              className="
                relative z-20
                [transform-style:preserve-3d]
              "
            >
              <div
                className="
                  relative
                  [transform:translateZ(35px)]
                "
              >
                <div
                  aria-hidden="true"
                  className="
                    pointer-events-none
                    absolute -inset-2 -z-10
                    rounded-3xl bg-primary/10
                    blur-2xl
                  "
                />

                <BrowserWindow
                  project={activeProject}
                  index={activeIndex}
                  total={projects.length}
                />
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Dynamic floating labels */}

          <FloatingLabel
            icon={ActiveIcon}
            title={activeProject.category}
            subtitle="Project Category"
            className="-bottom-8 -left-8"
          />

          <FloatingLabel
            icon={Layers3}
            title={
              activeProject.technologies.length
                ? `${activeProject.technologies.length} Technologies`
                : "Project Stack"
            }
            subtitle="Architecture"
            className="-right-8 -top-8"
            delay={1.2}
          />
        </motion.div>

        {/* Scene corner markers */}

        <span className="pointer-events-none absolute left-0 top-0 size-5 border-l border-t border-primary/30" />

        <span className="pointer-events-none absolute right-0 top-0 size-5 border-r border-t border-primary/30" />

        <span className="pointer-events-none absolute bottom-0 left-0 size-5 border-b border-l border-primary/30" />

        <span className="pointer-events-none absolute bottom-0 right-0 size-5 border-b border-r border-primary/30" />
      </div>

      {/* Dynamic project information */}

      <div
        className="
          relative overflow-hidden
          rounded-[26px] border border-white/10
          bg-surface/80 p-5
          backdrop-blur-2xl sm:p-6
        "
      >
        <span
          aria-hidden="true"
          className="
            absolute inset-x-[15%] top-0 h-px
            bg-linear-to-r from-transparent
            via-primary/50 to-transparent
          "
        />

        {/* Information header */}

        <div
          className="
            flex items-center
            justify-between gap-3
          "
        >
          <span
            className="
              font-mono text-[9px]
              uppercase tracking-[0.18em]
              text-primary
            "
          >
            Featured Project /{" "}
            {formatNumber(activeIndex + 1)}
          </span>

          {/* Carousel controls */}

          {projects.length > 1 && (
            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                aria-label="Previous project"
                onClick={() =>
                  navigateProject(-1)
                }
                whileTap={
                  reduce
                    ? undefined
                    : { scale: 0.9 }
                }
                className="
                  flex size-9 items-center
                  justify-center rounded-xl
                  border border-white/10
                  bg-background text-muted
                  transition-colors
                  hover:border-primary/40
                  hover:text-primary
                  focus-visible:outline-2
                  focus-visible:outline-primary
                "
              >
                <ArrowLeft size={16} />
              </motion.button>

              <motion.button
                type="button"
                aria-label="Next project"
                onClick={() =>
                  navigateProject(1)
                }
                whileTap={
                  reduce
                    ? undefined
                    : { scale: 0.9 }
                }
                className="
                  flex size-9 items-center
                  justify-center rounded-xl
                  border border-primary/20
                  bg-primary/10 text-primary
                  transition-colors
                  hover:bg-primary
                  hover:text-background
                  focus-visible:outline-2
                  focus-visible:outline-primary
                "
              >
                <ArrowRight size={16} />
              </motion.button>
            </div>
          )}
        </div>

        {/* Animated project details */}

        <div aria-live="polite">
          <AnimatePresence
            mode="wait"
            initial={false}
          >
            <motion.div
              key={activeProject.id}
              initial={
                reduce
                  ? false
                  : { opacity: 0, y: 8 }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: reduce ? 0 : -8,
              }}
              transition={{
                duration: reduce ? 0 : 0.2,
              }}
            >
              <div
                className="
                  mt-4 flex flex-wrap
                  items-center
                  justify-between gap-3
                "
              >
                <h3
                  className="
                    break-words font-display
                    text-3xl font-bold
                    tracking-tight text-foreground
                  "
                >
                  {activeProject.name}

                  <span className="text-primary">
                    .
                  </span>
                </h3>

                {/* Dynamic project status */}

                <span
                  className="
                    inline-flex items-center gap-2
                    rounded-full border
                    border-primary/15
                    bg-primary/5 px-3 py-1.5
                    text-[9px] text-primary
                  "
                >
                  <span className="size-1.5 rounded-full bg-primary" />

                  {activeProject.status}
                </span>
              </div>

              <p className="mt-2 text-xs text-primary">
                {activeProject.title}
              </p>

              <p
                className="
                  mt-4 min-h-16 text-xs
                  leading-[1.85] text-muted
                  sm:text-sm
                "
              >
                {activeProject.description}
              </p>

              {/* Dynamic technologies */}

              {activeProject.technologies.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {activeProject.technologies
                    .slice(0, 5)
                    .map((technology) => (
                      <span
                        key={technology}
                        className="
                          rounded-full border
                          border-white/10
                          bg-background/60
                          px-3 py-1.5
                          text-[10px] text-muted
                        "
                      >
                        {technology}
                      </span>
                    ))}

                  {activeProject.technologies.length >
                    5 && (
                    <span
                      className="
                        rounded-full border
                        border-primary/15
                        bg-primary/5 px-3 py-1.5
                        text-[10px] text-primary
                      "
                    >
                      +
                      {activeProject.technologies
                        .length - 5}
                    </span>
                  )}
                </div>
              )}

              {/* Project actions */}

              <div
                className="
                  mt-6 flex flex-wrap
                  items-center gap-3
                  border-t border-white/[0.08]
                  pt-5
                "
              >
                {/* Live Demo */}

                {activeProject.liveUrl && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="
                      inline-flex items-center gap-2
                      rounded-full bg-primary
                      px-4 py-2.5 text-xs
                      font-bold text-background
                      transition-opacity
                      hover:opacity-85
                      focus-visible:outline-2
                      focus-visible:outline-offset-4
                      focus-visible:outline-primary
                    "
                  >
                    Live Demo

                    <ExternalLink size={14} />
                  </a>
                )}

                {/* Project Details */}

                <Link
                  to={`/projects/${activeProject.slug}`}
                  className="
                    group inline-flex
                    items-center gap-2
                    rounded-full border
                    border-white/10 px-4 py-2.5
                    text-xs text-foreground
                    transition-colors
                    hover:border-primary/30
                    hover:text-primary
                    focus-visible:outline-2
                    focus-visible:outline-primary
                  "
                >
                  View Details

                  <ArrowUpRight
                    size={15}
                    className="
                      transition-transform
                      group-hover:-translate-y-0.5
                      group-hover:translate-x-0.5
                    "
                  />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Dynamic project selection indicators */}

      {projects.length > 1 && (
        <div
          role="group"
          aria-label="Select featured project"
          className="
            mt-5 flex flex-wrap
            items-center justify-center
            gap-2
          "
        >
          {projects.map((project) => {
            const selected =
              project.id === activeProject.id;

            return (
              <button
                key={project.id}
                type="button"
                aria-label={`Show ${project.name}`}
                aria-pressed={selected}
                onClick={() =>
                  setActiveId(project.id)
                }
                className="
                  relative flex h-8
                  items-center justify-center
                  rounded-full px-1
                  focus-visible:outline-2
                  focus-visible:outline-primary
                "
              >
                <motion.span
                  animate={{
                    width: selected ? 36 : 8,
                  }}
                  transition={{
                    duration: reduce ? 0 : 0.3,
                  }}
                  className={`
                    block h-1.5 rounded-full
                    ${
                      selected
                        ? "bg-primary"
                        : "bg-white/20"
                    }
                  `}
                />
              </button>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

// ============================================================
// MAIN PROJECTS HERO
// ============================================================

export default function ProjectsHero() {
  const reduce = useReducedMotion();

  // Centralized project data.
  // Automatically synchronizes with ProjectsGrid.

  const { projects } = useProjects();

  return (
    <section
      id="projects-hero"
      className="
        relative isolate flex w-full
        min-h-[calc(100svh-96px)]
        items-center overflow-hidden
        py-12 sm:py-16 lg:py-20
      "
    >
      {/* Ambient background lighting */}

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

      {/* Technical background grid */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          inset-0 -z-10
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
            lg:grid-cols-[0.95fr_1.05fr]
            lg:gap-12 xl:gap-20
          "
        >
          {/* LEFT — HERO CONTENT */}

          <div className="relative min-w-0">
            {/* Section badge */}

            <motion.div
              initial={
                reduce
                  ? false
                  : { opacity: 0, y: 15 }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: reduce ? 0 : 0.7,
                ease: EASE,
              }}
              className="
                mb-8 inline-flex items-center
                gap-3 rounded-full border
                border-primary/20 bg-primary/5
                px-4 py-2 backdrop-blur-xl
              "
            >
              <Layers3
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
                Selected Projects
              </span>
            </motion.div>

            {/* Hero heading */}

            <h1
              className="
                font-display
                text-[clamp(3rem,6.3vw,7rem)]
                font-bold leading-[0.98]
                tracking-[-0.065em]
              "
            >
              <RevealText
                text="From ideas."
                delay={0.1}
              />

              <RevealText
                text="To digital"
                delay={0.2}
              />

              <RevealText
                text="reality."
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
              animate={{
                opacity: 1,
                x: 0,
              }}
              transition={{
                duration: reduce ? 0 : 0.7,
                delay: reduce ? 0 : 0.5,
                ease: EASE,
              }}
              className="
                mt-6 flex items-center gap-3
              "
            >
              <span className="h-px w-8 bg-primary" />

              <span
                className="
                  font-mono text-[10px]
                  uppercase tracking-[0.18em]
                  text-primary sm:text-xs
                "
              >
                Imagine. Develop. Deliver.
              </span>
            </motion.div>

            {/* Description */}

            <motion.p
              initial={
                reduce
                  ? false
                  : { opacity: 0, y: 20 }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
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
              A collection of hands-on projects
              that reflect my passion for
              full-stack development, artificial
              intelligence and creative
              problem-solving. Every project is
              an opportunity to learn, innovate
              and turn ideas into functional
              digital experiences.
            </motion.p>

            {/* Project focus areas */}

            <motion.div
              initial={
                reduce
                  ? false
                  : { opacity: 0, y: 15 }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: reduce ? 0 : 0.7,
                delay: reduce ? 0 : 0.8,
                ease: EASE,
              }}
              className="mt-8 flex flex-wrap gap-3"
            >
              {[
                {
                  icon: Code2,
                  label: "Full Stack Applications",
                },
                {
                  icon: Sparkles,
                  label: "AI-Powered Solutions",
                },
                {
                  icon: Globe,
                  label: "Web Applications",
                },
              ].map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="
                    inline-flex items-center gap-2
                    rounded-full border
                    border-white/10 bg-surface/60
                    px-3.5 py-2.5 text-xs
                    text-muted backdrop-blur-xl
                    transition-colors
                    hover:border-primary/30
                    hover:text-primary
                  "
                >
                  <Icon
                    size={15}
                    className="text-primary"
                  />

                  {label}
                </span>
              ))}
            </motion.div>

            {/* Explore button */}

            <motion.div
              initial={
                reduce
                  ? false
                  : { opacity: 0, y: 20 }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: reduce ? 0 : 0.7,
                delay: reduce ? 0 : 0.9,
                ease: EASE,
              }}
              className="mt-10"
            >
              <ExploreButton />
            </motion.div>

            {/* Developer signature */}

            <motion.div
              initial={
                reduce
                  ? false
                  : { opacity: 0 }
              }
              animate={{ opacity: 1 }}
              transition={{
                duration: reduce ? 0 : 0.8,
                delay: reduce ? 0 : 1.1,
                ease: EASE,
              }}
              className="
                mt-10 flex items-center
                gap-3 text-muted
              "
            >
              <Command
                size={16}
                className="shrink-0 text-primary"
              />

              <span
                className="
                  font-mono text-[9px]
                  uppercase tracking-[0.16em]
                "
              >
                Ideas are the beginning.
                Code makes them real.
              </span>
            </motion.div>
          </div>

          {/* RIGHT — DYNAMIC 3D SHOWCASE */}

          <ProjectShowcase
            projects={projects}
          />
        </div>

        {/* Bottom technical signature */}

        <motion.div
          initial={
            reduce
              ? false
              : { opacity: 0 }
          }
          animate={{ opacity: 1 }}
          transition={{
            duration: reduce ? 0 : 0.8,
            delay: reduce ? 0 : 1.2,
          }}
          className="
            mt-16 flex items-center
            justify-between gap-4
            border-t border-white/[0.08]
            pt-6 lg:mt-20
          "
        >
          <div className="flex items-center gap-3">
            <span className="size-1.5 shrink-0 rounded-full bg-primary" />

            <span
              className="
                font-mono text-[9px]
                uppercase tracking-[0.2em]
                text-muted
              "
            >
              Built With Curiosity.
              Powered by Code.
            </span>
          </div>

          <a
            href="#projects-grid"
            className="
              group hidden items-center
              gap-2 text-primary sm:flex
            "
          >
            <span
              className="
                font-mono text-[9px]
                uppercase tracking-widest
              "
            >
              Discover My Work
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