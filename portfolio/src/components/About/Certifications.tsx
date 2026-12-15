import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ChangeEvent,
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
  Award,
  BadgeCheck,
  ArrowUpRight,
  Plus,
  X,
  Upload,
  Pencil,
  Trash2,
  BrainCircuit,
  Cloud,
  Database,
  Code2,
  ImageIcon,
  ShieldCheck,
  Settings2,
  Eye,
  Maximize2,
  ExternalLink,
  CalendarDays,
  type LucideIcon,
} from "lucide-react";

// ============================================================
// TYPES
// ============================================================

interface Certification {
  id: string;
  title: string;
  issuer: string;
  category: string;
  description: string;
  credentialUrl: string;
  image: string;
  date: string;
}

type CertificationForm = Omit<Certification, "id">;

// ============================================================
// CONSTANTS
// ============================================================

const STORAGE_KEY = "shashank-certifications-v2";

const EASE = [0.22, 1, 0.36, 1] as const;

const SPRING = {
  stiffness: 120,
  damping: 22,
};

const categories = [
  "Artificial Intelligence",
  "Data Analytics",
  "Cloud Computing",
  "Full Stack Development",
  "Frontend Development",
  "Backend Development",
  "Programming",
  "Other",
];

const emptyForm: CertificationForm = {
  title: "",
  issuer: "",
  category: "Other",
  description: "",
  credentialUrl: "",
  image: "",
  date: "",
};

// ============================================================
// INITIAL CERTIFICATIONS
// ============================================================

const initialCertifications: Certification[] = [
  {
    id: "ibm-ai",
    title: "AI Fundamentals",
    issuer: "IBM",
    category: "Artificial Intelligence",
    description: "Foundational training in AI and Generative AI concepts.",
    credentialUrl:
      "https://www.credly.com/badges/7f936c90-13e6-4162-9d58-57aba5bbe565/linked_in_profile",
    image: "/certifications/ibm-ai.png",
    date: "2026-07-12",
  },
  {
    id: "google-analytics",
    title: "Google Cloud Data Analytics",
    issuer: "Google Cloud",
    category: "Data Analytics",
    description: "Foundational knowledge of BigQuery and data analysis.",
    credentialUrl:
      "https://www.credly.com/badges/7564be60-ef88-4682-8cc9-609b811d1098/linked_in_profile",
    image: "/certifications/google-analytics.png",
    date: "2026-06-05",
  },
  {
    id: "aws-academy",
    title: "AWS Academy - Cloud Foundations",
    issuer: "Amazon Web Services",
    category: "Cloud Computing",
    description: "Cloud computing fundamentals and core AWS services.",
    credentialUrl:
      "https://www.credly.com/badges/decacc85-e394-442c-9a4e-3f590e124dd2/public_url",
    image: "/certifications/aws-academy.png",
    date: "2026-03-06",
  },
  {
    id: "java-fullstack",
    title: "Java Full Stack",
    issuer: "EduSkills Academy",
    category: "Full Stack Development",
    description: "Training in Java-based full-stack development.",
    credentialUrl: "https://lmsapi.eduskills.academy/verify/2026-5C325DAF75",
    image: "/certifications/java-fullstack.png",
    date: "2026-03-03",
  },
  {
    id: "aws-cloud-security",
    title: "AWS Academy - Cloud Security Foundations",
    issuer: "Amazon Web Services",
    category: "Cloud Computing",
    description:
      "Understanding cloud infrastructure and AWS security services.",
    credentialUrl:
      "https://www.credly.com/badges/975e1c9b-eba9-48e1-8671-48595fae8648/public_url",
    image: "/certifications/aws-academy-cloud.png",
    date: "2026-10-02",
  },
  {
    id: "workshop",
    title: "AI Tools Workshop",
    issuer: "be10x",
    category: "Artificial Intelligence",
    description:
      "Practical AI tools, ChatGPT, productivity and automation skills.",
    credentialUrl:
      "https://certx.in/certificate/0270772f-3809-4400-b29b-1e1c61cd09971215834",
    image: "/certifications/ai-tools.png",
    date: "2026-04-12",
  },
];

// ============================================================
// UTILITIES
// ============================================================

function isValidUrl(value: string) {
  if (!value.trim()) return true;

  try {
    const url = new URL(value);

    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function isCertification(value: unknown): value is Certification {
  if (!value || typeof value !== "object") {
    return false;
  }

  const item = value as Record<string, unknown>;

  return [
    "id",
    "title",
    "issuer",
    "category",
    "description",
    "credentialUrl",
    "image",
    "date",
  ].every((key) => typeof item[key] === "string");
}

function loadCertifications(): Certification[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return initialCertifications;

    const parsed: unknown = JSON.parse(stored);

    if (
      Array.isArray(parsed) &&
      parsed.every(isCertification) &&
      new Set(parsed.map((item) => item.id)).size === parsed.length
    ) {
      return parsed;
    }

    return initialCertifications;
  } catch {
    return initialCertifications;
  }
}

function getCategoryIcon(category: string): LucideIcon {
  switch (category) {
    case "Artificial Intelligence":
      return BrainCircuit;

    case "Data Analytics":
      return Database;

    case "Cloud Computing":
      return Cloud;

    case "Full Stack Development":
    case "Frontend Development":
    case "Backend Development":
    case "Programming":
      return Code2;

    default:
      return Award;
  }
}

function formatDate(date: string) {
  if (!date) return "";

  const parsed = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(date)
      ? `${date}T00:00:00`
      : /^\d{4}-\d{2}$/.test(date)
        ? `${date}-01T00:00:00`
        : date,
  );

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function hasValidCredential(certification: Certification) {
  return (
    Boolean(certification.credentialUrl.trim()) &&
    isValidUrl(certification.credentialUrl)
  );
}

// ============================================================
// REUSABLE MODAL
// ============================================================

interface ModalProps {
  children: React.ReactNode;
  onClose: () => void;
  titleId: string;
  wide?: boolean;
}

function Modal({ children, onClose, titleId, wide = false }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    const previousOverflow = document.body.style.overflow;

    if (!dialog.open) {
      dialog.showModal();
    }

    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className={`
        fixed inset-0 m-auto
        max-h-[92dvh] w-[calc(100%-2rem)]
        overflow-y-auto rounded-[28px]
        border border-primary/20
        bg-background p-0 text-foreground
        shadow-[0_30px_100px_#00000090]
        backdrop:bg-black/85
        backdrop:backdrop-blur-xl
        ${wide ? "max-w-[1150px]" : "max-w-[600px]"}
      `}
    >
      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.95, y: 20 }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
        }}
        transition={{
          duration: reduce ? 0 : 0.4,
          ease: EASE,
        }}
      >
        {children}
      </motion.div>
    </dialog>
  );
}

// ============================================================
// CERTIFICATION IMAGE
// ============================================================

function CertificationImage({
  certification,
}: {
  certification: Certification;
}) {
  const [failed, setFailed] = useState(false);

  const Icon = getCategoryIcon(certification.category);

  return (
    <div
      className="
        relative flex aspect-[16/10]
        items-center justify-center
        overflow-hidden rounded-2xl
        border border-white/[0.08]
        bg-background/80
      "
    >
      {/* Technical grid */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0
          bg-[linear-gradient(#ffffff05_1px,transparent_1px),linear-gradient(90deg,#ffffff05_1px,transparent_1px)]
          bg-size-[25px_25px]
          mask-[radial-gradient(ellipse_at_center,black,transparent_85%)]
        "
      />

      {/* Ambient glow */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute size-32
          rounded-full bg-primary/10 blur-[65px]
        "
      />

      {certification.image && !failed ? (
        <img
          src={certification.image}
          alt={`${certification.title} certificate`}
          loading="lazy"
          onError={() => setFailed(true)}
          className="
            relative size-full object-contain p-4
            transition-transform duration-500
            group-hover:scale-105
            motion-reduce:transition-none
          "
        />
      ) : (
        <div
          className="
            relative flex flex-col
            items-center justify-center gap-4
          "
        >
          <div
            className="
              flex size-20 items-center
              justify-center rounded-3xl
              border border-primary/20
              bg-primary/5 text-primary
              shadow-[0_0_40px_#C2F52715]
            "
          >
            <Icon size={38} strokeWidth={1.3} />
          </div>

          <span
            className="
              font-display text-lg font-bold
              tracking-tight text-foreground
            "
          >
            {certification.issuer}
          </span>
        </div>
      )}

      {/* Corner markers */}

      <span className="pointer-events-none absolute left-3 top-3 size-3 border-l border-t border-primary/40" />

      <span className="pointer-events-none absolute right-3 top-3 size-3 border-r border-t border-primary/40" />

      <span className="pointer-events-none absolute bottom-3 left-3 size-3 border-b border-l border-primary/40" />

      <span className="pointer-events-none absolute bottom-3 right-3 size-3 border-b border-r border-primary/40" />
    </div>
  );
}

// ============================================================
// CERTIFICATE PREVIEW MODAL
// ============================================================

interface CertificatePreviewProps {
  certification: Certification;
  onClose: () => void;
}

function CertificatePreview({
  certification,
  onClose,
}: CertificatePreviewProps) {
  const reduce = useReducedMotion();

  const [imageError, setImageError] = useState(false);

  const Icon = getCategoryIcon(certification.category);

  const hasCredential = hasValidCredential(certification);

  return (
    <Modal onClose={onClose} titleId="certificate-preview-title" wide>
      <div className="relative isolate overflow-hidden">
        {/* Ambient glow */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -right-32 -top-32 -z-10
            size-[400px] rounded-full
            bg-primary/10 blur-[150px]
          "
        />

        {/* Header */}

        <div
          className="
            flex items-center justify-between
            gap-4 border-b border-white/10
            bg-surface/60 px-5 py-5 sm:px-8
          "
        >
          <div className="flex items-center gap-3">
            <div
              className="
                flex size-11 shrink-0
                items-center justify-center
                rounded-xl border border-primary/20
                bg-primary/10 text-primary
              "
            >
              <Award size={22} />
            </div>

            <div>
              <h2
                id="certificate-preview-title"
                className="
                  font-display text-lg
                  font-bold text-foreground
                "
              >
                Certificate Preview
              </h2>

              <p
                className="
                  mt-1 font-mono text-[9px]
                  uppercase tracking-widest text-muted
                "
              >
                Professional Credential
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            whileHover={reduce ? undefined : { rotate: 90 }}
            onClick={onClose}
            aria-label="Close certificate preview"
            className="
              flex size-10 shrink-0
              items-center justify-center
              rounded-xl border border-white/10
              bg-white/5 text-muted
              transition-colors
              hover:border-primary/30
              hover:text-primary
            "
          >
            <X size={21} />
          </motion.button>
        </div>

        {/* Preview content */}

        <div
          className="
            grid grid-cols-1 gap-6 p-5
            sm:p-8
            lg:grid-cols-[1.5fr_1fr]
            lg:items-center
          "
        >
          {/* Original certificate */}

          <motion.div
            initial={reduce ? false : { opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: reduce ? 0 : 0.5,
              delay: reduce ? 0 : 0.1,
            }}
            className="
              relative flex min-h-[250px]
              items-center justify-center
              overflow-hidden rounded-[24px]
              border border-white/10
              bg-surface/50 p-4
              sm:min-h-[350px] sm:p-6
            "
          >
            <div
              aria-hidden="true"
              className="
                pointer-events-none absolute inset-0
                bg-[linear-gradient(#ffffff05_1px,transparent_1px),linear-gradient(90deg,#ffffff05_1px,transparent_1px)]
                bg-size-[30px_30px]
              "
            />

            <div
              aria-hidden="true"
              className="
                absolute size-48 rounded-full
                bg-primary/10 blur-[100px]
              "
            />

            {certification.image && !imageError ? (
              <motion.img
                initial={reduce ? false : { scale: 0.95 }}
                animate={{ scale: 1 }}
                transition={{
                  duration: reduce ? 0 : 0.6,
                  ease: EASE,
                }}
                src={certification.image}
                alt={`${certification.title} certificate`}
                onError={() => setImageError(true)}
                className="
                  relative z-10 max-h-[65dvh]
                  w-full rounded-lg object-contain
                  drop-shadow-[0_15px_30px_#00000050]
                "
              />
            ) : (
              <div
                className="
                  relative flex flex-col
                  items-center gap-5 py-12
                  text-center
                "
              >
                <div
                  className="
                    flex size-28 items-center
                    justify-center rounded-[30px]
                    border border-primary/20
                    bg-primary/5 text-primary
                  "
                >
                  <Icon size={55} strokeWidth={1.3} />
                </div>

                <h3
                  className="
                    font-display text-xl
                    font-bold text-foreground
                  "
                >
                  {certification.issuer}
                </h3>

                <p className="text-xs text-muted">
                  Certificate image unavailable
                </p>
              </div>
            )}

            <span className="absolute left-3 top-3 size-4 border-l border-t border-primary/50" />

            <span className="absolute right-3 top-3 size-4 border-r border-t border-primary/50" />

            <span className="absolute bottom-3 left-3 size-4 border-b border-l border-primary/50" />

            <span className="absolute bottom-3 right-3 size-4 border-b border-r border-primary/50" />
          </motion.div>

          {/* Certificate details */}

          <motion.div
            initial={reduce ? false : { opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: reduce ? 0 : 0.5,
              delay: reduce ? 0 : 0.2,
            }}
            className="min-w-0 lg:py-5"
          >
            <span
              className="
                inline-flex items-center gap-2
                rounded-full border border-primary/20
                bg-primary/5 px-3 py-2
                text-[10px] font-medium text-primary
              "
            >
              <Icon size={14} />

              {certification.category}
            </span>

            <h3
              className="
                mt-5 font-display text-3xl
                font-bold leading-tight
                tracking-tight text-foreground
                sm:text-4xl
              "
            >
              {certification.title}
            </h3>

            <div className="mt-4 flex items-center gap-2 text-primary">
              <Award size={18} />

              <span className="text-sm font-semibold">
                {certification.issuer}
              </span>
            </div>

            <p
              className="
                mt-5 text-sm leading-[1.9]
                text-muted
              "
            >
              {certification.description}
            </p>

            {/* Issue date */}

            {certification.date && (
              <div
                className="
                  mt-6 flex items-center gap-4
                  rounded-2xl border border-white/[0.08]
                  bg-surface/60 p-4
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
                  <CalendarDays size={21} />
                </div>

                <div>
                  <p
                    className="
                      font-mono text-[9px]
                      uppercase tracking-widest text-muted
                    "
                  >
                    Issue Date
                  </p>

                  <p className="mt-1 text-sm font-semibold">
                    {formatDate(certification.date)}
                  </p>
                </div>
              </div>
            )}

            {/* Preview actions */}

            <div
              className="
                mt-7 flex flex-col gap-3
                border-t border-white/10 pt-6
              "
            >
              {hasCredential && (
                <motion.a
                  href={certification.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={reduce ? undefined : { scale: 1.02 }}
                  whileTap={reduce ? undefined : { scale: 0.98 }}
                  className="
                    group flex w-full items-center
                    justify-between rounded-xl
                    bg-primary px-5 py-4
                    text-sm font-bold text-background
                    shadow-[0_0_30px_#C2F52720]
                    transition-shadow
                    hover:shadow-[0_0_40px_#C2F52740]
                  "
                >
                  <span className="flex items-center gap-3">
                    <ShieldCheck size={20} />
                    View Credential
                  </span>

                  <ExternalLink size={17} />
                </motion.a>
              )}

              {certification.image && !imageError && (
                <a
                  href={certification.image}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={
                    certification.image.startsWith("data:")
                      ? `${certification.id}-certificate`
                      : undefined
                  }
                  className="
                    flex w-full items-center
                    justify-between rounded-xl
                    border border-white/10
                    bg-surface/50 px-5 py-4
                    text-sm font-medium text-foreground
                    transition-colors
                    hover:border-primary/30
                    hover:text-primary
                  "
                >
                  <span className="flex items-center gap-3">
                    <Maximize2 size={18} />

                    {certification.image.startsWith("data:")
                      ? "Download Certificate"
                      : "View Full Image"}
                  </span>

                  <ArrowUpRight size={17} />
                </a>
              )}

              <button
                type="button"
                onClick={onClose}
                className="
                  rounded-xl px-5 py-3
                  text-sm text-muted
                  transition-colors
                  hover:text-foreground
                "
              >
                Close Preview
              </button>
            </div>
          </motion.div>
        </div>

        {/* Modal footer */}

        <div
          className="
            flex items-center justify-between
            gap-3 border-t border-white/[0.08]
            bg-surface/40 px-5 py-4 sm:px-8
          "
        >
          <div className="flex items-center gap-2">
            <Award size={15} className="text-primary" />

            <span
              className="
                font-mono text-[9px]
                uppercase tracking-widest text-muted
              "
            >
              Professional Achievement
            </span>
          </div>

          <span
            className="
              hidden font-mono text-[9px]
              uppercase tracking-widest
              text-primary sm:block
            "
          >
            Continuous Learning
          </span>
        </div>
      </div>
    </Modal>
  );
}

// ============================================================
// INTERACTIVE CERTIFICATION CARD
// ============================================================

interface CertificationCardProps {
  certification: Certification;
  index: number;
  manageMode: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onPreview: () => void;
}

function CertificationCard({
  certification,
  index,
  manageMode,
  onEdit,
  onDelete,
  onPreview,
}: CertificationCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const reduce = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const smoothX = useSpring(mouseX, SPRING);
  const smoothY = useSpring(mouseY, SPRING);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [8, -8]);

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);

  const spotlight = useTransform(
    [glowX, glowY],
    ([x, y]) =>
      `radial-gradient(
        350px circle at ${x}% ${y}%,
        rgba(194,245,39,0.12),
        transparent 75%
      )`,
  );

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (!ref.current || reduce || event.pointerType !== "mouse") {
      return;
    }

    const rect = ref.current.getBoundingClientRect();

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

  const hasCredential = hasValidCredential(certification);

  return (
    <motion.div
      ref={ref}
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: reduce ? 0 : 0.65,
        delay: reduce ? 0 : Math.min(index * 0.08, 0.3),
        ease: EASE,
      }}
      onPointerMove={handleMove}
      onPointerLeave={resetPointer}
      className="min-w-0 [perspective:1200px]"
    >
      <motion.article
        style={{
          rotateX: reduce ? 0 : rotateX,
          rotateY: reduce ? 0 : rotateY,
        }}
        className="
          group relative isolate flex h-full
          flex-col overflow-hidden
          rounded-[28px] border border-white/[0.08]
          bg-surface/80 p-4 backdrop-blur-2xl
          transition-colors duration-500
          hover:border-primary/30 sm:p-5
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

        {/* Illuminated edge */}

        <span
          aria-hidden="true"
          className="
            absolute inset-x-[15%] top-0 h-px
            bg-linear-to-r from-transparent
            via-primary/40 to-transparent
          "
        />

        {/* Clickable certificate image */}

        <button
          type="button"
          onClick={onPreview}
          aria-label={`Preview ${certification.title}`}
          className="
            group/image relative block w-full
            cursor-pointer rounded-2xl
            focus-visible:outline-2
            focus-visible:outline-primary
          "
        >
          <CertificationImage
            key={certification.image}
            certification={certification}
          />

          {/* Image hover overlay */}

          <div
            className="
              pointer-events-none absolute inset-0
              flex items-center justify-center
              rounded-2xl bg-black/45
              opacity-0 backdrop-blur-[2px]
              transition-opacity duration-300
              group-hover/image:opacity-100
              group-focus-visible/image:opacity-100
            "
          >
            <div
              className="
                flex items-center gap-2
                rounded-full border border-primary/30
                bg-background/90 px-5 py-3
                text-xs font-semibold text-primary
              "
            >
              <Eye size={17} />
              Preview Certificate
            </div>
          </div>

          {/* Expand icon */}

          <span
            className="
              absolute bottom-3 right-3
              flex size-8 items-center justify-center
              rounded-lg border border-white/10
              bg-background/80 text-primary
              backdrop-blur-xl
            "
          >
            <Maximize2 size={15} />
          </span>
        </button>

        {/* Certification information */}

        <div className="flex flex-1 flex-col p-2 pt-5">
          <div className="flex items-center justify-between gap-2">
            <span
              className="
                rounded-full border border-primary/15
                bg-primary/5 px-3 py-1.5
                text-[10px] font-medium text-primary
              "
            >
              {certification.category}
            </span>

            <Award size={18} className="shrink-0 text-primary" />
          </div>

          <h3
            className="
              mt-4 font-display text-xl
              font-bold leading-tight
              tracking-tight text-foreground
            "
          >
            {certification.title}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-sm text-primary">{certification.issuer}</span>

            {certification.date && (
              <>
                <span className="size-1 rounded-full bg-muted" />

                <span className="text-xs text-muted">
                  {formatDate(certification.date)}
                </span>
              </>
            )}
          </div>

          <p
            className="
              mt-4 flex-1 text-sm
              leading-relaxed text-muted
            "
          >
            {certification.description}
          </p>

          {/* Preview and credential buttons */}

          <div
            className="
              mt-6 flex flex-col gap-3
              border-t border-white/[0.08] pt-5
            "
          >
            <motion.button
              type="button"
              onClick={onPreview}
              whileHover={reduce ? undefined : { scale: 1.02 }}
              whileTap={reduce ? undefined : { scale: 0.98 }}
              className="
                group/preview flex w-full
                items-center justify-between
                rounded-xl border border-primary/20
                bg-primary/10 px-4 py-3
                text-xs font-semibold text-primary
                transition-colors duration-300
                hover:bg-primary hover:text-background
                focus-visible:outline-2
                focus-visible:outline-primary
              "
            >
              <span className="flex items-center gap-2">
                <Eye size={17} />
                Preview Certificate
              </span>

              <Maximize2
                size={15}
                className="
                  transition-transform
                  group-hover/preview:scale-110
                "
              />
            </motion.button>

            {hasCredential ? (
              <a
                href={certification.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  group/link flex w-full
                  items-center justify-between
                  rounded-xl border border-white/10
                  bg-white/[0.025] px-4 py-3
                  text-xs font-medium text-muted
                  transition-colors duration-300
                  hover:border-primary/25
                  hover:text-primary
                "
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck size={16} />
                  View Credential
                </span>

                <ArrowUpRight
                  size={16}
                  className="
                    transition-transform
                    group-hover/link:-translate-y-0.5
                    group-hover/link:translate-x-0.5
                  "
                />
              </a>
            ) : (
              <div
                className="
                  flex items-center gap-2
                  rounded-xl border border-white/[0.08]
                  px-4 py-3 text-xs text-muted
                "
              >
                <Award size={16} />
                Credential link not added
              </div>
            )}
          </div>

          {/* Management controls */}

          {manageMode && (
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={onEdit}
                className="
                  flex flex-1 items-center
                  justify-center gap-2 rounded-xl
                  border border-white/10 px-3 py-2.5
                  text-xs text-muted transition-colors
                  hover:border-primary/30
                  hover:text-primary
                "
              >
                <Pencil size={14} />
                Edit
              </button>

              <button
                type="button"
                onClick={onDelete}
                className="
                  flex items-center justify-center
                  gap-2 rounded-xl border
                  border-red-500/20 px-3 py-2.5
                  text-xs text-red-400
                  transition-colors hover:bg-red-500/10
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
// ADD CERTIFICATION CARD
// ============================================================

function AddCertificationCard({ onAdd }: { onAdd: () => void }) {
  const reduce = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onAdd}
      whileHover={reduce ? undefined : { y: -5 }}
      whileTap={reduce ? undefined : { scale: 0.98 }}
      className="
        group flex min-h-[350px]
        cursor-pointer flex-col
        items-center justify-center
        rounded-[28px] border
        border-dashed border-primary/20
        bg-surface/25 p-8 text-center
        transition-colors duration-300
        hover:border-primary/50
        hover:bg-primary/[0.025]
      "
    >
      <div
        className="
          relative flex size-20 items-center
          justify-center rounded-3xl
          border border-primary/15
          bg-primary/5 text-primary
          transition-shadow
          group-hover:shadow-[0_0_40px_#C2F52720]
        "
      >
        <Award size={36} strokeWidth={1.3} />

        <span
          className="
            absolute -bottom-2 -right-2
            flex size-8 items-center justify-center
            rounded-full border border-primary/20
            bg-background text-primary
          "
        >
          <Plus size={17} />
        </span>
      </div>

      <h3
        className="
          mt-6 font-display text-xl
          font-bold text-foreground
        "
      >
        Add Certification
      </h3>

      <p
        className="
          mt-3 max-w-[220px] text-sm
          leading-relaxed text-muted
        "
      >
        Add a new professional credential to your portfolio.
      </p>

      <span
        className="
          mt-6 inline-flex items-center gap-2
          rounded-full border border-primary/20
          bg-primary/5 px-5 py-2.5
          text-xs font-semibold text-primary
          transition-colors
          group-hover:bg-primary
          group-hover:text-background
        "
      >
        <Plus size={15} />
        New Certification
      </span>
    </motion.button>
  );
}

// ============================================================
// CERTIFICATION FORM MODAL
// ============================================================

interface CertificationModalProps {
  certification: Certification | null;
  onClose: () => void;
  onSave: (certification: Certification) => void;
}

function CertificationModal({
  certification,
  onClose,
  onSave,
}: CertificationModalProps) {
  const [form, setForm] = useState<CertificationForm>(
    certification
      ? {
          title: certification.title,
          issuer: certification.issuer,
          category: certification.category,
          description: certification.description,
          credentialUrl: certification.credentialUrl,
          image: certification.image,
          date: certification.date,
        }
      : { ...emptyForm },
  );

  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const readerRef = useRef<FileReader | null>(null);

  useEffect(() => {
    return () => {
      if (readerRef.current?.readyState === FileReader.LOADING) {
        readerRef.current.abort();
      }
    };
  }, []);

  function updateField(field: keyof CertificationForm, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  }

  // ==========================================================
  // IMAGE UPLOAD
  // ==========================================================

  function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG or WebP image.");
      return;
    }

    if (file.size > 1024 * 1024) {
      setError("Please select an image smaller than 1 MB.");
      return;
    }

    if (readerRef.current?.readyState === FileReader.LOADING) {
      readerRef.current.abort();
    }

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

  function removeImage() {
    if (readerRef.current?.readyState === FileReader.LOADING) {
      readerRef.current.abort();
    }

    setUploading(false);
    updateField("image", "");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  // ==========================================================
  // FORM SUBMISSION
  // ==========================================================

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (uploading) return;

    if (!form.title.trim() || !form.issuer.trim()) {
      setError("Certification title and issuer are required.");
      return;
    }

    if (!isValidUrl(form.credentialUrl)) {
      setError("Please enter a valid HTTP or HTTPS credential URL.");
      return;
    }

    if (
      form.image &&
      !form.image.startsWith("/") &&
      !/^data:image\/(jpeg|png|webp);base64,/.test(form.image) &&
      !isValidUrl(form.image)
    ) {
      setError("Please enter a valid certificate image URL.");
      return;
    }

    try {
      onSave({
        ...form,
        id: certification?.id ?? crypto.randomUUID(),
        title: form.title.trim(),
        issuer: form.issuer.trim(),
        description: form.description.trim(),
        credentialUrl: form.credentialUrl.trim(),
        image: form.image.trim(),
      });
    } catch {
      setError(
        "Unable to save. Browser storage may be full. Try a smaller image.",
      );
    }
  }

  const inputClass = `
    w-full rounded-xl border border-white/10
    bg-background/80 px-4 py-3
    text-sm text-foreground outline-none
    placeholder:text-muted/50
    transition-colors focus:border-primary/50
  `;

  const labelClass = `
    mb-2 block text-xs font-medium text-muted
  `;

  return (
    <Modal onClose={onClose} titleId="certification-form-title">
      <div className="p-6 sm:p-8">
        {/* Modal header */}

        <div className="flex items-start justify-between gap-4">
          <div>
            <div
              className="
                mb-4 flex size-12 items-center
                justify-center rounded-2xl
                border border-primary/20
                bg-primary/10 text-primary
              "
            >
              <Award size={24} />
            </div>

            <h2
              id="certification-form-title"
              className="
                font-display text-2xl
                font-bold tracking-tight
              "
            >
              {certification ? "Edit Certification" : "Add Certification"}
            </h2>

            <p className="mt-2 text-sm text-muted">
              Manage your professional credentials.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close certification form"
            className="
              flex size-10 shrink-0 items-center
              justify-center rounded-xl
              border border-white/10 text-muted
              hover:border-primary/30 hover:text-primary
            "
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          {/* Image upload */}

          <div>
            <label htmlFor="certificate-file" className={labelClass}>
              Certificate Image
            </label>

            <label
              htmlFor="certificate-file"
              className="
                relative flex min-h-36 cursor-pointer
                flex-col items-center justify-center
                overflow-hidden rounded-2xl
                border border-dashed border-white/15
                bg-background/60 p-5
                transition-colors hover:border-primary/40
                focus-within:border-primary/50
              "
            >
              {form.image ? (
                <img
                  src={form.image}
                  alt="Certificate preview"
                  className="max-h-44 w-full object-contain"
                />
              ) : (
                <>
                  <Upload size={27} className="text-primary" />

                  <span className="mt-3 text-sm text-foreground">
                    Upload certificate image
                  </span>

                  <span className="mt-2 text-xs text-muted">
                    JPG, PNG or WebP · Maximum 1 MB
                  </span>
                </>
              )}

              <input
                ref={fileInputRef}
                id="certificate-file"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageUpload}
                className="sr-only"
              />
            </label>

            {form.image && (
              <button
                type="button"
                onClick={removeImage}
                className="mt-2 text-xs text-red-400"
              >
                Remove image
              </button>
            )}
          </div>

          {/* Certification title */}

          <div>
            <label htmlFor="cert-title" className={labelClass}>
              Certification Title *
            </label>

            <input
              id="cert-title"
              type="text"
              required
              maxLength={120}
              value={form.title}
              onChange={(event) => updateField("title", event.target.value)}
              placeholder="e.g. AI Fundamentals"
              className={inputClass}
            />
          </div>

          {/* Issuer */}

          <div>
            <label htmlFor="cert-issuer" className={labelClass}>
              Issuing Organization *
            </label>

            <input
              id="cert-issuer"
              type="text"
              required
              maxLength={100}
              value={form.issuer}
              onChange={(event) => updateField("issuer", event.target.value)}
              placeholder="e.g. IBM"
              className={inputClass}
            />
          </div>

          {/* Category and date */}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cert-category" className={labelClass}>
                Category
              </label>

              <select
                id="cert-category"
                value={form.category}
                onChange={(event) =>
                  updateField("category", event.target.value)
                }
                className={inputClass}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="cert-date" className={labelClass}>
                Issue Date
              </label>

              <input
                id="cert-date"
                type="date"
                value={form.date}
                onChange={(event) => updateField("date", event.target.value)}
                className={`${inputClass} scheme-dark`}
              />
            </div>
          </div>

          {/* Description */}

          <div>
            <label htmlFor="cert-description" className={labelClass}>
              Description
            </label>

            <textarea
              id="cert-description"
              rows={3}
              maxLength={300}
              value={form.description}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              placeholder="Briefly describe what you learned..."
              className={`${inputClass} resize-none`}
            />
          </div>

          {/* Credential URL */}

          <div>
            <label htmlFor="cert-url" className={labelClass}>
              Credential Verification URL
            </label>

            <input
              id="cert-url"
              type="url"
              value={form.credentialUrl}
              onChange={(event) =>
                updateField("credentialUrl", event.target.value)
              }
              placeholder="https://..."
              className={inputClass}
            />
          </div>

          {/* Image URL */}

          <div>
            <label htmlFor="cert-image" className={labelClass}>
              Or Use an Image URL
            </label>

            <div className="relative">
              <ImageIcon
                size={17}
                className="
                  pointer-events-none absolute left-4
                  top-1/2 -translate-y-1/2 text-muted
                "
              />

              <input
                id="cert-image"
                type="url"
                value={
                  form.image.startsWith("data:") || form.image.startsWith("/")
                    ? ""
                    : form.image
                }
                onChange={(event) => updateField("image", event.target.value)}
                placeholder="https://..."
                className={`${inputClass} pl-11`}
              />
            </div>
          </div>

          {/* Error feedback */}

          {error && (
            <p
              role="alert"
              className="
                rounded-xl border border-red-500/20
                bg-red-500/5 p-3 text-xs text-red-400
              "
            >
              {error}
            </p>
          )}

          {/* Form actions */}

          <div
            className="
              flex gap-3 border-t
              border-white/[0.08] pt-5
            "
          >
            <button
              type="button"
              onClick={onClose}
              className="
                flex-1 rounded-xl border
                border-white/10 px-4 py-3
                text-sm text-muted
                hover:text-foreground
              "
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={uploading}
              className="
                flex flex-1 items-center
                justify-center gap-2 rounded-xl
                bg-primary px-4 py-3
                text-sm font-bold text-background
                transition-opacity hover:opacity-90
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              <BadgeCheck size={18} />

              {uploading
                ? "Uploading..."
                : certification
                  ? "Save Changes"
                  : "Add Certification"}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}

// ============================================================
// MAIN CERTIFICATIONS SECTION
// ============================================================

export default function Certifications() {
  const reduce = useReducedMotion();

  const [certifications, setCertifications] =
    useState<Certification[]>(loadCertifications);

  const [manageMode, setManageMode] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);

  const [editing, setEditing] = useState<Certification | null>(null);

  const [previewCertification, setPreviewCertification] =
    useState<Certification | null>(null);

  const [message, setMessage] = useState("");

  // ==========================================================
  // PERSIST DATA
  // ==========================================================

  function persist(next: Certification[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));

    setCertifications(next);
  }

  // ==========================================================
  // ADD CERTIFICATION
  // ==========================================================

  function openAddModal() {
    setEditing(null);
    setModalOpen(true);
    setMessage("");
  }

  // ==========================================================
  // EDIT CERTIFICATION
  // ==========================================================

  function openEditModal(certification: Certification) {
    setEditing(certification);
    setModalOpen(true);
    setMessage("");
  }

  // ==========================================================
  // SAVE CERTIFICATION
  // ==========================================================

  function saveCertification(certification: Certification) {
    const next = editing
      ? certifications.map((item) =>
          item.id === certification.id ? certification : item,
        )
      : [...certifications, certification];

    persist(next);

    setMessage(
      editing
        ? "Certification updated successfully."
        : "Certification added successfully.",
    );

    setModalOpen(false);
    setEditing(null);
  }

  // ==========================================================
  // DELETE CERTIFICATION
  // ==========================================================

  function deleteCertification(id: string) {
    const certification = certifications.find((item) => item.id === id);

    if (!certification) return;

    const confirmed = window.confirm(`Delete "${certification.title}"?`);

    if (!confirmed) return;

    try {
      persist(certifications.filter((item) => item.id !== id));

      setMessage("Certification deleted successfully.");
    } catch {
      setMessage("Unable to delete the certification.");
    }
  }

  return (
    <section
      id="certifications"
      className="
        relative isolate w-full
        scroll-mt-28 overflow-hidden
        py-24 sm:py-32
      "
    >
      {/* Ambient glow */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          right-0 top-1/3 -z-10
          size-[500px] rounded-full
          bg-primary/[0.035] blur-[150px]
        "
      />

      <div
        className="
          mx-auto max-w-[1450px]
          px-6 sm:px-10 lg:px-16 xl:px-24
        "
      >
        {/* ================================================
            SECTION HEADING
        ================================================ */}

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 30 }}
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
              <Award size={16} className="text-primary" />

              <span
                className="
                  font-mono text-[10px]
                  uppercase tracking-[0.2em]
                  text-primary
                "
              >
                Certifications / 04
              </span>
            </div>

            <h2
              className="
                font-display
                text-[clamp(2.8rem,6vw,6rem)]
                font-bold leading-[0.95]
                tracking-[-0.055em]
                text-foreground
              "
            >
              Learning beyond
              <span className="mt-2 block text-primary">the classroom.</span>
            </h2>
          </div>

          <p
            className="
              max-w-sm text-sm leading-[1.85]
              text-muted sm:text-base
            "
          >
            Professional certifications that reflect my commitment to continuous
            learning and developing practical technical knowledge.
          </p>
        </motion.div>

        {/* ================================================
            CERTIFICATION TOOLBAR
        ================================================ */}

        <div
          className="
            mb-7 flex flex-wrap items-center
            justify-between gap-4
            rounded-2xl border border-white/[0.08]
            bg-surface/60 p-4 backdrop-blur-xl
          "
        >
          <div className="flex items-center gap-3">
            <div
              className="
                flex size-11 items-center
                justify-center rounded-xl
                border border-primary/15
                bg-primary/10 text-primary
              "
            >
              <Award size={22} />
            </div>

            <div>
              <p
                className="
                  font-display text-xl
                  font-bold text-foreground
                "
              >
                {String(certifications.length).padStart(2, "0")}
              </p>

              <p
                className="
                  font-mono text-[9px]
                  uppercase tracking-widest text-muted
                "
              >
                Certifications Earned
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              aria-pressed={manageMode}
              onClick={() => setManageMode((value) => !value)}
              className={`
                inline-flex items-center gap-2
                rounded-full border px-4 py-2.5
                text-xs font-medium transition-colors
                ${
                  manageMode
                    ? "border-primary/30 bg-primary/10 text-primary"
                    : "border-white/10 text-muted hover:text-primary"
                }
              `}
            >
              <Settings2 size={15} />

              {manageMode ? "Done" : "Manage"}
            </button>

            {manageMode && (
              <motion.button
                type="button"
                whileHover={reduce ? undefined : { scale: 1.04 }}
                whileTap={reduce ? undefined : { scale: 0.96 }}
                onClick={openAddModal}
                className="
                  inline-flex items-center gap-2
                  rounded-full bg-primary
                  px-5 py-3 text-xs font-bold
                  text-background
                  shadow-[0_0_25px_#C2F52720]
                "
              >
                <Plus size={17} />
                Add Certification
              </motion.button>
            )}
          </div>
        </div>

        {/* ================================================
            OPERATION FEEDBACK
        ================================================ */}

        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              role="status"
              className="
                mb-5 flex items-center
                justify-between gap-3 rounded-xl
                border border-primary/15
                bg-primary/5 p-4 text-sm text-foreground
              "
            >
              {message}

              <button
                type="button"
                onClick={() => setMessage("")}
                aria-label="Dismiss message"
                className="text-muted hover:text-primary"
              >
                <X size={17} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ================================================
            CERTIFICATION GRID
        ================================================ */}

        <div
          className="
            grid grid-cols-1 gap-5
            sm:grid-cols-2 xl:grid-cols-3
          "
        >
          <AnimatePresence>
            {certifications.map((certification, index) => (
              <CertificationCard
                key={certification.id}
                certification={certification}
                index={index}
                manageMode={manageMode}
                onEdit={() => openEditModal(certification)}
                onDelete={() => deleteCertification(certification.id)}
                onPreview={() => setPreviewCertification(certification)}
              />
            ))}
          </AnimatePresence>

          {/* Add new certification card */}

          {manageMode && <AddCertificationCard onAdd={openAddModal} />}
        </div>

        {/* Empty state */}

        {certifications.length === 0 && !manageMode && (
          <div
            className="
              rounded-[28px] border border-white/10
              bg-surface/50 p-12 text-center
            "
          >
            <Award size={40} className="mx-auto text-primary" />

            <h3 className="mt-4 font-display text-xl font-bold">
              No Certifications Yet
            </h3>

            <p className="mt-2 text-sm text-muted">
              New professional credentials will appear here.
            </p>
          </div>
        )}

        {/* ================================================
            BOTTOM SIGNATURE
        ================================================ */}

        <div
          className="
            mt-12 flex items-center
            justify-between gap-4
            border-t border-white/[0.08] pt-6
          "
        >
          <div className="flex items-center gap-3">
            <span className="h-px w-6 bg-primary/50" />

            <span
              className="
                font-mono text-[9px]
                uppercase tracking-[0.2em]
                text-muted
              "
            >
              Committed to Continuous Learning
            </span>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <Award size={15} className="text-primary" />

            <span
              className="
                font-mono text-[9px]
                uppercase tracking-widest
                text-primary
              "
            >
              Knowledge Never Stops
            </span>
          </div>
        </div>
      </div>

      {/* ================================================
          ADD / EDIT CERTIFICATION MODAL
      ================================================ */}

      {modalOpen && (
        <CertificationModal
          key={editing?.id ?? "new-certification"}
          certification={editing}
          onClose={() => {
            setModalOpen(false);
            setEditing(null);
          }}
          onSave={saveCertification}
        />
      )}

      {/* ================================================
          CERTIFICATE PREVIEW MODAL
      ================================================ */}

      {previewCertification && (
        <CertificatePreview
          key={previewCertification.id}
          certification={previewCertification}
          onClose={() => setPreviewCertification(null)}
        />
      )}
    </section>
  );
}
