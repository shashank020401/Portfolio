import {
  useState,
  useEffect,
  useRef,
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

import {
  Link,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Layers3,
  Code2,
  Globe,
  CalendarDays,
  CheckCircle2,
  Maximize2,
  FolderOpen,
  Sparkles,
  X,
  Monitor,
  Terminal,
  Boxes,
} from "lucide-react";

import {
  SiGithub,
  SiReact,
  SiTailwindcss,
  SiNodedotjs,
  SiExpress,
  SiMongodb,
  SiPostgresql,
  SiJavascript,
  SiTypescript,
  SiGooglegemini,
  SiPrisma,
  SiJsonwebtokens,
  SiHtml5,
  SiVite,
} from "react-icons/si";

import useProjects from "/Shashankdev/portfolio/src/hooks/useProjects";

import type { Project } from "/Shashankdev/portfolio/src/data/projects";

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
// TECHNOLOGY ICONS
// ============================================================

const technologyIcons = {
  "react": {
    icon: SiReact,
    color: "#61DAFB",
  },
  "react.js": {
    icon: SiReact,
    color: "#61DAFB",
  },
  "tailwind css": {
    icon: SiTailwindcss,
    color: "#06B6D4",
  },
  "node.js": {
    icon: SiNodedotjs,
    color: "#68A063",
  },
  "express.js": {
    icon: SiExpress,
    color: "#F8FAFC",
  },
  "mongodb": {
    icon: SiMongodb,
    color: "#47A248",
  },
  "postgresql": {
    icon: SiPostgresql,
    color: "#4169E1",
  },
  "javascript": {
    icon: SiJavascript,
    color: "#F7DF1E",
  },
  "typescript": {
    icon: SiTypescript,
    color: "#3178C6",
  },
  "google gemini api": {
    icon: SiGooglegemini,
    color: "#8AB4F8",
  },
  "gemini api": {
    icon: SiGooglegemini,
    color: "#8AB4F8",
  },
  "prisma": {
    icon: SiPrisma,
    color: "#F8FAFC",
  },
  "prisma orm": {
    icon: SiPrisma,
    color: "#F8FAFC",
  },
  "jwt": {
    icon: SiJsonwebtokens,
    color: "#C2F527",
  },
  "html5": {
    icon: SiHtml5,
    color: "#E34F26",
  },
  "vite": {
    icon: SiVite,
    color: "#A855F7",
  },
};

function getTechnology(name: string) {
  const key =
    name.trim().toLowerCase() as keyof typeof technologyIcons;

  return (
    technologyIcons[key] ?? {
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
          relative flex aspect-video w-full
          flex-col items-center justify-center
          overflow-hidden bg-linear-to-br
          from-surface via-background to-[#18210e]
          ${className}
        `}
      >
        <div
          aria-hidden="true"
          className="
            absolute inset-0
            bg-[linear-gradient(#ffffff06_1px,transparent_1px),linear-gradient(90deg,#ffffff06_1px,transparent_1px)]
            bg-size-[30px_30px]
          "
        />

        <div
          aria-hidden="true"
          className="
            absolute size-72 rounded-full
            bg-primary/10 blur-[100px]
          "
        />

        <div
          className="
            relative flex size-24
            items-center justify-center
            rounded-3xl border border-primary/25
            bg-primary/10 text-primary
          "
        >
          <Code2 size={45} strokeWidth={1.5} />
        </div>

        <h2
          className="
            relative mt-6 font-display
            text-4xl font-bold sm:text-6xl
          "
        >
          {project.name}
          <span className="text-primary">.</span>
        </h2>

        <p className="relative mt-3 text-sm text-muted">
          {project.title}
        </p>

        <span
          className="
            relative mt-5 font-mono text-[9px]
            uppercase tracking-widest text-primary
          "
        >
          Screenshot unavailable
        </span>
      </div>
    );
  }

  return (
    <img
      src={project.image}
      alt={`${project.name} application screenshot`}
      onError={() => setFailed(true)}
      draggable={false}
      className={`
        block w-full object-cover object-top
        ${className}
      `}
    />
  );
}

// ============================================================
// FULLSCREEN SCREENSHOT PREVIEW
// ============================================================

function ScreenshotPreview({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow =
      document.body.style.overflow;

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
      aria-labelledby="screenshot-preview-title"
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
        fixed inset-0 m-auto
        max-h-[94dvh] w-[95%] max-w-[1400px]
        overflow-y-auto rounded-[28px]
        border border-primary/20
        bg-surface p-0 text-foreground
        shadow-[0_0_100px_#00000080]
        backdrop:bg-black/85
        backdrop:backdrop-blur-xl
      "
    >
      <motion.div
        initial={
          reduce
            ? false
            : { opacity: 0, scale: 0.95 }
        }
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduce ? 0 : 0.3 }}
      >
        <div
          className="
            flex items-center justify-between
            gap-4 border-b border-white/10
            p-5 sm:p-6
          "
        >
          <div className="flex items-center gap-4">
            <div
              className="
                flex size-12 items-center
                justify-center rounded-2xl
                border border-primary/20
                bg-primary/10 text-primary
              "
            >
              <Monitor size={23} />
            </div>

            <div>
              <h2
                id="screenshot-preview-title"
                className="font-display text-xl font-bold"
              >
                {project.name} — Preview
              </h2>

              <p className="mt-1 text-xs text-muted">
                {project.title}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close screenshot preview"
            onClick={onClose}
            className="
              flex size-10 shrink-0
              items-center justify-center
              rounded-xl border border-white/10
              text-muted hover:text-primary
              focus-visible:outline-2
              focus-visible:outline-primary
            "
          >
            <X size={21} />
          </button>
        </div>

        <div className="bg-background p-3 sm:p-6">
          <ProjectImage
            key={project.image}
            project={project}
            className="
              max-h-[72dvh] rounded-xl
              object-contain!
            "
          />
        </div>

        <div
          className="
            flex flex-wrap items-center
            justify-between gap-4
            border-t border-white/10 p-5
          "
        >
          <span className="text-xs text-muted">
            Application screenshot
          </span>

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="
                inline-flex items-center gap-2
                rounded-full bg-primary
                px-5 py-3 text-xs font-bold
                text-background hover:opacity-85
              "
            >
              Open Live Website
              <ExternalLink size={15} />
            </a>
          )}
        </div>
      </motion.div>
    </dialog>
  );
}

// ============================================================
// INTERACTIVE 3D BROWSER PREVIEW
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

  const rotateX = useTransform(
    smoothY,
    [-0.5, 0.5],
    [5, -5],
  );

  const rotateY = useTransform(
    smoothX,
    [-0.5, 0.5],
    [-7, 7],
  );

  const spotlight = useTransform(
    [glowX, glowY],
    ([x, y]) =>
      `radial-gradient(
        450px circle at ${x}% ${y}%,
        rgba(194,245,39,0.15),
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

  let domain = `${project.slug} / preview`;

  if (project.liveUrl) {
    try {
      domain = new URL(project.liveUrl).hostname;
    } catch {
      // Keep the fallback domain.
    }
  }

  return (
    <motion.div
      initial={
        reduce
          ? false
          : { opacity: 0, y: 40, scale: 0.96 }
      }
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: reduce ? 0 : 1,
        ease: EASE,
      }}
      onPointerMove={handleMove}
      onPointerLeave={resetPointer}
      className="
        relative mx-auto w-full
        [perspective:1800px]
      "
    >
      {/* Holographic background */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          inset-x-[10%] bottom-[-10%]
          h-[40%] rounded-full
          bg-primary/10 blur-[100px]
        "
      />

      <motion.div
        style={{
          rotateX: reduce ? 0 : rotateX,
          rotateY: reduce ? 0 : rotateY,
        }}
        className="
          group relative isolate overflow-hidden
          rounded-[28px] border border-white/15
          bg-surface p-3
          shadow-[0_35px_100px_#00000060]
          sm:rounded-[36px] sm:p-4
        "
      >
        {/* Interactive lighting */}

        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="
            pointer-events-none absolute inset-0
            -z-10 opacity-0 transition-opacity
            duration-500 group-hover:opacity-100
          "
        />

        <div
          className="
            overflow-hidden rounded-2xl
            border border-white/10 bg-background
            sm:rounded-[24px]
          "
        >
          {/* Browser toolbar */}

          <div
            className="
              flex items-center gap-3
              border-b border-white/10
              bg-[#111219] px-4 py-3 sm:py-4
            "
          >
            <div className="flex shrink-0 gap-1.5">
              <span className="size-2.5 rounded-full bg-[#FF605C]" />
              <span className="size-2.5 rounded-full bg-[#FFBD44]" />
              <span className="size-2.5 rounded-full bg-[#00CA4E]" />
            </div>

            <div
              className="
                mx-auto flex min-w-0
                max-w-xl flex-1 items-center
                justify-center gap-2
                rounded-lg border border-white/10
                bg-background/80 px-3 py-2
              "
            >
              <Globe
                size={13}
                className="shrink-0 text-primary"
              />

              <span
                className="
                  truncate font-mono
                  text-[9px] text-muted sm:text-xs
                "
              >
                {domain}
              </span>
            </div>

            <button
              type="button"
              aria-label="Expand project screenshot"
              onClick={onPreview}
              className="
                shrink-0 rounded-md p-2
                text-muted hover:text-primary
                focus-visible:outline-2
                focus-visible:outline-primary
              "
            >
              <Maximize2 size={17} />
            </button>
          </div>

          {/* Project screenshot */}

          <button
            type="button"
            onClick={onPreview}
            aria-label={`Preview ${project.name} screenshot`}
            className="
              group/image relative block
              aspect-video w-full overflow-hidden
              focus-visible:outline-2
              focus-visible:outline-primary
            "
          >
            <ProjectImage
              key={project.image}
              project={project}
              className="
                size-full
                transition-transform duration-700
                motion-safe:group-hover/image:scale-[1.025]
              "
            />

            <div
              className="
                absolute inset-0 flex
                items-center justify-center
                bg-black/25 opacity-0
                transition-opacity duration-300
                group-hover/image:opacity-100
                group-focus-visible/image:opacity-100
              "
            >
              <span
                className="
                  inline-flex items-center gap-3
                  rounded-full border border-white/20
                  bg-background/90 px-6 py-4
                  text-sm font-medium text-foreground
                  backdrop-blur-xl
                "
              >
                <Maximize2
                  size={18}
                  className="text-primary"
                />

                Expand Preview
              </span>
            </div>
          </button>

          {/* Browser footer */}

          <div
            className="
              flex items-center justify-between
              gap-3 border-t border-white/10
              px-4 py-4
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
                  font-mono text-[9px]
                  uppercase tracking-widest text-muted
                "
              >
                Application Preview
              </span>
            </div>

            <button
              type="button"
              onClick={onPreview}
              className="
                inline-flex items-center gap-2
                text-xs text-primary
              "
            >
              View Fullscreen
              <Maximize2 size={13} />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// REUSABLE SECTION HEADING
// ============================================================

function SectionHeading({
  number,
  label,
  title,
  highlight,
}: {
  number: string;
  label: string;
  title: string;
  highlight: string;
}) {
  return (
    <div className="mb-8 sm:mb-10">
      <div className="mb-5 flex items-center gap-3">
        <span className="h-px w-8 bg-primary" />

        <span
          className="
            font-mono text-[10px]
            uppercase tracking-[0.2em] text-primary
          "
        >
          {number} / {label}
        </span>
      </div>

      <h2
        className="
          font-display text-[clamp(2rem,4vw,3.8rem)]
          font-bold leading-tight
          tracking-[-0.045em] text-foreground
        "
      >
        {title}{" "}
        <span className="text-primary">
          {highlight}
        </span>
      </h2>
    </div>
  );
}

// ============================================================
// PROJECT OVERVIEW
// ============================================================

function ProjectOverview({
  project,
}: {
  project: Project;
}) {
  const reduce = useReducedMotion();

  const details = [
    {
      icon: Layers3,
      label: "Category",
      value: project.category,
    },
    {
      icon: CalendarDays,
      label: "Project Year",
      value: project.year || "Not specified",
    },
    {
      icon: CheckCircle2,
      label: "Project Status",
      value: project.status,
    },
    {
      icon: Code2,
      label: "Technologies",
      value: `${project.technologies.length} Technologies`,
    },
  ];

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        duration: reduce ? 0 : 0.7,
        ease: EASE,
      }}
      className="
        grid gap-8 py-20
        lg:grid-cols-[1.2fr_0.8fr]
        lg:items-start sm:py-24
      "
    >
      <div>
        <SectionHeading
          number="01"
          label="Overview"
          title="Behind the"
          highlight="project."
        />

        <p
          className="
            whitespace-pre-wrap text-base
            leading-[1.95] text-muted sm:text-lg
          "
        >
          {project.overview || project.description}
        </p>
      </div>

      <div
        className="
          relative overflow-hidden
          rounded-[28px] border border-white/10
          bg-surface/75 p-6 backdrop-blur-xl
          sm:p-8
        "
      >
        <div className="mb-6 flex items-center gap-3">
          <FolderOpen
            size={19}
            className="text-primary"
          />

          <h3 className="font-display text-lg font-bold">
            Project Information
          </h3>
        </div>

        <div className="grid gap-3">
          {details.map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="
                flex items-center gap-4
                rounded-2xl border border-white/[0.06]
                bg-background/60 p-4
              "
            >
              <div
                className="
                  flex size-11 shrink-0
                  items-center justify-center
                  rounded-xl border border-primary/15
                  bg-primary/5 text-primary
                "
              >
                <Icon size={20} />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-muted">
                  {label}
                </p>

                <p className="mt-1 break-words text-sm font-semibold">
                  {value}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

// ============================================================
// 3D TECHNOLOGY CARD
// ============================================================

function TechnologyCard({
  name,
  index,
}: {
  name: string;
  index: number;
}) {
  const reduce = useReducedMotion();

  const { icon: Icon, color } = getTechnology(name);

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        duration: reduce ? 0 : 0.5,
        delay: reduce ? 0 : Math.min(index * 0.07, 0.35),
      }}
      className="min-w-0 [perspective:800px]"
    >
      <motion.div
        whileHover={
          reduce
            ? undefined
            : {
                y: -7,
                rotateX: 8,
                rotateY: -8,
              }
        }
        className="
          group relative flex h-full
          min-h-40 flex-col items-center
          justify-center overflow-hidden
          rounded-[24px] border border-white/10
          bg-surface/75 p-5 text-center
          backdrop-blur-xl
          transition-colors duration-300
          hover:border-primary/30
        "
      >
        <div
          aria-hidden="true"
          style={{ backgroundColor: color }}
          className="
            absolute size-20 rounded-full
            opacity-0 blur-[40px]
            transition-opacity duration-500
            group-hover:opacity-20
          "
        />

        <div
          style={{
            borderColor: `${color}35`,
            backgroundColor: `${color}10`,
          }}
          className="
            relative flex size-16
            items-center justify-center
            rounded-2xl border
          "
        >
          <Icon
            size={32}
            style={{
              color,
              filter: `drop-shadow(0 0 10px ${color}40)`,
            }}
          />
        </div>

        <h3
          className="
            relative mt-4 break-words
            text-sm font-semibold text-foreground
          "
        >
          {name}
        </h3>
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// TECHNOLOGY STACK
// ============================================================

function TechnologyStack({
  project,
}: {
  project: Project;
}) {
  if (!project.technologies.length) return null;

  return (
    <section
      className="
        border-t border-white/[0.08]
        section-space
      "
    >
      <SectionHeading
        number="02"
        label="Technology Stack"
        title="Powered by"
        highlight="technology."
      />

      <div
        className="
          grid grid-cols-2 gap-4
          sm:grid-cols-3 md:grid-cols-4
          xl:grid-cols-6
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
    </section>
  );
}

// ============================================================
// INTERACTIVE FEATURE CARD
// ============================================================

function FeatureCard({
  feature,
  index,
}: {
  feature: string;
  index: number;
}) {
  const reduce = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const smoothX = useSpring(x, SPRING);
  const smoothY = useSpring(y, SPRING);

  const rotateX = useTransform(
    smoothY,
    [-0.5, 0.5],
    [6, -6],
  );

  const rotateY = useTransform(
    smoothX,
    [-0.5, 0.5],
    [-6, 6],
  );

  function handleMove(
    event: PointerEvent<HTMLDivElement>,
  ) {
    if (reduce || event.pointerType !== "mouse") {
      return;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    x.set(
      Math.max(
        -0.5,
        Math.min(
          0.5,
          (event.clientX - rect.left) / rect.width - 0.5,
        ),
      ),
    );

    y.set(
      Math.max(
        -0.5,
        Math.min(
          0.5,
          (event.clientY - rect.top) / rect.height - 0.5,
        ),
      ),
    );
  }

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        duration: reduce ? 0 : 0.5,
        delay: reduce ? 0 : Math.min(index * 0.08, 0.3),
      }}
      onPointerMove={handleMove}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      className="[perspective:1000px]"
    >
      <motion.div
        style={{
          rotateX: reduce ? 0 : rotateX,
          rotateY: reduce ? 0 : rotateY,
        }}
        className="
          group relative isolate flex
          h-full min-h-44 flex-col
          overflow-hidden rounded-[26px]
          border border-white/10
          bg-surface/75 p-6
          backdrop-blur-xl
          transition-colors duration-500
          hover:border-primary/30
        "
      >
        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -right-10 -top-10 -z-10
            size-40 rounded-full
            bg-primary/10 opacity-0
            blur-[60px] transition-opacity
            duration-500 group-hover:opacity-100
          "
        />

        <div className="flex items-center justify-between">
          <div
            className="
              flex size-12 items-center
              justify-center rounded-2xl
              border border-primary/20
              bg-primary/10 text-primary
            "
          >
            <CheckCircle2 size={23} />
          </div>

          <span
            className="
              font-mono text-[10px]
              tracking-widest text-muted
            "
          >
            FEATURE / {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        <h3
          className="
            mt-6 font-display text-lg
            font-semibold leading-relaxed
            text-foreground
          "
        >
          {feature}
        </h3>

        <div
          className="
            mt-auto pt-5
          "
        >
          <div
            className="
              h-px w-12 bg-primary/30
              transition-all duration-500
              group-hover:w-24
            "
          />
        </div>
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// PROJECT FEATURES
// ============================================================

function ProjectFeatures({
  project,
}: {
  project: Project;
}) {
  if (!project.features.length) return null;

  return (
    <section
      className="
        border-t border-white/[0.08]
        section-space
      "
    >
      <SectionHeading
        number="03"
        label="Key Features"
        title="Built with"
        highlight="purpose."
      />

      <div
        className="
          grid gap-5 sm:grid-cols-2
          lg:grid-cols-3
        "
      >
        {project.features.map((feature, index) => (
          <FeatureCard
            key={`${feature}-${index}`}
            feature={feature}
            index={index}
          />
        ))}
      </div>
    </section>
  );
}

// ============================================================
// NEXT PROJECT NAVIGATION
// ============================================================

function NextProject({
  project,
}: {
  project: Project;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        duration: reduce ? 0 : 0.7,
        ease: EASE,
      }}
      className="pb-20 sm:pb-28"
    >
      <Link
        to={`/projects/${project.slug}`}
        className="
          group relative isolate grid
          items-center gap-8 overflow-hidden
          rounded-[32px] border border-white/10
          bg-surface/75 p-6 backdrop-blur-xl
          transition-colors duration-500
          hover:border-primary/35
          sm:p-10 lg:grid-cols-2
        "
      >
        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -right-20 -top-20 -z-10
            size-96 rounded-full
            bg-primary/5 blur-[120px]
          "
        />

        <div>
          <span
            className="
              flex items-center gap-3
              font-mono text-[10px]
              uppercase tracking-[0.2em]
              text-primary
            "
          >
            <span className="h-px w-6 bg-primary" />

            Next Project
          </span>

          <h2
            className="
              mt-6 font-display
              text-[clamp(3rem,6vw,5rem)]
              font-bold leading-none
              tracking-[-0.05em]
            "
          >
            {project.name}
            <span className="text-primary">.</span>
          </h2>

          <p className="mt-4 text-sm text-muted">
            {project.title}
          </p>

          <span
            className="
              mt-8 inline-flex items-center
              gap-3 text-sm font-semibold text-primary
            "
          >
            Explore Project

            <ArrowRight
              size={20}
              className="
                transition-transform duration-300
                group-hover:translate-x-2
              "
            />
          </span>
        </div>

        <div
          className="
            relative aspect-video overflow-hidden
            rounded-2xl border border-white/10
            bg-background
          "
        >
          <ProjectImage
            key={project.image}
            project={project}
            className="
              size-full transition-transform
              duration-700
              motion-safe:group-hover:scale-105
            "
          />
        </div>
      </Link>
    </motion.section>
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
        justify-center px-6 py-24
      "
    >
      <div className="max-w-xl text-center">
        <div
          className="
            mx-auto flex size-24 items-center
            justify-center rounded-3xl
            border border-primary/20
            bg-primary/5 text-primary
          "
        >
          <FolderOpen size={45} strokeWidth={1.5} />
        </div>

        <p
          className="
            mt-8 font-mono text-xs
            tracking-widest text-primary
          "
        >
          ERROR / 404
        </p>

        <h1
          className="
            mt-4 font-display text-5xl
            font-bold tracking-tight
          "
        >
          Project not found.
        </h1>

        <p className="mt-5 leading-relaxed text-muted">
          This project may have been removed or the
          requested project link is incorrect.
        </p>

        <Link
          to="/projects"
          className="
            mt-8 inline-flex items-center
            gap-3 rounded-full bg-primary
            px-6 py-4 text-sm font-bold
            text-background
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

  const reduce = useReducedMotion();

  const [previewOpen, setPreviewOpen] = useState(false);

  const project = projects.find(
    (item) => item.slug === slug,
  );

  useEffect(() => {
    setPreviewOpen(false);
  }, [slug]);

  if (!project) {
    return <ProjectNotFound />;
  }

  const currentIndex = projects.findIndex(
    (item) => item.id === project.id,
  );

  const nextProject =
    projects.length > 1
      ? projects[(currentIndex + 1) % projects.length]
      : undefined;

  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={project.id}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduce ? 0 : 0.3 }}
        className="
          relative isolate w-full
          overflow-hidden
        "
      >
        {/* Ambient lighting */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -left-40 top-40 -z-10
            size-[500px] rounded-full
            bg-primary/[0.035] blur-[160px]
          "
        />

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            right-0 top-[25%] -z-10
            size-[550px] rounded-full
            bg-primary/[0.035] blur-[180px]
          "
        />

        <div
          className="
            mx-auto max-w-[1450px]
            px-6 sm:px-10 lg:px-16 xl:px-24
          "
        >
          {/* Breadcrumb navigation */}

          <nav
            aria-label="Breadcrumb"
            className="
              flex flex-wrap items-center
              gap-3 pb-8 pt-8 text-xs text-muted
              sm:pt-12
            "
          >
            <Link
              to="/"
              className="hover:text-primary"
            >
              Home
            </Link>

            <span>/</span>

            <Link
              to="/projects"
              className="hover:text-primary"
            >
              Projects
            </Link>

            <span>/</span>

            <span
              aria-current="page"
              className="text-primary"
            >
              {project.name}
            </span>
          </nav>

          {/* Project hero */}

          <section className="pb-12 pt-5 sm:pb-16">
            <motion.div
              initial={
                reduce
                  ? false
                  : { opacity: 0, y: 25 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0 : 0.8,
                ease: EASE,
              }}
            >
              <Link
                to="/projects"
                className="
                  group inline-flex items-center
                  gap-3 text-sm text-muted
                  transition-colors hover:text-primary
                "
              >
                <ArrowLeft
                  size={17}
                  className="
                    transition-transform
                    group-hover:-translate-x-1
                  "
                />

                Back to Projects
              </Link>

              {/* Category and status */}

              <div className="mt-8 flex flex-wrap gap-3">
                <span
                  className="
                    inline-flex items-center gap-2
                    rounded-full border border-primary/20
                    bg-primary/5 px-4 py-2
                    text-xs text-primary
                  "
                >
                  <Layers3 size={15} />

                  {project.category}
                </span>

                <span
                  className="
                    inline-flex items-center gap-2
                    rounded-full border border-white/10
                    bg-surface/60 px-4 py-2
                    text-xs text-muted
                  "
                >
                  <span className="size-1.5 rounded-full bg-primary" />

                  {project.status}
                </span>
              </div>

              {/* Project title */}

              <h1
                className="
                  mt-7 break-words font-display
                  text-[clamp(4rem,11vw,10rem)]
                  font-bold leading-[0.9]
                  tracking-[-0.065em]
                  text-foreground
                "
              >
                {project.name}
                <span className="text-primary">.</span>
              </h1>

              <h2
                className="
                  mt-6 font-display
                  text-[clamp(1.4rem,3vw,2.5rem)]
                  font-medium tracking-tight
                  text-foreground
                "
              >
                {project.title}
              </h2>

              <div
                className="
                  mt-7 flex flex-col gap-6
                  lg:flex-row lg:items-end
                  lg:justify-between
                "
              >
                <p
                  className="
                    max-w-2xl text-sm
                    leading-[1.9] text-muted
                    sm:text-base
                  "
                >
                  {project.description}
                </p>

                {/* Project actions */}

                <div className="flex flex-wrap gap-3">
                  {project.liveUrl && (
                    <motion.a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={
                        reduce
                          ? undefined
                          : { y: -3 }
                      }
                      whileTap={
                        reduce
                          ? undefined
                          : { scale: 0.96 }
                      }
                      className="
                        inline-flex items-center gap-3
                        rounded-full bg-primary
                        px-6 py-4 text-sm font-bold
                        text-background
                        shadow-[0_0_30px_#C2F52720]
                      "
                    >
                      Live Demo

                      <ExternalLink size={17} />
                    </motion.a>
                  )}

                  {project.githubUrl && (
                    <motion.a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={
                        reduce
                          ? undefined
                          : { y: -3 }
                      }
                      className="
                        inline-flex items-center gap-3
                        rounded-full border border-white/15
                        bg-surface/60 px-6 py-4
                        text-sm text-foreground
                        transition-colors
                        hover:border-primary/30
                        hover:text-primary
                      "
                    >
                      <SiGithub size={19} />

                      Source Code

                      <ArrowUpRight size={16} />
                    </motion.a>
                  )}
                </div>
              </div>
            </motion.div>
          </section>

          {/* Interactive browser preview */}

          <ProjectBrowser
            key={`${project.id}-${project.image}`}
            project={project}
            onPreview={() => setPreviewOpen(true)}
          />

          {/* Project overview */}

          <ProjectOverview project={project} />

          {/* Technology stack */}

          <TechnologyStack project={project} />

          {/* Project features */}

          <ProjectFeatures project={project} />

          {/* Bottom project signature */}

          <div
            className="
              mb-12 flex items-center
              justify-between gap-4
              border-t border-white/10 pt-6
            "
          >
            <div className="flex items-center gap-3">
              <Terminal
                size={16}
                className="text-primary"
              />

              <span
                className="
                  font-mono text-[9px]
                  uppercase tracking-widest text-muted
                "
              >
                Project Case Study
              </span>
            </div>

            <div className="hidden items-center gap-2 sm:flex">
              <Sparkles
                size={15}
                className="text-primary"
              />

              <span
                className="
                  font-mono text-[9px]
                  uppercase tracking-widest text-primary
                "
              >
                From Idea to Implementation
              </span>
            </div>
          </div>

          {/* Next project */}

          {nextProject ? (
            <NextProject project={nextProject} />
          ) : (
            <div className="pb-24">
              <Link
                to="/projects"
                className="
                  inline-flex items-center gap-3
                  rounded-full border border-primary/20
                  bg-primary/5 px-6 py-4
                  text-sm text-primary
                "
              >
                <Boxes size={18} />

                Explore All Projects
              </Link>
            </div>
          )}
        </div>

        {/* Fullscreen screenshot modal */}

        {previewOpen && (
          <ScreenshotPreview
            key={project.id}
            project={project}
            onClose={() => setPreviewOpen(false)}
          />
        )}
      </motion.main>
    </AnimatePresence>
  );
}