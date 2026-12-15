import {
  useEffect,
  useRef,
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

import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Globe2,
  CheckCircle2,
  Code2,
  Award,
  Eye,
  ExternalLink,
  Settings2,
  Plus,
  Pencil,
  Trash2,
  X,
  Sparkles,
  BadgeCheck,
  ImageIcon,
} from "lucide-react";

import useInternships from "../../hooks/useInternships";

import type { Internship } from "../../data/internships";

import InternshipModal from "./InternshipModal";

const EASE = [0.22, 1, 0.36, 1] as const;

const SPRING = {
  stiffness: 120,
  damping: 22,
  mass: 0.8,
};

// ============================================================
// ORGANIZATION LOGO
// ============================================================

function OrganizationLogo({
  internship,
}: {
  internship: Internship;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className="
        relative flex size-20 shrink-0
        items-center justify-center overflow-hidden
        rounded-[24px] border border-primary/20
        bg-background text-primary
        shadow-[0_0_30px_#C2F52710]
        sm:size-24
      "
    >
      {internship.logo && !failed ? (
        <img
          src={internship.logo}
          alt={`${internship.organization} logo`}
          onError={() => setFailed(true)}
          className="size-full object-contain p-3"
        />
      ) : (
        <Building2 size={38} strokeWidth={1.5} />
      )}
    </div>
  );
}

// ============================================================
// CERTIFICATE PREVIEW
// ============================================================

function CertificatePreview({
  internship,
  onClose,
}: {
  internship: Internship;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const reduce = useReducedMotion();

  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;

    const previousOverflow =
      document.body.style.overflow;

    dialog?.showModal();

    document.body.style.overflow = "hidden";

    return () => {
      dialog?.close();

      document.body.style.overflow =
        previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="certificate-preview-title"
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
        max-h-[94dvh] w-[95%] max-w-[1100px]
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
        {/* Preview header */}

        <div
          className="
            flex items-center justify-between
            gap-4 border-b border-white/10
            p-5 sm:p-7
          "
        >
          <div className="flex items-center gap-4">
            <div
              className="
                flex size-12 shrink-0 items-center
                justify-center rounded-2xl
                border border-primary/20
                bg-primary/10 text-primary
              "
            >
              <Award size={25} />
            </div>

            <div>
              <h2
                id="certificate-preview-title"
                className="font-display text-xl font-bold"
              >
                Internship Certificate
              </h2>

              <p className="mt-1 text-xs text-muted">
                {internship.organization}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close certificate preview"
            onClick={onClose}
            className="
              flex size-10 shrink-0 items-center
              justify-center rounded-xl
              border border-white/10
              text-muted hover:text-primary
            "
          >
            <X size={20} />
          </button>
        </div>

        {/* Certificate image */}

        <div className="bg-background p-4 sm:p-6">
          {internship.certificate && !failed ? (
            <img
              src={internship.certificate}
              alt={`${internship.role} certificate`}
              onError={() => setFailed(true)}
              className="
                mx-auto max-h-[70dvh] w-full
                rounded-xl object-contain
              "
            />
          ) : (
            <div
              className="
                flex min-h-72 flex-col
                items-center justify-center
                text-center
              "
            >
              <ImageIcon
                size={45}
                className="text-primary/50"
              />

              <p className="mt-4 text-sm text-muted">
                Certificate image unavailable.
              </p>
            </div>
          )}
        </div>

        {/* Preview actions */}

        <div
          className="
            flex flex-wrap items-center
            justify-between gap-4
            border-t border-white/10 p-6
          "
        >
          <div>
            <p className="text-sm font-semibold">
              {internship.role}
            </p>

            <p className="mt-1 text-xs text-muted">
              {internship.duration}
            </p>
          </div>

          {internship.credentialUrl && (
            <a
              href={internship.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="
                inline-flex items-center gap-2
                rounded-full bg-primary
                px-5 py-3 text-xs font-bold
                text-background hover:opacity-85
              "
            >
              View Credential

              <ExternalLink size={15} />
            </a>
          )}
        </div>
      </motion.div>
    </dialog>
  );
}

// ============================================================
// INTERACTIVE 3D INTERNSHIP CARD
// ============================================================

function InternshipCard({
  internship,
  index,
  manageMode,
  onPreview,
  onEdit,
  onDelete,
}: {
  internship: Internship;
  index: number;
  manageMode: boolean;
  onPreview: () => void;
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
    [4, -4],
  );

  const rotateY = useTransform(
    smoothX,
    [-0.5, 0.5],
    [-5, 5],
  );

  const spotlight = useTransform(
    [glowX, glowY],
    ([x, y]) =>
      `radial-gradient(
        450px circle at ${x}% ${y}%,
        rgba(194,245,39,0.10),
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
          : { opacity: 0, y: 30 }
      }
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{
        duration: reduce ? 0 : 0.6,
        delay: reduce ? 0 : Math.min(index * 0.1, 0.3),
        ease: EASE,
      }}
      className="relative min-w-0 pl-8 sm:pl-14"
    >
      {/* Timeline node */}

      <div
        aria-hidden="true"
        className="
          absolute left-0 top-12 z-10
          flex size-5 items-center justify-center
          rounded-full border border-primary/40
          bg-background
          shadow-[0_0_20px_#C2F52725]
          sm:left-1 sm:size-6
        "
      >
        <span className="size-2 rounded-full bg-primary" />
      </div>

      <div
        onPointerMove={handleMove}
        onPointerLeave={resetPointer}
        className="[perspective:1600px]"
      >
        <motion.article
          style={{
            rotateX: reduce ? 0 : rotateX,
            rotateY: reduce ? 0 : rotateY,
          }}
          className="
            group relative isolate overflow-hidden
            rounded-[30px] border border-white/10
            bg-surface/80 p-5 backdrop-blur-2xl
            transition-colors duration-500
            hover:border-primary/30
            sm:p-8 lg:p-10
          "
        >
          {/* Cursor spotlight */}

          <motion.div
            aria-hidden="true"
            style={{ background: spotlight }}
            className="
              pointer-events-none absolute inset-0
              -z-10 opacity-0 transition-opacity
              duration-500 group-hover:opacity-100
            "
          />

          {/* Top illuminated border */}

          <span
            aria-hidden="true"
            className="
              absolute inset-x-[15%] top-0 h-px
              bg-linear-to-r from-transparent
              via-primary/50 to-transparent
            "
          />

          {/* Organization header */}

          <div
            className="
              flex flex-col gap-5
              sm:flex-row sm:items-center
            "
          >
            <OrganizationLogo
              key={internship.logo}
              internship={internship}
            />

            <div className="min-w-0 flex-1">
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <span
                  className="
                    inline-flex items-center gap-2
                    rounded-full border border-primary/20
                    bg-primary/5 px-3 py-1.5
                    text-[10px] text-primary
                  "
                >
                  {internship.status === "Completed" ? (
                    <CheckCircle2 size={13} />
                  ) : (
                    <span className="size-1.5 rounded-full bg-primary" />
                  )}

                  {internship.status}
                </span>

                <span
                  className="
                    font-mono text-[9px]
                    tracking-widest text-muted
                  "
                >
                  EXP / {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              <h3
                className="
                  break-words font-display
                  text-2xl font-bold tracking-tight
                  text-foreground sm:text-3xl
                "
              >
                {internship.role}
              </h3>

              <p className="mt-2 text-sm font-medium text-primary">
                {internship.organization}
              </p>
            </div>
          </div>

          {/* Internship metadata */}

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <div
              className="
                flex items-center gap-3
                rounded-2xl border border-white/[0.07]
                bg-background/60 p-4
              "
            >
              <CalendarDays
                size={19}
                className="shrink-0 text-primary"
              />

              <div>
                <p className="text-[10px] text-muted">
                  Duration
                </p>

                <p className="mt-1 text-xs font-semibold">
                  {internship.duration}
                </p>
              </div>
            </div>

            <div
              className="
                flex items-center gap-3
                rounded-2xl border border-white/[0.07]
                bg-background/60 p-4
              "
            >
              <Globe2
                size={19}
                className="shrink-0 text-primary"
              />

              <div>
                <p className="text-[10px] text-muted">
                  Work Mode
                </p>

                <p className="mt-1 text-xs font-semibold">
                  {internship.workMode}
                </p>
              </div>
            </div>
          </div>

          {/* Responsibilities */}

          {internship.responsibilities.length > 0 && (
            <div className="mt-8">
              <h4
                className="
                  mb-5 flex items-center gap-3
                  font-display text-lg font-bold
                "
              >
                <BriefcaseBusiness
                  size={19}
                  className="text-primary"
                />

                Key Responsibilities
              </h4>

              <div className="space-y-3">
                {internship.responsibilities.map(
                  (responsibility, itemIndex) => (
                    <div
                      key={`${responsibility}-${itemIndex}`}
                      className="
                        flex items-start gap-3
                        rounded-xl border border-white/[0.05]
                        bg-background/40 p-4
                      "
                    >
                      <CheckCircle2
                        size={16}
                        className="mt-1 shrink-0 text-primary"
                      />

                      <p className="text-sm leading-[1.8] text-muted">
                        {responsibility}
                      </p>
                    </div>
                  ),
                )}
              </div>
            </div>
          )}

          {/* Skills */}

          {internship.skills.length > 0 && (
            <div className="mt-8">
              <h4
                className="
                  mb-5 flex items-center gap-3
                  font-display text-lg font-bold
                "
              >
                <Code2
                  size={19}
                  className="text-primary"
                />

                Skills & Technologies
              </h4>

              <div className="flex flex-wrap gap-2">
                {internship.skills.map((skill, itemIndex) => (
                  <motion.span
                    key={`${skill}-${itemIndex}`}
                    whileHover={
                      reduce
                        ? undefined
                        : { y: -3 }
                    }
                    className="
                      rounded-full border border-primary/15
                      bg-primary/5 px-4 py-2
                      text-xs text-primary
                    "
                  >
                    {skill}
                  </motion.span>
                ))}
              </div>
            </div>
          )}

          {/* Certificate and credential actions */}

          {(internship.certificate ||
            internship.credentialUrl) && (
            <div
              className="
                mt-8 flex flex-wrap items-center
                justify-between gap-5
                rounded-2xl border border-primary/15
                bg-primary/[0.035] p-5
              "
            >
              <div className="flex items-center gap-3">
                <div
                  className="
                    flex size-12 items-center
                    justify-center rounded-xl
                    border border-primary/20
                    bg-primary/10 text-primary
                  "
                >
                  <Award size={24} />
                </div>

                <div>
                  <p className="text-sm font-semibold">
                    Internship Credential
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    Certificate & verification
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {internship.certificate && (
                  <button
                    type="button"
                    onClick={onPreview}
                    className="
                      inline-flex items-center gap-2
                      rounded-full bg-primary
                      px-4 py-3 text-xs font-bold
                      text-background hover:opacity-85
                    "
                  >
                    <Eye size={16} />

                    Preview Certificate
                  </button>
                )}

                {internship.credentialUrl && (
                  <a
                    href={internship.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="
                      inline-flex items-center gap-2
                      rounded-full border border-primary/20
                      px-4 py-3 text-xs text-primary
                      hover:bg-primary/10
                    "
                  >
                    View Credential

                    <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Management actions */}

          {manageMode && (
            <div
              className="
                mt-7 flex flex-wrap gap-3
                border-t border-white/10 pt-6
              "
            >
              <button
                type="button"
                onClick={onEdit}
                className="
                  inline-flex items-center gap-2
                  rounded-xl border border-primary/20
                  bg-primary/5 px-5 py-3
                  text-xs text-primary
                  hover:bg-primary/10
                "
              >
                <Pencil size={15} />

                Edit Internship
              </button>

              <button
                type="button"
                onClick={onDelete}
                className="
                  inline-flex items-center gap-2
                  rounded-xl border border-red-500/20
                  bg-red-500/5 px-5 py-3
                  text-xs text-red-400
                  hover:bg-red-500/10
                "
              >
                <Trash2 size={15} />

                Delete
              </button>
            </div>
          )}
        </motion.article>
      </div>
    </motion.div>
  );
}

// ============================================================
// MAIN INTERNSHIP EXPERIENCE
// ============================================================

export default function InternshipExperience() {
  const reduce = useReducedMotion();

  const { internships, updateInternships } =
    useInternships();

  const [manageMode, setManageMode] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);

  const [editingInternship, setEditingInternship] =
    useState<Internship | undefined>();

  const [previewId, setPreviewId] =
    useState<string | null>(null);

  const [message, setMessage] = useState("");

  const previewInternship = internships.find(
    (item) => item.id === previewId,
  );

  function openAddModal() {
    setEditingInternship(undefined);
    setModalOpen(true);
  }

  function openEditModal(internship: Internship) {
    setEditingInternship(internship);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingInternship(undefined);
  }

  function handleSave(internship: Internship) {
    const exists = internships.some(
      (item) => item.id === internship.id,
    );

    const nextInternships = exists
      ? internships.map((item) =>
          item.id === internship.id
            ? internship
            : item,
        )
      : [internship, ...internships];

    updateInternships(nextInternships);

    setMessage(
      exists
        ? "Internship updated successfully."
        : "New internship added successfully.",
    );

    closeModal();
  }

  function handleDelete(internship: Internship) {
    const confirmed = window.confirm(
      `Delete your internship at ${internship.organization}?`,
    );

    if (!confirmed) return;

    try {
      updateInternships(
        internships.filter(
          (item) => item.id !== internship.id,
        ),
      );

      setMessage("Internship deleted successfully.");
    } catch {
      setMessage("Unable to delete the internship.");
    }
  }

  return (
    <section
      id="internship-experience"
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
          mx-auto max-w-[1300px]
          px-6 sm:px-10 lg:px-16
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
                mb-6 inline-flex items-center gap-3
                rounded-full border border-primary/20
                bg-primary/5 px-4 py-2
              "
            >
              <BriefcaseBusiness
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
                Professional Experience / 02
              </span>
            </div>

            <h2
              className="
                font-display
                text-[clamp(2.8rem,6vw,5.5rem)]
                font-bold leading-[0.95]
                tracking-[-0.055em]
              "
            >
              Experience that

              <span className="mt-2 block text-primary">
                shapes me.
              </span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-[1.85] text-muted sm:text-base">
            Applying technical knowledge through
            hands-on development, practical learning
            and professional opportunities.
          </p>
        </motion.div>

        {/* Management toolbar */}

        <div
          className="
            mb-10 flex flex-wrap items-center
            justify-between gap-4 rounded-2xl
            border border-white/10
            bg-surface/60 p-4 backdrop-blur-xl
          "
        >
          <div className="flex items-center gap-3">
            <BadgeCheck
              size={19}
              className="text-primary"
            />

            <span className="text-sm font-medium text-muted">
              {internships.length}{" "}
              {internships.length === 1
                ? "Internship"
                : "Internships"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              aria-pressed={manageMode}
              onClick={() =>
                setManageMode((previous) => !previous)
              }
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

              {manageMode ? "Done" : "Manage Internships"}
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

                Add Internship
              </button>
            )}
          </div>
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
                bg-primary/5 p-4 text-sm text-primary
              "
            >
              <span>{message}</span>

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

        {/* Experience timeline */}

        <div className="relative space-y-8">
          {internships.length > 0 && (
            <div
              aria-hidden="true"
              className="
                absolute bottom-12 left-[9px] top-12
                w-px bg-linear-to-b
                from-primary via-primary/30
                to-transparent sm:left-[15px]
              "
            />
          )}

          <AnimatePresence>
            {internships.map((internship, index) => (
              <InternshipCard
                key={internship.id}
                internship={internship}
                index={index}
                manageMode={manageMode}
                onPreview={() =>
                  setPreviewId(internship.id)
                }
                onEdit={() =>
                  openEditModal(internship)
                }
                onDelete={() =>
                  handleDelete(internship)
                }
              />
            ))}
          </AnimatePresence>

          {/* Add internship card */}

          {manageMode && (
            <motion.button
              type="button"
              onClick={openAddModal}
              whileHover={
                reduce ? undefined : { y: -4 }
              }
              className="
                group flex min-h-48 w-full
                flex-col items-center justify-center
                rounded-[28px] border
                border-dashed border-primary/25
                bg-surface/40 p-8
                transition-colors
                hover:border-primary/60
                hover:bg-primary/[0.035]
              "
            >
              <div
                className="
                  flex size-14 items-center
                  justify-center rounded-2xl
                  border border-primary/20
                  bg-primary/10 text-primary
                "
              >
                <Plus size={28} />
              </div>

              <h3 className="mt-5 font-display text-xl font-bold">
                Add New Internship
              </h3>

              <p className="mt-2 text-xs text-muted">
                Expand your professional experience.
              </p>
            </motion.button>
          )}
        </div>

        {/* Empty state */}

        {!internships.length && !manageMode && (
          <div
            className="
              rounded-[28px] border border-white/10
              bg-surface/50 p-12 text-center
            "
          >
            <BriefcaseBusiness
              size={40}
              className="mx-auto text-primary/50"
            />

            <h3 className="mt-5 font-display text-xl font-bold">
              More experiences coming soon.
            </h3>

            <p className="mt-3 text-sm text-muted">
              New professional experiences will appear here.
            </p>
          </div>
        )}

        {/* Bottom signature */}

        <div
          className="
            mt-12 flex items-center justify-between
            gap-4 border-t border-white/10 pt-6
          "
        >
          <span
            className="
              font-mono text-[9px] uppercase
              tracking-widest text-muted
            "
          >
            Knowledge Into Practice
          </span>

          <div className="hidden items-center gap-2 sm:flex">
            <Sparkles
              size={15}
              className="text-primary"
            />

            <span
              className="
                font-mono text-[9px] uppercase
                tracking-widest text-primary
              "
            >
              Always Growing
            </span>
          </div>
        </div>
      </div>

      {/* Add/Edit modal */}

      {modalOpen && (
        <InternshipModal
          internship={editingInternship}
          onClose={closeModal}
          onSave={handleSave}
        />
      )}

      {/* Certificate preview */}

      {previewInternship && (
        <CertificatePreview
          key={previewInternship.id}
          internship={previewInternship}
          onClose={() => setPreviewId(null)}
        />
      )}
    </section>
  );
}