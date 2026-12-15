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
  ArrowUpRight,
  ExternalLink,
  FolderOpen,
  Layers3,
  Plus,
  Search,
  Settings2,
  Pencil,
  Trash2,
  X,
  Code2,
  Globe,
  CalendarDays,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

import { SiGithub } from "react-icons/si";

import {
  projectCategories,
  type Project,
} from "../../data/projects";

import useProjects from "../../hooks/useProjects";
import ProjectModal from "./ProjectModal";

const EASE = [0.22, 1, 0.36, 1] as const;

const SPRING = {
  stiffness: 120,
  damping: 22,
  mass: 0.8,
};

// ============================================================
// PROJECT SCREENSHOT
// ============================================================

function ProjectScreenshot({
  project,
}: {
  project: Project;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className="
        relative aspect-video overflow-hidden
        bg-background
      "
    >
      {project.image && !failed ? (
        <img
          src={project.image}
          alt={`${project.name} application screenshot`}
          loading="lazy"
          onError={() => setFailed(true)}
          className="
            size-full object-cover object-top
            transition-transform duration-700
            motion-safe:group-hover:scale-105
          "
        />
      ) : (
        <div
          className="
            relative flex size-full flex-col
            items-center justify-center
            overflow-hidden
            bg-linear-to-br from-surface
            via-background to-[#18210e]
          "
        >
          <div
            className="
              absolute inset-0
              bg-[linear-gradient(#ffffff06_1px,transparent_1px),linear-gradient(90deg,#ffffff06_1px,transparent_1px)]
              bg-size-[25px_25px]
            "
          />

          <div
            className="
              absolute size-40 rounded-full
              bg-primary/10 blur-[70px]
            "
          />

          <Code2
            size={45}
            className="relative text-primary"
          />

          <h3
            className="
              relative mt-4 font-display
              text-4xl font-bold
            "
          >
            {project.name}
            <span className="text-primary">.</span>
          </h3>

          <p className="relative mt-2 text-xs text-muted">
            {project.title}
          </p>
        </div>
      )}

      <div
        className="
          pointer-events-none absolute inset-0
          bg-linear-to-t from-background/40
          to-transparent
        "
      />
    </div>
  );
}

// ============================================================
// INTERACTIVE 3D PROJECT CARD
// ============================================================

function ProjectCard({
  project,
  index,
  manageMode,
  onEdit,
  onDelete,
}: {
  project: Project;
  index: number;
  manageMode: boolean;
  onEdit: () => void;
  onDelete: () => void;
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
    [7, -7],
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
        400px circle at ${x}% ${y}%,
        rgba(194,245,39,0.12),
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

  return (
    <motion.div
      layout={!reduce}
      initial={
        reduce
          ? false
          : { opacity: 0, y: 25, scale: 0.97 }
      }
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: reduce ? 1 : 0.95 }}
      transition={{
        duration: reduce ? 0 : 0.5,
        delay: reduce ? 0 : Math.min(index * 0.08, 0.24),
        ease: EASE,
      }}
      onPointerMove={handleMove}
      onPointerLeave={resetPointer}
      className="min-w-0 [perspective:1400px]"
    >
      <motion.article
        style={{
          rotateX: reduce ? 0 : rotateX,
          rotateY: reduce ? 0 : rotateY,
        }}
        className="
          group relative isolate flex h-full
          flex-col overflow-hidden
          rounded-[30px] border border-white/10
          bg-surface/80 p-4
          backdrop-blur-2xl
          transition-colors duration-500
          hover:border-primary/35 sm:p-5
        "
      >
        {/* Cursor-responsive lighting */}

        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="
            pointer-events-none absolute inset-0
            -z-10 opacity-0 transition-opacity
            duration-500 group-hover:opacity-100
          "
        />

        {/* Browser preview */}

        <div
          className="
            relative overflow-hidden rounded-2xl
            border border-white/10 bg-background
          "
        >
          <div
            className="
              flex items-center justify-between
              gap-3 border-b border-white/10
              px-4 py-3
            "
          >
            <div className="flex gap-1.5">
              <span className="size-2 rounded-full bg-red-400" />
              <span className="size-2 rounded-full bg-yellow-400" />
              <span className="size-2 rounded-full bg-green-400" />
            </div>

            <span
              className="
                flex items-center gap-2
                font-mono text-[9px] text-muted
              "
            >
              <Globe size={11} className="text-primary" />
              {project.name.toLowerCase()} / preview
            </span>

            <Link
              to={`/projects/${project.slug}`}
              aria-label={`View ${project.name} details`}
              className="text-muted hover:text-primary"
            >
              <ArrowUpRight size={15} />
            </Link>
          </div>

          <ProjectScreenshot
            key={project.image}
            project={project}
          />

          {/* Status badge */}

          <span
            className="
              absolute bottom-3 left-3
              inline-flex items-center gap-2
              rounded-full border border-primary/20
              bg-background/90 px-3 py-2
              text-[10px] text-primary
              backdrop-blur-xl
            "
          >
            <span className="size-1.5 rounded-full bg-primary" />
            {project.status}
          </span>
        </div>

        {/* Project information */}

        <div className="flex flex-1 flex-col p-2 pt-6">
          <div
            className="
              flex items-center justify-between gap-3
            "
          >
            <span
              className="
                font-mono text-[9px]
                uppercase tracking-widest text-primary
              "
            >
              {project.category}
            </span>

            <span
              className="
                flex items-center gap-2
                text-xs text-muted
              "
            >
              <CalendarDays size={13} />
              {project.year}
            </span>
          </div>

          <h3
            className="
              mt-4 font-display text-4xl
              font-bold tracking-tight
              text-foreground
            "
          >
            {project.name}
            <span className="text-primary">.</span>
          </h3>

          <p className="mt-2 text-sm font-medium text-foreground">
            {project.title}
          </p>

          <p
            className="
              mt-4 text-sm leading-[1.85]
              text-muted
            "
          >
            {project.description}
          </p>

          {/* Technology stack */}

          <div className="mt-5 flex flex-wrap gap-2">
            {project.technologies.map((technology) => (
              <span
                key={technology}
                className="
                  rounded-full border border-white/10
                  bg-background/70 px-3 py-1.5
                  text-[10px] text-muted
                  transition-colors
                  hover:border-primary/25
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
                flex flex-wrap items-center gap-2
                border-t border-white/10 pt-5
              "
            >
              <Link
                to={`/projects/${project.slug}`}
                className="
                  inline-flex items-center gap-2
                  rounded-full bg-primary
                  px-4 py-3 text-xs font-bold
                  text-background hover:opacity-85
                "
              >
                View Project
                <ArrowUpRight size={15} />
              </Link>

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    inline-flex items-center gap-2
                    rounded-full border border-white/10
                    px-4 py-3 text-xs text-foreground
                    hover:border-primary/30
                    hover:text-primary
                  "
                >
                  Live Demo
                  <ExternalLink size={14} />
                </a>
              )}

              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.name} GitHub repository`}
                  className="
                    flex size-10 items-center
                    justify-center rounded-full
                    border border-white/10
                    text-foreground
                    hover:border-primary/30
                    hover:text-primary
                  "
                >
                  <SiGithub size={17} />
                </a>
              )}
            </div>
          </div>

          {/* Management actions */}

          {manageMode && (
            <div
              className="
                mt-5 flex gap-3
                border-t border-white/10 pt-5
              "
            >
              <button
                type="button"
                onClick={onEdit}
                className="
                  flex flex-1 items-center
                  justify-center gap-2
                  rounded-xl border border-primary/20
                  bg-primary/5 px-4 py-3
                  text-xs text-primary
                  hover:bg-primary/10
                "
              >
                <Pencil size={14} />
                Edit
              </button>

              <button
                type="button"
                onClick={onDelete}
                className="
                  flex flex-1 items-center
                  justify-center gap-2
                  rounded-xl border border-red-500/20
                  bg-red-500/5 px-4 py-3
                  text-xs text-red-400
                  hover:bg-red-500/10
                "
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          )}
        </div>
      </motion.article>
    </motion.div>
  );
}

// ============================================================
// ADD NEW PROJECT CARD
// ============================================================

function AddProjectCard({
  onClick,
}: {
  onClick: () => void;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={reduce ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={reduce ? undefined : { y: -5 }}
      whileTap={reduce ? undefined : { scale: 0.98 }}
      className="
        group relative flex min-h-[400px]
        w-full flex-col items-center
        justify-center overflow-hidden
        rounded-[30px] border
        border-dashed border-primary/25
        bg-surface/40 p-8 text-center
        transition-colors duration-500
        hover:border-primary/60
        hover:bg-primary/[0.035]
      "
    >
      <div
        className="
          pointer-events-none absolute
          size-48 rounded-full
          bg-primary/10 opacity-0 blur-[80px]
          transition-opacity duration-500
          group-hover:opacity-100
        "
      />

      <motion.div
        whileHover={
          reduce ? undefined : { rotate: 90 }
        }
        className="
          relative flex size-20
          items-center justify-center
          rounded-3xl border border-primary/25
          bg-primary/10 text-primary
          shadow-[0_0_35px_#C2F52710]
        "
      >
        <Plus size={36} strokeWidth={1.5} />
      </motion.div>

      <h3
        className="
          mt-6 font-display text-2xl
          font-bold text-foreground
        "
      >
        Add New Project
      </h3>

      <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
        Expand your portfolio with your latest creations.
      </p>
    </motion.button>
  );
}

// ============================================================
// MAIN PROJECTS GRID
// ============================================================

export default function ProjectsGrid() {
  const reduce = useReducedMotion();

  const { projects, updateProjects } = useProjects();

  const [activeCategory, setActiveCategory] =
    useState("All Projects");

  const [search, setSearch] = useState("");
  const [manageMode, setManageMode] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [editingProject, setEditingProject] =
    useState<Project | undefined>();

  const [message, setMessage] = useState("");

  const filters = [
    "All Projects",
    ...projectCategories,
  ];

  const visibleProjects = projects.filter((project) => {
    const matchesCategory =
      activeCategory === "All Projects" ||
      project.category === activeCategory;

    const searchableText = [
      project.name,
      project.title,
      project.description,
      project.category,
      ...project.technologies,
    ]
      .join(" ")
      .toLowerCase();

    return (
      matchesCategory &&
      searchableText.includes(search.trim().toLowerCase())
    );
  });

  function openAddModal() {
    setEditingProject(undefined);
    setModalOpen(true);
  }

  function openEditModal(project: Project) {
    setEditingProject(project);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingProject(undefined);
  }

  function handleSave(project: Project) {
    const exists = projects.some(
      (item) => item.id === project.id,
    );

    const nextProjects = exists
      ? projects.map((item) =>
          item.id === project.id ? project : item,
        )
      : [...projects, project];

    updateProjects(nextProjects);

    setMessage(
      exists
        ? "Project updated successfully."
        : "New project added successfully.",
    );

    setActiveCategory("All Projects");
    setSearch("");
    closeModal();
  }

  function handleDelete(project: Project) {
    const confirmed = window.confirm(
      `Delete "${project.name}" from your portfolio?`,
    );

    if (!confirmed) return;

    try {
      updateProjects(
        projects.filter(
          (item) => item.id !== project.id,
        ),
      );

      setMessage("Project deleted successfully.");
    } catch {
      setMessage("Unable to delete the project.");
    }
  }

  return (
    <section
      id="projects-grid"
      className="
        relative isolate w-full
        overflow-hidden
        section-space
      "
    >
      {/* Ambient background */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          -left-40 top-1/3 -z-10
          size-[500px] rounded-full
          bg-primary/[0.035] blur-[160px]
        "
      />

      <div
        className="
          mx-auto max-w-[1450px]
          px-6 sm:px-10 lg:px-16 xl:px-24
        "
      >
        {/* Section heading */}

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
            mb-12 flex flex-col gap-6
            lg:flex-row lg:items-end
            lg:justify-between
          "
        >
          <div>
            <div
              className="
                mb-6 inline-flex items-center
                gap-3 rounded-full
                border border-primary/20
                bg-primary/5 px-4 py-2
              "
            >
              <Layers3 size={16} className="text-primary" />

              <span
                className="
                  font-mono text-[10px]
                  uppercase tracking-[0.2em]
                  text-primary
                "
              >
                Project Collection / 02
              </span>
            </div>

            <h2
              className="
                font-display
                text-[clamp(2.8rem,6vw,6rem)]
                font-bold leading-[0.95]
                tracking-[-0.055em]
              "
            >
              Ideas brought

              <span className="mt-2 block text-primary">
                to life.
              </span>
            </h2>
          </div>

          <p
            className="
              max-w-sm text-sm leading-[1.85]
              text-muted sm:text-base
            "
          >
            Explore my hands-on projects, the technologies
            behind them and the ideas transformed into
            functional applications.
          </p>
        </motion.div>

        {/* Search and management toolbar */}

        <div
          className="
            mb-5 flex flex-col gap-4
            rounded-2xl border border-white/10
            bg-surface/60 p-4 backdrop-blur-xl
            lg:flex-row lg:items-center
            lg:justify-between
          "
        >
          <div
            className="
              flex items-center gap-3
              rounded-xl border border-white/10
              bg-background/80 px-4
              lg:w-[320px]
            "
          >
            <Search size={17} className="text-primary" />

            <input
              aria-label="Search projects"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search projects..."
              className="
                min-w-0 flex-1 bg-transparent
                py-3 text-sm text-foreground
                outline-none placeholder:text-muted
              "
            />

            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch("")}
                className="text-muted hover:text-primary"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              aria-pressed={manageMode}
              onClick={() => setManageMode(!manageMode)}
              className={`
                inline-flex items-center gap-2
                rounded-xl border px-4 py-3
                text-xs font-medium
                transition-colors
                ${
                  manageMode
                    ? "border-primary/30 bg-primary/10 text-primary"
                    : "border-white/10 text-muted hover:text-primary"
                }
              `}
            >
              <Settings2 size={16} />

              {manageMode ? "Done" : "Manage Projects"}
            </button>

            {manageMode && (
              <button
                type="button"
                onClick={openAddModal}
                className="
                  inline-flex items-center gap-2
                  rounded-xl bg-primary px-4 py-3
                  text-xs font-bold text-background
                  hover:opacity-85
                "
              >
                <Plus size={17} />
                Add New Project
              </button>
            )}
          </div>
        </div>

        {/* Category filters */}

        <div
          role="group"
          aria-label="Filter projects"
          className="
            mb-8 flex flex-wrap gap-2
            rounded-2xl border border-white/10
            bg-surface/50 p-3
          "
        >
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              aria-pressed={activeCategory === filter}
              onClick={() => setActiveCategory(filter)}
              className={`
                relative isolate rounded-xl
                px-4 py-3 text-xs font-medium
                transition-colors
                ${
                  activeCategory === filter
                    ? "text-background"
                    : "text-muted hover:text-primary"
                }
              `}
            >
              {activeCategory === filter && (
                <motion.span
                  layoutId={
                    reduce
                      ? undefined
                      : "active-project-filter"
                  }
                  transition={
                    reduce
                      ? { duration: 0 }
                      : {
                          type: "spring",
                          stiffness: 350,
                          damping: 30,
                        }
                  }
                  className="
                    absolute inset-0 -z-10
                    rounded-xl bg-primary
                  "
                />
              )}

              {filter}
            </button>
          ))}
        </div>

        {/* Notification */}

        <AnimatePresence>
          {message && (
            <motion.div
              role="status"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="
                mb-6 flex items-center
                justify-between gap-3
                rounded-xl border border-primary/20
                bg-primary/5 p-4
                text-sm text-primary
              "
            >
              <span className="flex items-center gap-3">
                <CheckCircle2 size={18} />
                {message}
              </span>

              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => setMessage("")}
              >
                <X size={17} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Project count */}

        <div
          className="
            mb-5 flex items-center
            justify-between gap-3
          "
        >
          <div
            role="status"
            className="flex items-center gap-2"
          >
            <span className="size-1.5 rounded-full bg-primary" />

            <span
              className="
                font-mono text-[10px]
                uppercase tracking-widest text-muted
              "
            >
              {String(visibleProjects.length).padStart(2, "0")}
              {" "}Projects
            </span>
          </div>

          <span
            className="
              hidden font-mono text-[9px]
              uppercase tracking-widest
              text-primary sm:block
            "
          >
            Selected Work / Portfolio
          </span>
        </div>

        {/* Project gallery */}

        <motion.div
          layout={!reduce}
          className="grid gap-6 lg:grid-cols-2"
        >
          <AnimatePresence mode="sync">
            {visibleProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                manageMode={manageMode}
                onEdit={() => openEditModal(project)}
                onDelete={() => handleDelete(project)}
              />
            ))}
          </AnimatePresence>

          {manageMode && (
            <AddProjectCard onClick={openAddModal} />
          )}
        </motion.div>

        {/* Empty state */}

        {!visibleProjects.length && !manageMode && (
          <div
            className="
              rounded-[30px] border border-white/10
              bg-surface/50 px-6 py-20 text-center
            "
          >
            <FolderOpen
              size={45}
              className="mx-auto text-primary/60"
            />

            <h3 className="mt-5 text-xl font-bold">
              No projects found
            </h3>

            <p className="mt-3 text-sm text-muted">
              Try a different search or category.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveCategory("All Projects");
              }}
              className="
                mt-6 rounded-full bg-primary
                px-5 py-3 text-xs font-bold
                text-background
              "
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Bottom signature */}

        <div
          className="
            mt-12 flex items-center
            justify-between gap-4
            border-t border-white/10 pt-6
          "
        >
          <span
            className="
              font-mono text-[9px]
              uppercase tracking-widest text-muted
            "
          >
            Ideas. Execution. Innovation.
          </span>

          <div className="hidden items-center gap-2 sm:flex">
            <Sparkles size={15} className="text-primary" />

            <span
              className="
                font-mono text-[9px]
                uppercase tracking-widest text-primary
              "
            >
              Always Building
            </span>
          </div>
        </div>
      </div>

      {/* Add/Edit Project Modal */}

      {modalOpen && (
        <ProjectModal
          project={editingProject}
          existingProjects={projects}
          onClose={closeModal}
          onSave={handleSave}
        />
      )}
    </section>
  );
}