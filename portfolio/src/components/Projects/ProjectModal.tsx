import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  X,
  Upload,
  Plus,
  Save,
  ImageIcon,
  FolderOpen,
} from "lucide-react";

import {
  createSlug,
  isValidUrl,
  projectCategories,
  type Project,
  type ProjectCategory,
  type ProjectStatus,
} from "../../data/projects";

interface ProjectModalProps {
  project?: Project;
  existingProjects: Project[];
  onClose: () => void;
  onSave: (project: Project) => void;
}

const inputClass = `
  w-full rounded-xl border border-white/10
  bg-background px-4 py-3 text-sm
  text-foreground outline-none
  placeholder:text-muted/60
  transition-colors focus:border-primary/50
`;

const labelClass = `
  mb-2 block text-xs font-medium text-muted
`;

export default function ProjectModal({
  project,
  existingProjects,
  onClose,
  onSave,
}: ProjectModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const readerRef = useRef<FileReader | null>(null);

  const reduce = useReducedMotion();

  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    name: project?.name ?? "",
    title: project?.title ?? "",
    category: project?.category ?? "Full Stack",
    description: project?.description ?? "",
    overview: project?.overview ?? "",
    technologies:
      project?.technologies.join(", ") ?? "",
    features: project?.features.join("\n") ?? "",
    image: project?.image ?? "",
    liveUrl: project?.liveUrl ?? "",
    githubUrl: project?.githubUrl ?? "",
    year:
      project?.year ??
      String(new Date().getFullYear()),
    status: project?.status ?? "In Development",
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow =
      document.body.style.overflow;

    dialog?.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      readerRef.current?.abort();
      dialog?.close();

      document.body.style.overflow =
        previousOverflow;
    };
  }, []);

  function updateField<K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function handleImageUpload(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (
      ![
        "image/jpeg",
        "image/png",
        "image/webp",
      ].includes(file.type)
    ) {
      setError("Please upload a JPG, PNG or WebP image.");
      return;
    }

    if (file.size > 1024 * 1024) {
      setError("Image size must be below 1 MB.");
      return;
    }

    readerRef.current?.abort();

    setUploading(true);
    setError("");

    const reader = new FileReader();
    readerRef.current = reader;

    reader.onload = () => {
      updateField("image", String(reader.result));
      setUploading(false);
    };

    reader.onerror = () => {
      setError("Unable to read the selected image.");
      setUploading(false);
    };

    reader.readAsDataURL(file);
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setError("");

    if (uploading) return;

    if (
      !form.name.trim() ||
      !form.title.trim() ||
      !form.description.trim()
    ) {
      setError(
        "Project name, title and description are required.",
      );
      return;
    }

    if (
      !isValidUrl(form.liveUrl) ||
      !isValidUrl(form.githubUrl)
    ) {
      setError("Please enter valid HTTP or HTTPS URLs.");
      return;
    }

    if (
      form.image &&
      !form.image.startsWith("/") &&
      !/^data:image\/(png|jpeg|webp);base64,/.test(
        form.image,
      ) &&
      !isValidUrl(form.image)
    ) {
      setError("Please enter a valid image URL.");
      return;
    }

    const slug = project?.slug ?? createSlug(form.name);

    if (!slug) {
      setError("Please enter a valid project name.");
      return;
    }

    const duplicate = existingProjects.some(
      (item) =>
        item.slug === slug &&
        item.id !== project?.id,
    );

    if (duplicate) {
      setError("A project with this name already exists.");
      return;
    }

    const nextProject: Project = {
      id: project?.id ?? crypto.randomUUID(),
      slug,
      name: form.name.trim(),
      title: form.title.trim(),
      category: form.category as ProjectCategory,
      description: form.description.trim(),
      overview:
        form.overview.trim() ||
        form.description.trim(),
      technologies: [
        ...new Set(
          form.technologies
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
        ),
      ],
      features: form.features
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
      image: form.image.trim(),
      liveUrl: form.liveUrl.trim(),
      githubUrl: form.githubUrl.trim(),
      year: form.year.trim(),
      status: form.status as ProjectStatus,
    };

    try {
      onSave(nextProject);
    } catch {
      setError(
        "Unable to save. Browser storage may be full. Try a smaller image or an image URL.",
      );
    }
  }

  return (
    <dialog
      ref={dialogRef}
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
        max-h-[92dvh] w-[94%] max-w-[800px]
        overflow-y-auto rounded-[30px]
        border border-primary/20
        bg-surface p-0 text-foreground
        shadow-[0_0_80px_#00000080]
        backdrop:bg-black/80
        backdrop:backdrop-blur-md
      "
    >
      <motion.div
        initial={
          reduce
            ? false
            : { opacity: 0, scale: 0.96, y: 15 }
        }
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
        }}
        transition={{ duration: reduce ? 0 : 0.3 }}
        className="p-6 sm:p-8"
      >
        {/* Header */}

        <div
          className="
            mb-8 flex items-center
            justify-between gap-4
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
              <FolderOpen size={24} />
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold">
                {project ? "Edit Project" : "Add New Project"}
              </h2>

              <p className="mt-1 text-xs text-muted">
                Manage your project portfolio.
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close project form"
            onClick={onClose}
            className="
              flex size-10 items-center
              justify-center rounded-xl
              border border-white/10
              text-muted hover:text-primary
            "
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Image preview */}

          <div
            className="
              relative mb-6 flex aspect-video
              items-center justify-center
              overflow-hidden rounded-2xl
              border border-dashed border-primary/20
              bg-background
            "
          >
            {form.image ? (
              <img
                key={form.image}
                src={form.image}
                alt="Project screenshot preview"
                className="size-full object-contain"
              />
            ) : (
              <div className="text-center">
                <ImageIcon
                  size={40}
                  className="mx-auto text-primary/50"
                />

                <p className="mt-3 text-sm text-muted">
                  Project Screenshot
                </p>
              </div>
            )}
          </div>

          <div className="mb-6 flex flex-wrap gap-3">
            <label
              className="
                inline-flex cursor-pointer
                items-center gap-2 rounded-xl
                border border-primary/20
                bg-primary/5 px-4 py-3
                text-xs font-medium text-primary
                hover:bg-primary/10
              "
            >
              <Upload size={16} />

              {uploading ? "Uploading..." : "Upload Image"}

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageUpload}
                className="sr-only"
              />
            </label>

            {form.image && (
              <button
                type="button"
                onClick={() => {
                  readerRef.current?.abort();
                  setUploading(false);
                  updateField("image", "");
                }}
                className="
                  rounded-xl border border-white/10
                  px-4 py-3 text-xs text-muted
                  hover:text-red-400
                "
              >
                Remove Image
              </button>
            )}
          </div>

          <div className="mb-6">
            <label className={labelClass} htmlFor="project-image">
              Image URL
            </label>

            <input
              id="project-image"
              className={inputClass}
              value={
                form.image.startsWith("data:")
                  ? ""
                  : form.image
              }
              onChange={(event) =>
                updateField("image", event.target.value)
              }
              placeholder="https://example.com/project.webp"
            />
          </div>

          {/* Basic project information */}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="project-name">
                Project Name *
              </label>

              <input
                id="project-name"
                required
                className={inputClass}
                value={form.name}
                onChange={(event) =>
                  updateField("name", event.target.value)
                }
                placeholder="Project name"
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="project-title">
                Project Title *
              </label>

              <input
                id="project-title"
                required
                className={inputClass}
                value={form.title}
                onChange={(event) =>
                  updateField("title", event.target.value)
                }
                placeholder="AI Website Builder"
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="project-category">
                Category
              </label>

              <select
                id="project-category"
                className={inputClass}
                value={form.category}
                onChange={(event) =>
                  updateField(
                    "category",
                    event.target.value as ProjectCategory,
                  )
                }
              >
                {projectCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass} htmlFor="project-status">
                Project Status
              </label>

              <select
                id="project-status"
                className={inputClass}
                value={form.status}
                onChange={(event) =>
                  updateField(
                    "status",
                    event.target.value as ProjectStatus,
                  )
                }
              >
                <option>Completed</option>
                <option>In Development</option>
              </select>
            </div>

            <div>
              <label className={labelClass} htmlFor="project-year">
                Year
              </label>

              <input
                id="project-year"
                className={inputClass}
                value={form.year}
                onChange={(event) =>
                  updateField("year", event.target.value)
                }
                placeholder="2026"
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="project-tech">
                Technologies
              </label>

              <input
                id="project-tech"
                className={inputClass}
                value={form.technologies}
                onChange={(event) =>
                  updateField(
                    "technologies",
                    event.target.value,
                  )
                }
                placeholder="React, Node.js, MongoDB"
              />
            </div>
          </div>

          {/* Project descriptions */}

          <div className="mt-5">
            <label className={labelClass} htmlFor="project-description">
              Short Description *
            </label>

            <textarea
              id="project-description"
              required
              rows={3}
              className={inputClass}
              value={form.description}
              onChange={(event) =>
                updateField(
                  "description",
                  event.target.value,
                )
              }
              placeholder="Briefly describe your project..."
            />
          </div>

          <div className="mt-5">
            <label className={labelClass} htmlFor="project-overview">
              Detailed Overview
            </label>

            <textarea
              id="project-overview"
              rows={5}
              className={inputClass}
              value={form.overview}
              onChange={(event) =>
                updateField("overview", event.target.value)
              }
              placeholder="Explain your project in detail..."
            />
          </div>

          <div className="mt-5">
            <label className={labelClass} htmlFor="project-features">
              Key Features — One per line
            </label>

            <textarea
              id="project-features"
              rows={5}
              className={inputClass}
              value={form.features}
              onChange={(event) =>
                updateField("features", event.target.value)
              }
              placeholder={
                "User authentication\nResponsive design\nAPI integration"
              }
            />
          </div>

          {/* Project links */}

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="project-live">
                Live Demo URL
              </label>

              <input
                id="project-live"
                type="url"
                className={inputClass}
                value={form.liveUrl}
                onChange={(event) =>
                  updateField("liveUrl", event.target.value)
                }
                placeholder="https://..."
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="project-github">
                GitHub Repository URL
              </label>

              <input
                id="project-github"
                type="url"
                className={inputClass}
                value={form.githubUrl}
                onChange={(event) =>
                  updateField("githubUrl", event.target.value)
                }
                placeholder="https://github.com/..."
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="
                mt-6 rounded-xl border border-red-500/20
                bg-red-500/10 p-4 text-sm text-red-400
              "
            >
              {error}
            </div>
          )}

          {/* Form actions */}

          <div
            className="
              mt-8 flex flex-wrap justify-end gap-3
              border-t border-white/10 pt-6
            "
          >
            <button
              type="button"
              onClick={onClose}
              className="
                rounded-full border border-white/10
                px-6 py-3 text-sm text-muted
                hover:text-foreground
              "
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={uploading}
              className="
                inline-flex items-center gap-2
                rounded-full bg-primary px-6 py-3
                text-sm font-bold text-background
                hover:opacity-90 disabled:opacity-50
              "
            >
              {project ? (
                <Save size={17} />
              ) : (
                <Plus size={17} />
              )}

              {project ? "Save Changes" : "Add Project"}
            </button>
          </div>
        </form>
      </motion.div>
    </dialog>
  );
}