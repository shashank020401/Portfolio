import { useRef, type PointerEvent } from "react";
import { Link, useLocation } from "react-router-dom";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";

import {
  ArrowUpRight,
  ArrowUp,
  Mail,
  Phone,
  Code2,
  MapPin,
  Heart,
} from "lucide-react";
import { SiGithub } from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa";

// ============================================================
// NAVIGATION LINKS
// ============================================================

const navigationLinks = [
  { label: "Home", path: "/" },
  { label: "About", path: "/about" },
  { label: "Skills", path: "/skills" },
  { label: "Projects", path: "/projects" },
  { label: "Internship", path: "/experience" },
  { label: "Contact", path: "/contact" },
];

// ============================================================
// SOCIAL LINKS
// Replace placeholders with your actual profile URLs.
// ============================================================

const socialLinks = [
  {
    label: "GitHub",
    icon: SiGithub,
    href: "https://github.com/shashank020401",
  },
  {
    label: "LinkedIn",
    icon: FaLinkedinIn,
    href: "https://www.linkedin.com/in/shashank-punna-0b8858312/",
  },
  {
    label: "Email",
    icon: Mail,
    href: "mailto:radhikashashi24@gmail.com",
  },
];

// ============================================================
// CONSTANTS
// ============================================================

const EASE = [0.22, 1, 0.36, 1] as const;

const SPRING = {
  stiffness: 120,
  damping: 24,
  mass: 0.8,
};

// ============================================================
// SOCIAL BUTTON
// ============================================================

function SocialButton({ social }: { social: (typeof socialLinks)[number] }) {
  const Icon = social.icon;
  const reduce = useReducedMotion();
  const external = !social.href.startsWith("mailto:");

  return (
    <motion.a
      href={social.href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      aria-label={social.label}
      title={social.label}
      whileHover={
        reduce
          ? undefined
          : {
              y: -5,
              rotate: -6,
              scale: 1.08,
            }
      }
      whileTap={{ scale: reduce ? 1 : 0.94 }}
      className="
        group relative flex size-12
        items-center justify-center
        overflow-hidden rounded-2xl
        border border-white/10
        bg-white/[0.035] text-muted
        transition-colors duration-300
        hover:border-primary/40
        hover:bg-primary
        hover:text-background
        focus-visible:outline-2
        focus-visible:outline-offset-4
        focus-visible:outline-primary
      "
    >
      <Icon size={20} strokeWidth={1.8} />
    </motion.a>
  );
}

// ============================================================
// FOOTER NAVIGATION LINK
// ============================================================

function FooterLink({ label, path }: { label: string; path: string }) {
  const { pathname } = useLocation();

  const active =
    path === "/"
      ? pathname === "/"
      : pathname === path || pathname.startsWith(`${path}/`);

  return (
    <Link
      to={path}
      aria-current={active ? "page" : undefined}
      className={`
        group flex w-fit items-center gap-2
        text-sm transition-colors duration-300
        hover:text-primary
        focus-visible:outline-2
        focus-visible:outline-primary
        ${active ? "text-primary" : "text-muted"}
      `}
    >
      <span
        className={`
          h-px transition-all duration-300
          ${active ? "w-4 bg-primary" : "w-0 bg-primary group-hover:w-4"}
        `}
      />

      {label}

      <ArrowUpRight
        size={12}
        className="
          -translate-x-1 opacity-0
          transition-all duration-300
          group-hover:translate-x-0
          group-hover:opacity-100
        "
      />
    </Link>
  );
}

// ============================================================
// BACK TO TOP
// ============================================================

function BackToTop() {
  const reduce = useReducedMotion();

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: reduce ? "instant" : "smooth",
    });
  }

  return (
    <motion.button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      whileHover={reduce ? undefined : { y: -4 }}
      whileTap={{ scale: reduce ? 1 : 0.95 }}
      className="
        group inline-flex items-center
        gap-3 rounded-full
        border border-white/10
        bg-white/[0.035] px-4 py-2
        text-xs font-semibold text-muted
        transition-colors duration-300
        hover:border-primary/30
        hover:text-primary
        focus-visible:outline-2
        focus-visible:outline-primary
      "
    >
      Back to top
      <span
        className="
          flex size-8 items-center
          justify-center rounded-full
          border border-primary/20
          bg-primary/10 text-primary
          transition-colors duration-300
          group-hover:bg-primary
          group-hover:text-background
        "
      >
        <ArrowUp size={16} />
      </span>
    </motion.button>
  );
}

// ============================================================
// MAIN FOOTER
// ============================================================

export default function Footer() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(50);

  const smoothX = useSpring(mouseX, SPRING);
  const smoothY = useSpring(mouseY, SPRING);

  const spotlight = useTransform(
    [smoothX, smoothY],
    ([x, y]) =>
      `radial-gradient(
        550px circle at ${x}% ${y}%,
        rgba(194,245,39,0.07),
        transparent 75%
      )`,
  );

  function handleMove(event: PointerEvent<HTMLElement>) {
    if (!ref.current || reduce || event.pointerType !== "mouse") {
      return;
    }

    const rect = ref.current.getBoundingClientRect();

    mouseX.set(((event.clientX - rect.left) / rect.width) * 100);

    mouseY.set(((event.clientY - rect.top) / rect.height) * 100);
  }

  function resetPointer() {
    mouseX.set(50);
    mouseY.set(50);
  }

  return (
    <footer
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={resetPointer}
      className="
        relative isolate w-full
        overflow-hidden border-t
        border-white/[0.08]
        bg-background/85
        backdrop-blur-2xl
      "
    >
      {/* Interactive background glow */}

      <motion.div
        aria-hidden="true"
        style={{ background: spotlight }}
        className="
          pointer-events-none absolute
          inset-0 -z-10
        "
      />

      {/* Top illuminated border */}

      <div
        aria-hidden="true"
        className="
          absolute inset-x-[15%] top-0
          h-px bg-linear-to-r
          from-transparent via-primary/40
          to-transparent
        "
      />

      {/* Technical background grid */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          inset-0 -z-10
          bg-[linear-gradient(#ffffff04_1px,transparent_1px),linear-gradient(90deg,#ffffff04_1px,transparent_1px)]
          bg-size-[48px_48px]
          mask-[radial-gradient(ellipse_at_center,black,transparent_85%)]
        "
      />

      <div
        className="
          mx-auto max-w-[1450px]
          px-6 pb-28 pt-(--section-space)
          sm:px-10
          lg:px-16 lg:pb-8 xl:px-24
        "
      >
        {/* ====================================================
            MAIN FOOTER CONTENT
        ==================================================== */}

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{
            duration: reduce ? 0 : 0.8,
            ease: EASE,
          }}
          className="
            grid grid-cols-1 gap-12
            sm:grid-cols-2
            lg:grid-cols-[1.5fr_0.8fr_1fr]
          "
        >
          {/* ==================================================
              COLUMN 01 — PERSONAL BRAND
          ================================================== */}

          <div>
            <Link
              to="/"
              aria-label="Shashank — Home"
              className="
                group inline-flex items-center
                gap-3 rounded-xl
                focus-visible:outline-2
                focus-visible:outline-primary
              "
            >
              <motion.div
                whileHover={reduce ? undefined : { rotate: -10 }}
                className="
                  flex size-12 items-center
                  justify-center rounded-xl
                  bg-primary text-background
                  shadow-[0_0_25px_#C2F52720]
                "
              >
                <Code2 size={25} strokeWidth={2.5} />
              </motion.div>

              <span
                className="
                  text-3xl font-black
                  tracking-[-0.08em]
                  text-foreground
                "
              >
                SP<span className="text-primary">.</span>
              </span>
            </Link>

            <h3 className="mt-6 text-xl font-black text-foreground">
              Punna Shashank
            </h3>

            <p className="mt-2 text-sm font-semibold text-primary">
              Full Stack Developer & AI Enthusiast
            </p>

            <p
              className="
                mt-4 max-w-sm text-2sm
                leading-[1.85] text-muted
              "
            >
              Passionate about building responsive full-stack web applications,
              integrating AI-powered solutions, and transforming ideas into
              meaningful digital experiences through innovation and continuous
              learning.
            </p>

            {/* Location */}

            <div className="mt-5 flex items-center gap-2">
              <MapPin size={15} className="text-primary" />

              <span className="text-2xs text-muted">Hyderabad, India</span>
            </div>

            {/* Availability */}

            <div
              className="
                mt-5 inline-flex items-center gap-2.5
                rounded-full border border-primary/15
                bg-primary/5 px-3 py-2
              "
            >
              <span className="relative flex size-2">
                <span
                  className="
                    absolute size-full
                    animate-ping rounded-full
                    bg-primary opacity-60
                    motion-reduce:animate-none
                  "
                />

                <span
                  className="
                    relative size-2 rounded-full
                    bg-primary
                    shadow-[0_0_10px_#C2F527]
                  "
                />
              </span>

              <span
                className="
                  font-mono text-[9px]
                  uppercase tracking-wider
                  text-primary
                "
              >
                Open to Opportunities
              </span>
            </div>
          </div>

          {/* ==================================================
              COLUMN 02 — NAVIGATION
          ================================================== */}

          <div>
            <h3
              className="
                mb-6 font-mono text-[11px]
                uppercase tracking-[0.25em]
                text-foreground
              "
            >
              Navigation
            </h3>

            <nav aria-label="Footer navigation" className="flex flex-col gap-4">
              {navigationLinks.map((link) => (
                <FooterLink
                  key={link.path}
                  label={link.label}
                  path={link.path}
                />
              ))}
            </nav>
          </div>

          {/* ==================================================
              COLUMN 03 — SOCIAL CONNECTIONS
          ================================================== */}

          <div>
            <h3
              className="
                mb-6 font-mono text-[11px]
                uppercase tracking-[0.25em]
                text-foreground
              "
            >
              Let's Connect
            </h3>

            <p
              className="
                max-w-xs text-sm
                leading-relaxed text-muted
              "
            >
              Whether it's a career opportunity, creative collaboration, or
              exciting project, I'm always happy to start a conversation.
            </p>

            {/* Social icons */}

            <div className="mt-6 flex flex-wrap gap-3">
              {socialLinks.map((social) => (
                <SocialButton key={social.label} social={social} />
              ))}
            </div>

            {/* Clickable phone number */}

            <motion.a
              href="tel:+918790528243"
              whileHover={reduce ? undefined : { x: 5 }}
              whileTap={{ scale: reduce ? 1 : 0.98 }}
              className="
                group mt-6 flex w-fit max-w-full items-center gap-3
                rounded-xl border border-white/10
                bg-white/[0.035] px-4 py-3
                transition-colors duration-300
                hover:border-primary/40 hover:bg-primary/5
                focus-visible:outline-2 focus-visible:outline-primary
              "
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-background">
                <Phone size={18} strokeWidth={1.8} />
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-widest text-muted">
                  Call Me
                </p>
                <p className="mt-1 text-sm font-bold text-foreground transition-colors group-hover:text-primary">
                  +91 87905 28243
                </p>
              </div>
              <ArrowUpRight
                size={15}
                className="shrink-0 text-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
              />
            </motion.a>

            {/* Contact link */}

            <Link
              to="/contact"
              className="
                group mt-7 inline-flex
                items-center gap-2
                text-sm font-bold text-primary
                focus-visible:outline-2
                focus-visible:outline-primary
              "
            >
              Say Hello
              <ArrowUpRight
                size={17}
                className="
                  transition-transform duration-300
                  group-hover:-translate-y-1
                  group-hover:translate-x-1
                "
              />
            </Link>
          </div>
        </motion.div>

        {/* ====================================================
            OVERSIZED TYPOGRAPHIC SIGNATURE
        ==================================================== */}

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{
            duration: reduce ? 0 : 1,
            ease: EASE,
          }}
          className="
            relative mt-16 overflow-hidden
            border-b border-white/[0.08]
            sm:mt-20
          "
        >
          {/* Signature label */}

          <div
            className="
              mb-3 flex items-center
              justify-between gap-4
            "
          >
            <span
              className="
                font-mono text-[9px]
                uppercase tracking-[0.25em]
                text-muted
              "
            >
              Designed with Purpose.
            </span>

            <span
              className="
                font-mono text-[9px]
                uppercase tracking-[0.25em]
                text-primary
              "
            >
              Built with Passion.
            </span>
          </div>

          {/* Large background glow */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute
              bottom-0 left-1/2 h-24
              w-[70%] -translate-x-1/2
              rounded-full bg-primary/10
              blur-[80px]
            "
          />

          {/* Large name */}

          <motion.div
            aria-hidden="true"
            whileHover={reduce ? undefined : { scale: 1.015 }}
            transition={SPRING}
            className="
              relative select-none
              whitespace-nowrap text-center
              text-[clamp(2.5rem,10vw,10rem)]
              font-black leading-[0.95]
              tracking-[-0.075em]
            "
          >
            <span
              className="
                bg-linear-to-b
                from-foreground/90
                via-foreground/35
                to-foreground/[0.04]
                bg-clip-text text-transparent
              "
            >
              SHASHANK
            </span>

            <span
              className="
                text-primary
                drop-shadow-[0_0_25px_#C2F52740]
              "
            >
              .
            </span>
          </motion.div>
        </motion.div>

        {/* ====================================================
            BOTTOM COPYRIGHT BAR
        ==================================================== */}

        <div
          className="
            flex flex-col items-center
            justify-between gap-6 pt-7
            text-center lg:flex-row lg:text-left
          "
        >
          {/* Copyright */}

          <p className="text-xs text-muted">
            © {new Date().getFullYear()} Punna Shashank. All rights reserved.
          </p>

          {/* Developer signature */}

          <div
            className="
              flex flex-wrap items-center
              justify-center gap-2
              text-[11px] text-muted
            "
          >
            <span>Crafted with</span>

            <motion.span
              animate={reduce ? { scale: 1 } : { scale: [1, 1.2, 1] }}
              transition={{
                duration: 2,
                repeat: reduce ? 0 : Infinity,
                ease: "easeInOut",
              }}
            >
              <Heart size={13} fill="currentColor" className="text-primary" />
            </motion.span>

            <span>and</span>

            <Code2 size={15} className="text-primary" />

            <span>by Shashank.</span>
          </div>

          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
