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
  BriefcaseBusiness,
  Upload,
  ImageIcon,
  Award,
  Plus,
  Save,
  X,
} from "lucide-react";

import {
  isValidUrl,
  isValidImage,
  type Internship,
  type InternshipStatus,
  type WorkMode,
} from "../../data/internships";

interface InternshipModalProps {
  internship?: Internship;
  onClose: () => void;
  onSave: (internship: Internship) => void;
}

const inputClass = `
  w-full rounded-xl border border-white/10
  bg-background px-4 py-3 text-sm
  text-foreground outline-none
  placeholder:text-muted/60
  transition-colors focus:border-primary/50
`;

const labelClass =
  "mb-2 block text-xs font-medium text-muted";

export default function InternshipModal({
  internship,
  onClose,
  onSave,
}: InternshipModalProps) {
  const reduce = useReducedMotion();

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const readerRef =
    useRef<FileReader | null>(null);

  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    organization: internship?.organization ?? "",
    role: internship?.role ?? "",
    duration: internship?.duration ?? "",
    workMode: internship?.workMode ?? "Remote",
    status: internship?.status ?? "Ongoing",
    logo: internship?.logo ?? "",
    responsibilities:
      internship?.responsibilities.join("\n") ?? "",
    skills: internship?.skills.join(", ") ?? "",
    certificate: internship?.certificate ?? "",
    credentialUrl: internship?.credentialUrl ?? "",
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

  function handleUpload(
    event: ChangeEvent<HTMLInputElement>,
    field: "logo" | "certificate",
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (
      ![
        "image/png",
        "image/jpeg",
        "image/webp",
      ].includes(file.type)
    ) {
      setError("Please upload a PNG, JPG or WebP image.");
      return;
    }

    if (file.size > 1024 * 1024) {
      setError("Image size must not exceed 1 MB.");
      return;
    }

    readerRef.current?.abort();

    const reader = new FileReader();

    readerRef.current = reader;

    setUploading(true);
    setError("");

    reader.onload = () => {
      updateField(field, String(reader.result));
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
      !form.organization.trim() ||
      !form.role.trim() ||
      !form.duration.trim()
    ) {
      setError(
        "Organization, role and duration are required.",
      );

      return;
    }

    if (!isValidUrl(form.credentialUrl)) {
      setError("Please enter a valid credential URL.");
      return;
    }

    if (
      !isValidImage(form.logo) ||
      !isValidImage(form.certificate)
    ) {
      setError("Please provide valid image URLs.");
      return;
    }

    const nextInternship: Internship = {
      id: internship?.id ?? crypto.randomUUID(),

      organization: form.organization.trim(),

      role: form.role.trim(),

      duration: form.duration.trim(),

      workMode: form.workMode as WorkMode,

      status: form.status as InternshipStatus,

      logo: form.logo.trim(),

      responsibilities: form.responsibilities
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),

      skills: [
        ...new Set(
          form.skills
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
        ),
      ],

      certificate: form.certificate.trim(),

      credentialUrl: form.credentialUrl.trim(),
    };

    try {
      onSave(nextInternship);
    } catch {
      setError(
        "Unable to save. Browser storage may be full. Try smaller images.",
      );
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="internship-modal-title"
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
        max-h-[92dvh] w-[94%] max-w-[750px]
        overflow-y-auto rounded-[30px]
        border border-primary/20
        bg-surface p-0 text-foreground
        shadow-[0_0_80px_#00000080]
        backdrop:bg-black/80
        backdrop:backdrop-blur-xl
      "
    >
      <motion.div
        initial={
          reduce
            ? false
            : { opacity: 0, scale: 0.96, y: 15 }
        }
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.3 }}
        className="p-6 sm:p-8"
      >
        {/* Header */}

        <div className="mb-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="
                flex size-12 items-center justify-center
                rounded-2xl border border-primary/20
                bg-primary/10 text-primary
              "
            >
              <BriefcaseBusiness size={24} />
            </div>

            <div>
              <h2
                id="internship-modal-title"
                className="font-display text-2xl font-bold"
              >
                {internship
                  ? "Edit Internship"
                  : "Add New Internship"}
              </h2>

              <p className="mt-1 text-xs text-muted">
                Manage your professional experience.
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close form"
            onClick={onClose}
            className="
              flex size-10 items-center justify-center
              rounded-xl border border-white/10
              text-muted hover:text-primary
            "
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Organization logo */}

          <div className="mb-6 flex items-center gap-5">
            <div
              className="
                flex size-24 shrink-0 items-center
                justify-center overflow-hidden rounded-2xl
                border border-primary/20 bg-background
              "
            >
              {form.logo ? (
                <img
                  src={form.logo}
                  alt="Organization logo preview"
                  className="size-full object-contain p-2"
                />
              ) : (
                <ImageIcon
                  size={30}
                  className="text-primary/50"
                />
              )}
            </div>

            <div>
              <label
                className="
                  inline-flex cursor-pointer items-center
                  gap-2 rounded-xl border border-primary/20
                  bg-primary/5 px-4 py-3 text-xs
                  font-medium text-primary
                  hover:bg-primary/10
                "
              >
                <Upload size={16} />

                Upload Logo

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={uploading}
                  onChange={(event) =>
                    handleUpload(event, "logo")
                  }
                  className="sr-only"
                />
              </label>

              {form.logo && (
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => updateField("logo", "")}
                  className="ml-3 text-xs text-red-400"
                >
                  Remove
                </button>
              )}

              <p className="mt-3 text-[10px] text-muted">
                PNG, JPG or WebP — maximum 1 MB
              </p>
            </div>
          </div>

          <div className="mb-5">
            <label htmlFor="logo-url" className={labelClass}>
              Logo URL
            </label>

            <input
              id="logo-url"
              className={inputClass}
              value={
                form.logo.startsWith("data:")
                  ? ""
                  : form.logo
              }
              onChange={(event) =>
                updateField("logo", event.target.value)
              }
              placeholder="/internships/company.png"
            />
          </div>

          {/* Internship details */}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="organization"
                className={labelClass}
              >
                Organization *
              </label>

              <input
                id="organization"
                required
                className={inputClass}
                value={form.organization}
                onChange={(event) =>
                  updateField(
                    "organization",
                    event.target.value,
                  )
                }
                placeholder="Organization name"
              />
            </div>

            <div>
              <label htmlFor="role" className={labelClass}>
                Internship Role *
              </label>

              <input
                id="role"
                required
                className={inputClass}
                value={form.role}
                onChange={(event) =>
                  updateField("role", event.target.value)
                }
                placeholder="Web Developer Intern"
              />
            </div>

            <div>
              <label
                htmlFor="duration"
                className={labelClass}
              >
                Duration *
              </label>

              <input
                id="duration"
                required
                className={inputClass}
                value={form.duration}
                onChange={(event) =>
                  updateField(
                    "duration",
                    event.target.value,
                  )
                }
                placeholder="October 2026 (3 Weeks)"
              />
            </div>

            <div>
              <label
                htmlFor="work-mode"
                className={labelClass}
              >
                Work Mode
              </label>

              <select
                id="work-mode"
                className={inputClass}
                value={form.workMode}
                onChange={(event) =>
                  updateField(
                    "workMode",
                    event.target.value as WorkMode,
                  )
                }
              >
                <option>Remote</option>
                <option>On-site</option>
                <option>Hybrid</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="status" className={labelClass}>
                Status
              </label>

              <select
                id="status"
                className={inputClass}
                value={form.status}
                onChange={(event) =>
                  updateField(
                    "status",
                    event.target.value as InternshipStatus,
                  )
                }
              >
                <option>Ongoing</option>
                <option>Completed</option>
              </select>
            </div>
          </div>

          {/* Responsibilities */}

          <div className="mt-5">
            <label
              htmlFor="responsibilities"
              className={labelClass}
            >
              Responsibilities — One per line
            </label>

            <textarea
              id="responsibilities"
              rows={5}
              className={inputClass}
              value={form.responsibilities}
              onChange={(event) =>
                updateField(
                  "responsibilities",
                  event.target.value,
                )
              }
              placeholder={
                "Developed responsive interfaces\nIntegrated APIs\nAssisted with debugging"
              }
            />
          </div>

          {/* Skills */}

          <div className="mt-5">
            <label htmlFor="skills" className={labelClass}>
              Technical Skills — Comma separated
            </label>

            <textarea
              id="skills"
              rows={3}
              className={inputClass}
              value={form.skills}
              onChange={(event) =>
                updateField("skills", event.target.value)
              }
              placeholder="React.js, JavaScript, HTML5, CSS3"
            />
          </div>

          {/* Certificate */}

          <div className="mt-8 border-t border-white/10 pt-6">
            <h3 className="mb-5 flex items-center gap-2 font-display text-lg font-bold">
              <Award size={20} className="text-primary" />

              Internship Certificate
            </h3>

            <div
              className="
                flex aspect-video items-center justify-center
                overflow-hidden rounded-2xl
                border border-dashed border-primary/20
                bg-background
              "
            >
              {form.certificate ? (
                <img
                  src={form.certificate}
                  alt="Internship certificate preview"
                  className="size-full object-contain"
                />
              ) : (
                <div className="text-center">
                  <Award
                    size={40}
                    className="mx-auto text-primary/40"
                  />

                  <p className="mt-3 text-xs text-muted">
                    Certificate Preview
                  </p>
                </div>
              )}
            </div>

            <div className="my-4 flex flex-wrap gap-3">
              <label
                className="
                  inline-flex cursor-pointer items-center
                  gap-2 rounded-xl border border-primary/20
                  bg-primary/5 px-4 py-3 text-xs
                  text-primary hover:bg-primary/10
                "
              >
                <Upload size={16} />

                Upload Certificate

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={uploading}
                  onChange={(event) =>
                    handleUpload(event, "certificate")
                  }
                  className="sr-only"
                />
              </label>

              {form.certificate && (
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() =>
                    updateField("certificate", "")
                  }
                  className="
                    rounded-xl border border-red-500/20
                    px-4 py-3 text-xs text-red-400
                  "
                >
                  Remove
                </button>
              )}
            </div>

            <label
              htmlFor="certificate-url"
              className={labelClass}
            >
              Certificate Image URL
            </label>

            <input
              id="certificate-url"
              className={inputClass}
              value={
                form.certificate.startsWith("data:")
                  ? ""
                  : form.certificate
              }
              onChange={(event) =>
                updateField(
                  "certificate",
                  event.target.value,
                )
              }
              placeholder="/internships/certificate.webp"
            />

            <div className="mt-5">
              <label
                htmlFor="credential-url"
                className={labelClass}
              >
                Credential Verification URL
              </label>

              <input
                id="credential-url"
                type="url"
                className={inputClass}
                value={form.credentialUrl}
                onChange={(event) =>
                  updateField(
                    "credentialUrl",
                    event.target.value,
                  )
                }
                placeholder="https://..."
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
                hover:opacity-85 disabled:opacity-50
              "
            >
              {internship ? (
                <Save size={17} />
              ) : (
                <Plus size={17} />
              )}

              {uploading
                ? "Uploading..."
                : internship
                  ? "Save Changes"
                  : "Add Internship"}
            </button>
          </div>
        </form>
      </motion.div>
    </dialog>
  );
}