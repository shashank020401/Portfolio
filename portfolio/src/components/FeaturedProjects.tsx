import { useRef, type PointerEvent } from "react";
import { Link } from "react-router-dom";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";

import {
  ArrowUpRight,
  ArrowRight,
  Code2,
  Globe,
  Layers3,
  Sparkles,
  ShoppingBag,
  FolderKanban,
  type LucideIcon,
} from "lucide-react";

// ============================================================
// TYPES
// ============================================================

interface Project {
  id: string;
  number: string;
  name: string;
  subtitle: string;
  description: string;
  category: string;
  status: string;
  image: string;
  technologies: string[];
  icon: LucideIcon;
  liveUrl?: string;
}

// ============================================================
// PROJECT DATA
// ============================================================

const projects: Project[] = [
  {
    id: "aurevo",
    number: "01",
    name: "Aurevo",
    subtitle: "AI Website Builder",
    description:
      "An AI-powered website builder that transforms natural language prompts into responsive website layouts using Google Gemini API.",
    category: "Artificial Intelligence",
    status: "Deployed",
    image: "/projects/aurevo.png",
    technologies: [
      "React",
      "Node.js",
      "MongoDB",
      "Tailwind CSS",
      "Gemini AI",
    ],
    icon: Sparkles,
    liveUrl: "https://aurevo-aibuild.vercel.app",
  },
  {
    id: "tokenwise",
    number: "02",
    name: "TokenWise",
    subtitle: "LLM Cost Optimizer",
    description:
      "An AI-powered platform for estimating LLM costs, comparing models, and recommending cost-effective solutions.",
    category: "Artificial Intelligence",
    status: "Deployed",
    image: "/projects/tokenwise.png",
    technologies: [
      "React.js",
      "TypeScript",
      "Tailwind CSS",
      "Node.js",
      "Express.js",
      "AI",
    ],
    icon: ShoppingBag,
    liveUrl: "https://tokenwise-khaki.vercel.app",
  },
];

// ============================================================
// CONSTANTS
// ============================================================

const SPRING = {
  stiffness: 150,
  damping: 24,
  mass: 0.8,
};

const EASE = [0.22, 1, 0.36, 1] as const;

// ============================================================
// PROJECT BROWSER MOCKUP
// ============================================================

function ProjectPreview({
  project,
}: {
  project: Project;
}) {
  const Icon = project.icon;
  const reduce = useReducedMotion();

  return (
    <div
      className="
        relative flex min-h-[280px]
        items-center justify-center
        overflow-hidden rounded-[22px]
        border border-white/[0.06]
        bg-background/80
        px-5 pb-5 pt-10
        sm:min-h-[340px]
        sm:px-8 sm:pt-12
        [perspective:1200px]
      "
    >
      {/* Background grid */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0
          bg-[linear-gradient(#ffffff06_1px,transparent_1px),linear-gradient(90deg,#ffffff06_1px,transparent_1px)]
          bg-size-[32px_32px]
          mask-[radial-gradient(ellipse_at_center,black,transparent_85%)]
        "
      />

      {/* Ambient illumination */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          left-1/2 top-1/2 size-56
          -translate-x-1/2 -translate-y-1/2
          rounded-full bg-primary/10
          blur-[100px]
        "
      />

      {/* Large project watermark */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute
          right-4 top-0 select-none
          text-[110px] font-black
          leading-none text-white/[0.025]
        "
      >
        {project.number}
      </span>

      {/* Floating browser window */}

      <motion.div
        initial={
          reduce
            ? false
            : {
                opacity: 0,
                y: 35,
                rotateX: 12,
              }
        }
        whileInView={{
          opacity: 1,
          y: 0,
          rotateX: 0,
        }}
        viewport={{ once: true }}
        transition={{
          duration: reduce ? 0 : 0.9,
          ease: EASE,
        }}
        whileHover={
          reduce
            ? undefined
            : {
                y: -10,
                rotateX: 5,
                scale: 1.035,
              }
        }
        className="
          relative z-10 w-full
          overflow-hidden rounded-xl
          border border-white/15
          bg-surface
          shadow-[0_30px_60px_rgba(0,0,0,0.55)]
        "
      >
        {/* Browser header */}

        <div
          className="
            flex items-center justify-between
            gap-3 border-b border-white/10
            bg-white/[0.025] px-4 py-3
          "
        >
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="size-2 rounded-full bg-red-400/80" />
            <span className="size-2 rounded-full bg-yellow-400/80" />
            <span className="size-2 rounded-full bg-primary/80" />
          </div>

          <div
            className="
              flex min-w-0 items-center gap-2
              rounded-md border border-white/[0.06]
              bg-background/60 px-3 py-1
            "
          >
            <Globe
              size={11}
              className="shrink-0 text-muted"
            />

            <span
              className="
                truncate font-mono
                text-[9px] text-muted
              "
            >
              {project.name.toLowerCase()} / preview
            </span>
          </div>

          <Code2
            size={14}
            className="shrink-0 text-muted"
          />
        </div>

        {/* Project screenshot */}

        <div
          className="
            relative aspect-video
            overflow-hidden bg-background
          "
        >
          {/* Fallback when screenshot is unavailable */}

          <div
            className="
              absolute inset-0 flex flex-col
              items-center justify-center
              gap-3 bg-linear-to-br
              from-surface to-background
            "
          >
            <div
              className="
                flex size-16 items-center
                justify-center rounded-2xl
                border border-primary/20
                bg-primary/10 text-primary
                shadow-[0_0_35px_#C2F52715]
              "
            >
              <Icon size={30} strokeWidth={1.5} />
            </div>

            <h3 className="text-2xl font-black text-foreground">
              {project.name}
            </h3>

            <p className="text-xs text-muted">
              {project.subtitle}
            </p>
          </div>

          <img
            src={project.image}
            alt={`${project.name} application preview`}
            loading="lazy"
            decoding="async"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
            className="
              absolute inset-0 size-full
              object-cover object-top
              transition-transform duration-700
              motion-safe:group-hover:scale-105
            "
          />

          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute inset-0
              bg-linear-to-t
              from-black/20 to-transparent
            "
          />
        </div>
      </motion.div>

      {/* Floating project category */}

      <motion.div
        animate={
          reduce
            ? { y: 0 }
            : { y: [0, -6, 0] }
        }
        transition={{
          duration: 4,
          repeat: reduce ? 0 : Infinity,
          ease: "easeInOut",
        }}
        className="
          absolute left-3 top-3 z-20
          flex items-center gap-2
          rounded-full border border-primary/20
          bg-background/90 px-3 py-2
          backdrop-blur-xl
        "
      >
        <Icon size={13} className="text-primary" />

        <span
          className="
            font-mono text-[8px]
            uppercase tracking-wider
            text-primary
          "
        >
          {project.category}
        </span>
      </motion.div>

      {/* Decorative corner markers */}

      <span className="absolute bottom-3 left-3 size-4 border-b border-l border-primary/30" />

      <span className="absolute bottom-3 right-3 size-4 border-b border-r border-primary/30" />
    </div>
  );
}

// ============================================================
// INTERACTIVE PROJECT CARD
// ============================================================

function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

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
    [5, -5]
  );

  const rotateY = useTransform(
    smoothX,
    [-0.5, 0.5],
    [-5, 5]
  );

  const spotlight = useTransform(
    [glowX, glowY],
    ([x, y]) =>
      `radial-gradient(
        450px circle at ${x}% ${y}%,
        rgba(194,245,39,0.09),
        transparent 75%
      )`
  );

  function handleMove(
    event: PointerEvent<HTMLDivElement>
  ) {
    if (
      !ref.current ||
      reduce ||
      event.pointerType !== "mouse"
    ) {
      return;
    }

    const rect = ref.current.getBoundingClientRect();

    const x = Math.max(
      0,
      Math.min(1, (event.clientX - rect.left) / rect.width)
    );

    const y = Math.max(
      0,
      Math.min(1, (event.clientY - rect.top) / rect.height)
    );

    mouseX.set(x - 0.5);
    mouseY.set(y - 0.5);

    glowX.set(x * 100);
    glowY.set(y * 100);
  }

  function reset() {
    mouseX.set(0);
    mouseY.set(0);

    glowX.set(50);
    glowY.set(50);
  }

  return (
    <motion.article
      initial={
        reduce
          ? false
          : {
              opacity: 0,
              y: 45,
            }
      }
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.1,
      }}
      transition={{
        duration: reduce ? 0 : 0.8,
        delay: reduce ? 0 : index * 0.15,
        ease: EASE,
      }}
      className="min-w-0 [perspective:1400px]"
    >
      <motion.div
        ref={ref}
        onPointerMove={handleMove}
        onPointerLeave={reset}
        style={{
          rotateX,
          rotateY,
        }}
        className="
          group relative flex h-full flex-col
          overflow-hidden rounded-[30px]
          border border-white/[0.08]
          bg-surface/75 p-3
          backdrop-blur-2xl
          transition-colors duration-500
          hover:border-primary/30
        "
      >
        {/* Interactive card spotlight */}

        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="
            pointer-events-none absolute inset-0
            opacity-0 transition-opacity duration-500
            group-hover:opacity-100
          "
        />

        {/* Glass reflection */}

        <span
          aria-hidden="true"
          className="
            pointer-events-none absolute
            inset-x-10 top-0 h-px
            bg-linear-to-r from-transparent
            via-white/20 to-transparent
            group-hover:via-primary/50
          "
        />

        {/* Project visual */}

        <ProjectPreview project={project} />

        {/* Project content */}

        <div className="relative z-10 flex flex-1 flex-col p-4 sm:p-6">

          {/* Number and status */}

          <div className="flex items-center justify-between gap-3">
            <span
              className="
                font-mono text-[10px]
                uppercase tracking-[0.2em]
                text-muted
              "
            >
              Project / {project.number}
            </span>

            <div
              className="
                flex items-center gap-2
                rounded-full border border-primary/15
                bg-primary/5 px-3 py-1.5
              "
            >
              <span
                className="
                  size-1.5 rounded-full
                  bg-primary shadow-[0_0_8px_#C2F527]
                "
              />

              <span className="text-[9px] font-bold text-primary">
                {project.status}
              </span>
            </div>
          </div>

          {/* Project title */}

          <h3
            className="
              mt-5 text-4xl font-black
              tracking-[-0.05em]
              text-foreground
              transition-colors duration-300
              group-hover:text-primary
              sm:text-5xl
            "
          >
            {project.name}
          </h3>

          <p className="mt-2 text-sm font-semibold text-primary">
            {project.subtitle}
          </p>

          {/* Description */}

          <p
            className="
              mt-4 text-sm leading-[1.8]
              text-muted
            "
          >
            {project.description}
          </p>

          {/* Technology badges */}

          <div className="mt-6 flex flex-wrap gap-2">
            {project.technologies.map((technology) => (
              <span
                key={technology}
                className="
                  rounded-lg border border-white/[0.08]
                  bg-white/[0.025] px-3 py-1.5
                  font-mono text-[10px]
                  text-muted transition-colors
                  hover:border-primary/30
                  hover:text-primary
                "
              >
                {technology}
              </span>
            ))}
          </div>

          {/* Project actions */}

          <div className="mt-auto pt-7">
            <div
              className="
                flex flex-wrap items-center gap-3
                border-t border-white/[0.08] pt-6
              "
            >
              <Link
                to={`/projects/${project.id}`}
                className="
                  group/button inline-flex
                  items-center gap-3 rounded-full
                  bg-primary px-5 py-3
                  text-xs font-black text-background
                  transition-shadow duration-300
                  hover:shadow-[0_0_25px_#C2F52740]
                  focus-visible:outline-2
                  focus-visible:outline-offset-4
                  focus-visible:outline-primary
                "
              >
                View Project

                <ArrowUpRight
                  size={16}
                  className="
                    transition-transform
                    group-hover/button:-translate-y-0.5
                    group-hover/button:translate-x-0.5
                  "
                />
              </Link>

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    inline-flex items-center gap-2
                    rounded-full border border-white/10
                    bg-white/[0.03] px-5 py-3
                    text-xs font-semibold text-muted
                    transition-colors
                    hover:border-primary/30
                    hover:text-primary
                    focus-visible:outline-2
                    focus-visible:outline-offset-4
                    focus-visible:outline-primary
                  "
                >
                  <Globe size={15} />

                  Live Demo

                  <ArrowUpRight size={14} />
                </a>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.article>
  );
}

// ============================================================
// MAIN FEATURED PROJECTS SECTION
// ============================================================

export default function FeaturedProjects() {
  const reduce = useReducedMotion();

  return (
    <section
      id="featured-projects"
      className="
        relative isolate w-full
        overflow-hidden section-space
      "
    >
      {/* Ambient background */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          left-1/2 top-1/2 -z-10
          h-[500px] w-[80%]
          -translate-x-1/2 -translate-y-1/2
          rounded-full bg-primary/[0.025]
          blur-[150px]
        "
      />

      <div
        className="
          mx-auto max-w-[1450px]
          px-6 sm:px-10 lg:px-16 xl:px-24
        "
      >
        {/* ====================================================
            SECTION HEADING
        ==================================================== */}

        <motion.div
          initial={
            reduce
              ? false
              : { opacity: 0, y: 30 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{
            duration: reduce ? 0 : 0.8,
            ease: EASE,
          }}
          className="
            mb-14 flex flex-col gap-6
            lg:flex-row lg:items-end
            lg:justify-between
          "
        >
          <div>
            <div
              className="
                mb-6 inline-flex items-center gap-2
                rounded-full border border-primary/20
                bg-primary/5 px-4 py-2
              "
            >
              <FolderKanban
                size={15}
                className="text-primary"
              />

              <span
                className="
                  font-mono text-[10px]
                  uppercase tracking-[0.2em]
                  text-primary
                "
              >
                Selected Work
              </span>
            </div>

            <h2
              className="
                text-[clamp(2.8rem,6vw,6rem)]
                font-black leading-[0.95]
                tracking-[-0.055em]
                text-foreground
              "
            >
              Ideas turned

              <span className="mt-2 block text-primary">
                into reality.
              </span>
            </h2>
          </div>

          <div className="max-w-sm">
            <p
              className="
                text-sm leading-relaxed
                text-muted sm:text-base
              "
            >
              A selection of personal projects where
              curiosity meets technology, showcasing
              my hands-on development journey.
            </p>

            <div className="mt-5 flex items-center gap-3">
              <Layers3 size={17} className="text-primary" />

              <span
                className="
                  font-mono text-[10px]
                  uppercase tracking-widest
                  text-muted
                "
              >
                Designed. Developed. Built.
              </span>
            </div>
          </div>
        </motion.div>

        {/* ====================================================
            PROJECT GRID
        ==================================================== */}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {projects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
            />
          ))}
        </div>

        {/* ====================================================
            VIEW ALL PROJECTS
        ==================================================== */}

        <motion.div
          initial={
            reduce
              ? false
              : { opacity: 0, y: 20 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{
            duration: reduce ? 0 : 0.7,
          }}
          className="
            mt-14 flex items-center
            justify-center gap-6
          "
        >
          <span
            aria-hidden="true"
            className="
              hidden h-px flex-1
              bg-linear-to-r from-transparent
              to-white/10 sm:block
            "
          />

          <Link
            to="/projects"
            className="
              group inline-flex shrink-0
              items-center gap-4 rounded-full
              border border-primary/25
              bg-primary/5 px-7 py-4
              text-sm font-bold text-primary
              backdrop-blur-xl
              transition-all duration-300
              hover:bg-primary hover:text-background
              hover:shadow-[0_0_30px_#C2F52725]
              focus-visible:outline-2
              focus-visible:outline-offset-4
              focus-visible:outline-primary
            "
          >
            Explore All Projects

            <ArrowRight
              size={18}
              className="
                transition-transform
                group-hover:translate-x-1
              "
            />
          </Link>

          <span
            aria-hidden="true"
            className="
              hidden h-px flex-1
              bg-linear-to-l from-transparent
              to-white/10 sm:block
            "
          />
        </motion.div>
      </div>
    </section>
  );
}