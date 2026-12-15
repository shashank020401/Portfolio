import {
  useState,
  type PointerEvent,
  type ComponentType,
} from "react";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";

import {
  Mail,
  Phone,
  MapPin,
  ArrowUpRight,
  Copy,
  Check,
  Globe2,
  BriefcaseBusiness,
  Radio,
} from "lucide-react";

import { SiGithub } from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa";

const EASE = [0.22, 1, 0.36, 1] as const;

const SPRING = {
  stiffness: 120,
  damping: 22,
  mass: 0.8,
};

// Replace these values with your actual contact details.

const CONTACT = {
  email: "radhikashashi24@gmail.com",
  phone: "+91 8790528243",
  phoneDisplay: "+91 87905 28243",
  location: "Hyderabad, Telangana, India",
  github: "https://github.com/shashank020401",
  linkedin: "https://www.linkedin.com/in/shashank-punna-0b8858312/",
};

interface ContactCardProps {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  href?: string;
  copyValue?: string;
  external?: boolean;
  index: number;
}

function ContactCard({
  icon: Icon,
  label,
  value,
  href,
  copyValue,
  external = false,
  index,
}: ContactCardProps) {
  const reduce = useReducedMotion();

  const [copyStatus, setCopyStatus] = useState<
    "idle" | "copied" | "failed"
  >("idle");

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
    [-8, 8],
  );

  const spotlight = useTransform(
    [glowX, glowY],
    ([x, y]) =>
      `radial-gradient(
        300px circle at ${x}% ${y}%,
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

  async function handleCopy() {
    if (!copyValue) return;

    try {
      await navigator.clipboard.writeText(copyValue);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  return (
    <motion.div
      initial={
        reduce ? false : { opacity: 0, y: 20 }
      }
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        duration: reduce ? 0 : 0.6,
        delay: reduce ? 0 : index * 0.08,
        ease: EASE,
      }}
      onPointerMove={handleMove}
      onPointerLeave={resetPointer}
      className="[perspective:1200px]"
    >
      <motion.div
        style={{
          rotateX: reduce ? 0 : rotateX,
          rotateY: reduce ? 0 : rotateY,
        }}
        className="
          group relative isolate overflow-hidden
          rounded-[22px] border border-white/10
          bg-surface/80 p-5 backdrop-blur-xl
          transition-colors duration-300
          hover:border-primary/30
        "
      >
        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="
            pointer-events-none absolute inset-0
            -z-10 opacity-0 transition-opacity
            group-hover:opacity-100
          "
        />

        <div className="flex items-center gap-4">
          {/* Contact icon */}

          <motion.div
            whileHover={
              reduce
                ? undefined
                : { rotateY: 15, y: -3 }
            }
            className="
              flex size-12 shrink-0 items-center
              justify-center rounded-2xl
              border border-primary/20
              bg-primary/10 text-primary
              shadow-[0_0_20px_#C2F52710]
            "
          >
            <Icon className="size-5" />
          </motion.div>

          {/* Contact information */}

          <div className="min-w-0 flex-1">
            <p
              className="
                font-mono text-[9px] uppercase
                tracking-widest text-muted
              "
            >
              {label}
            </p>

            {href ? (
              <a
                href={href}
                target={external ? "_blank" : undefined}
                rel={
                  external
                    ? "noopener noreferrer"
                    : undefined
                }
                className="
                  mt-2 block break-all text-sm
                  font-medium text-foreground
                  transition-colors hover:text-primary
                "
              >
                {value}
              </a>
            ) : (
              <p
                className="
                  mt-2 break-words text-sm
                  font-medium text-foreground
                "
              >
                {value}
              </p>
            )}
          </div>

          {/* Copy or open action */}

          {copyValue ? (
            <button
              type="button"
              onClick={handleCopy}
              aria-label={`Copy ${label}`}
              title={`Copy ${label}`}
              className="
                flex size-9 shrink-0 items-center
                justify-center rounded-xl
                border border-white/10
                text-muted transition-colors
                hover:border-primary/30
                hover:text-primary
              "
            >
              {copyStatus === "copied" ? (
                <Check
                  size={16}
                  className="text-primary"
                />
              ) : (
                <Copy size={15} />
              )}
            </button>
          ) : href ? (
            <a
              href={href}
              target={external ? "_blank" : undefined}
              rel={
                external
                  ? "noopener noreferrer"
                  : undefined
              }
              aria-label={`Open ${label}`}
              className="
                flex size-9 shrink-0 items-center
                justify-center rounded-xl
                border border-white/10
                text-muted transition-colors
                hover:border-primary/30
                hover:text-primary
              "
            >
              <ArrowUpRight size={17} />
            </a>
          ) : null}
        </div>

        <div aria-live="polite">
          {copyStatus !== "idle" && (
            <p
              className={`
                mt-3 text-right text-[10px]
                ${
                  copyStatus === "copied"
                    ? "text-primary"
                    : "text-red-400"
                }
              `}
            >
              {copyStatus === "copied"
                ? "Copied to clipboard"
                : "Unable to copy. Please copy manually."}
            </p>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// AVAILABILITY CARD
// ============================================================

function AvailabilityCard() {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={
        reduce ? false : { opacity: 0, y: 20 }
      }
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        duration: reduce ? 0 : 0.7,
        ease: EASE,
      }}
      className="
        relative isolate overflow-hidden
        rounded-[26px] border border-primary/20
        bg-primary/[0.045] p-6
      "
    >
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          -right-12 -top-12 -z-10
          size-40 rounded-full
          bg-primary/10 blur-[60px]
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
          <BriefcaseBusiness size={23} />
        </div>

        <span
          className="
            flex items-center gap-2
            rounded-full border border-primary/20
            bg-primary/5 px-3 py-2
            font-mono text-[9px] text-primary
          "
        >
          <span className="relative flex size-2">
            <span
              className="
                absolute size-full rounded-full
                bg-primary opacity-70
                motion-safe:animate-ping
              "
            />

            <span
              className="
                relative size-2 rounded-full
                bg-primary
              "
            />
          </span>

          AVAILABLE
        </span>
      </div>

      <h3
        className="
          mt-5 font-display text-xl
          font-bold tracking-tight
        "
      >
        Open to Opportunities
        <span className="text-primary">.</span>
      </h3>

      <p className="mt-3 text-sm leading-relaxed text-muted">
        Currently open to internships, entry-level
        developer roles and meaningful collaborations.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {[
          "Internships",
          "Full Stack Development",
          "Entry-level Roles",
        ].map((item) => (
          <span
            key={item}
            className="
              rounded-full border border-primary/15
              bg-primary/5 px-3 py-2
              text-[10px] text-primary
            "
          >
            {item}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

// ============================================================
// MAIN CONTACT INFORMATION
// ============================================================

export default function ContactInfo() {
  const emailConfigured =
    CONTACT.email.includes("@");

  const phoneConfigured =
    /^\+?\d{7,15}$/.test(CONTACT.phone);

  const githubConfigured =
    !CONTACT.github.includes("YOUR_USERNAME");

  const linkedinConfigured =
    !CONTACT.linkedin.includes("YOUR_USERNAME");

  const contacts: ContactCardProps[] = [
    {
      icon: Mail,
      label: "Email Address",
      value: emailConfigured
        ? CONTACT.email
        : "Email not configured",
      href: emailConfigured
        ? `mailto:${CONTACT.email}`
        : undefined,
      copyValue: emailConfigured
        ? CONTACT.email
        : undefined,
      index: 0,
    },
    {
      icon: Phone,
      label: "Phone Number",
      value: CONTACT.phoneDisplay,
      href: phoneConfigured
        ? `tel:${CONTACT.phone}`
        : undefined,
      copyValue: phoneConfigured
        ? CONTACT.phone
        : undefined,
      index: 1,
    },
    {
      icon: MapPin,
      label: "Location",
      value: CONTACT.location,
      index: 2,
    },
    {
      icon: FaLinkedinIn,
      label: "LinkedIn",
      value: "Connect professionally",
      href: linkedinConfigured
        ? CONTACT.linkedin
        : undefined,
      external: true,
      index: 3,
    },
    {
      icon: SiGithub,
      label: "GitHub",
      value: "Explore my repositories",
      href: githubConfigured
        ? CONTACT.github
        : undefined,
      external: true,
      index: 4,
    },
  ];

  return (
    <aside className="min-w-0 space-y-5">
      {/* Section heading */}

      <div className="mb-7 flex items-center gap-3">
        <div
          className="
            flex size-11 items-center
            justify-center rounded-xl
            border border-primary/20
            bg-primary/10 text-primary
          "
        >
          <Globe2 size={21} />
        </div>

        <div>
          <p
            className="
              font-mono text-[9px] uppercase
              tracking-widest text-primary
            "
          >
            Connection / 02
          </p>

          <h3 className="mt-1 font-display text-xl font-bold">
            Contact Information
          </h3>
        </div>
      </div>

      {/* Interactive contact cards */}

      {contacts.map((contact) => (
        <ContactCard
          key={contact.label}
          {...contact}
        />
      ))}

      {/* Availability */}

      <AvailabilityCard />

      {/* Bottom signature */}

      <div
        className="
          flex items-center justify-center
          gap-2 pt-3
        "
      >
        <Radio size={14} className="text-primary" />

        <span
          className="
            font-mono text-[9px] uppercase
            tracking-widest text-muted
          "
        >
          Open to Connect
        </span>
      </div>
    </aside>
  );
}