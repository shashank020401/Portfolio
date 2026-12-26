import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getResumeUrl } from "../services/resumeService";

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

import {
  Home,
  User,
  Code2,
  FolderKanban,
  Briefcase,
  Mail,
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";

// ============================================================
// TYPES
// ============================================================

interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
}

interface DockItemProps {
  item: NavItem;
  index: number;
  mouseX: MotionValue<number>;
  active: boolean;
  compact: boolean;
  reduce: boolean;
}

// ============================================================
// NAVIGATION ITEMS
// ============================================================

const ITEMS: NavItem[] = [
  {
    id: "home",
    label: "Home",
    path: "/",
    icon: Home,
  },
  {
    id: "about",
    label: "About",
    path: "/about",
    icon: User,
  },
  {
    id: "skills",
    label: "Skills",
    path: "/skills",
    icon: Code2,
  },
  {
    id: "projects",
    label: "Projects",
    path: "/projects",
    icon: FolderKanban,
  },
  {
    id: "internship",
    label: "Internship",
    path: "/experience",
    icon: Briefcase,
  },
  {
    id: "contact",
    label: "Contact",
    path: "/contact",
    icon: Mail,
  },
];

// ============================================================
// CONSTANTS
// ============================================================

const FAR = 99999;

const SPRING = {
  stiffness: 320,
  damping: 24,
  mass: 0.6,
};

const SIZE = {
  desktop: 46,
  compact: 38,
};

const PEAK_WIDTH = 128;

const MotionLink = motion.create(Link);

const FOCUS_RING =
  "outline-none focus-visible:ring-2 " + "focus-visible:ring-primary/80";

// ============================================================
// RESPONSIVE HOOK
// ============================================================

function useCompact(): boolean {
  const [compact, setCompact] = useState(
    () => window.matchMedia("(max-width: 1023px)").matches,
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");

    const update = () => setCompact(mq.matches);

    update();

    mq.addEventListener("change", update);

    return () => {
      mq.removeEventListener("change", update);
    };
  }, []);

  return compact;
}

// ============================================================
// LOGO
// ============================================================

function Logo() {
  return (
    <MotionLink
      to="/"
      aria-label="Shashank Portfolio Home"
      initial={{ opacity: 0, x: -25 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        duration: 0.5,
        ease: "easeOut",
      }}
      className="pointer-events-auto group flex items-center gap-3"
    >
      {/* Logo icon */}
      <motion.div
        whileHover={{
          rotate: -8,
          scale: 1.08,
        }}
        whileTap={{ scale: 0.95 }}
        className="
          relative flex size-11
          items-center justify-center
          overflow-hidden rounded-2xl
          border border-primary/30
          bg-primary text-background
          shadow-[0_0_25px_#C2F52725]
        "
      >
        <Code2 size={23} strokeWidth={2.5} />

        <span
          className="
            pointer-events-none absolute inset-0
            bg-linear-to-br from-white/30
            via-transparent to-black/10
          "
        />
      </motion.div>

      {/* Logo text */}
      <div className="hidden flex-col sm:flex">
        <span
          className="
            text-2xl font-black leading-none
            tracking-[-0.08em] text-foreground
          "
        >
          SP<span className="text-primary"> .</span>
        </span>

        <span
          className="
            mt-1 text-[8px] font-semibold
            uppercase tracking-[0.25em]
            text-muted
          "
        >
          {/*  */}
        </span>
      </div>
    </MotionLink>
  );
}

// ============================================================
// MAGNETIC DOCK ITEM
// ============================================================

function DockItem({
  item,
  index,
  mouseX,
  active,
  compact,
  reduce,
}: DockItemProps) {
  const ref = useRef<HTMLAnchorElement>(null);

  const Icon = item.icon;

  const base = compact ? SIZE.compact : SIZE.desktop;

  const peak = compact || reduce ? base : PEAK_WIDTH;

  const lift = compact || reduce ? 0 : -4;

  // Distance between pointer and navigation item
  const distance = useTransform(mouseX, (x) => {
    const box = ref.current?.getBoundingClientRect();

    return box ? x - (box.left + box.width / 2) : FAR;
  });

  // Magnetic width
  const width = useSpring(
    useTransform(distance, [-150, 0, 150], [base, peak, base]),
    SPRING,
  );

  // Magnetic lift
  const y = useSpring(
    useTransform(distance, [-150, 0, 150], [0, lift, 0]),
    SPRING,
  );

  // Animated label
  const labelOpacity = useTransform(width, [84, 120], [0, 1]);

  const labelX = useTransform(width, [84, 120], [-8, 0]);

  return (
    <MotionLink
      ref={ref}
      to={item.path}
      aria-label={item.label}
      aria-current={active ? "page" : undefined}
      title={item.label}
      initial={{
        scale: reduce ? 1 : 0.5,
        opacity: 0,
      }}
      animate={{
        scale: 1,
        opacity: 1,
      }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 20,
        delay: reduce ? 0 : 0.25 + index * 0.05,
      }}
      whileTap={{ scale: reduce ? 1 : 0.92 }}
      style={{
        width,
        y,
        height: base,
      }}
      className={`
        group relative flex shrink-0
        items-center justify-start
        overflow-hidden rounded-full
        transition-colors duration-300
        ${FOCUS_RING}
        ${
          active
            ? "text-background"
            : "text-muted hover:bg-white/5 hover:text-primary"
        }
      `}
    >
      {/* Active navigation background */}
      {active && (
        <motion.span
          layoutId="active-navigation-pill"
          className="
            absolute inset-0 rounded-full
            bg-primary
            shadow-[0_0_20px_#C2F52735]
          "
          transition={{
            type: "spring",
            stiffness: 380,
            damping: 30,
          }}
        />
      )}

      {/* Navigation icon */}
      <span
        className="
          relative z-10 flex shrink-0
          items-center justify-center
        "
        style={{
          width: base,
          height: base,
        }}
      >
        <motion.span
          className="flex"
          whileHover={
            reduce
              ? undefined
              : {
                  scale: 1.15,
                  rotate: -6,
                }
          }
          animate={{
            scale: active ? 1.08 : 1,
          }}
          transition={{
            type: "spring",
            stiffness: 400,
            damping: 18,
          }}
        >
          <Icon size={compact ? 17 : 19} strokeWidth={2} />
        </motion.span>
      </span>

      {/* Navigation label */}
      <motion.span
        style={{
          opacity: labelOpacity,
          x: labelX,
        }}
        className="
          relative z-10 hidden
          whitespace-nowrap pr-4
          text-sm font-semibold lg:inline
        "
      >
        {item.label}
      </motion.span>
    </MotionLink>
  );
}

// ============================================================
// RESUME BUTTON
// ============================================================

function ResumeButton() {
  return (
    <motion.a
      href={getResumeUrl()}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, x: 25 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        duration: 0.5,
        ease: "easeOut",
      }}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.95 }}
      className="
        pointer-events-auto group relative
        flex items-center justify-center
        gap-2 overflow-hidden
        rounded-full border border-primary/40
        bg-primary/10 px-4 py-3
        text-sm font-semibold text-primary
        backdrop-blur-xl
        transition-all duration-300
        hover:bg-primary hover:text-background
        hover:shadow-[0_0_25px_#C2F52730]
        sm:px-5
      "
    >
      <span className="hidden sm:inline">Resume</span>

      <ArrowUpRight
        size={17}
        strokeWidth={2}
        className="
          transition-transform duration-300
          group-hover:-translate-y-0.5
          group-hover:translate-x-0.5
        "
      />
    </motion.a>
  );
}

// ============================================================
// MAIN NAVBAR
// ============================================================

export default function Navbar() {
  const { pathname } = useLocation();

  const mouseX = useMotionValue(FAR);

  const compact = useCompact();

  const reduce = Boolean(useReducedMotion());

  const [scrolled, setScrolled] = useState(false);

  const { scrollY, scrollYProgress } = useScroll();

  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.3,
  });

  useMotionValueEvent(scrollY, "change", (value) => {
    setScrolled(value > 24);
  });

  // Active page detection
  const isActive = (path: string): boolean => {
    if (path === "/") {
      return pathname === "/";
    }

    return pathname === path || pathname.startsWith(`${path}/`);
  };

  return (
    <header
      className="
        pointer-events-none fixed inset-x-0
        top-0 z-50 w-full
      "
    >
      {/* Main navbar container */}
      <div
        className="
          relative mx-auto flex w-full
          max-w-[1600px] items-center
          justify-between px-5 py-5
          sm:px-8 lg:px-12
        "
      >
        {/* Left logo */}
        <Logo />

        {/* Center magnetic navigation */}
        <motion.nav
          aria-label="Primary navigation"
          initial={{
            y: reduce ? 0 : -80,
            opacity: 0,
          }}
          animate={{
            y: 0,
            opacity: 1,
          }}
          transition={{
            type: "spring",
            stiffness: 140,
            damping: 20,
            delay: 0.15,
          }}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse" && !reduce) {
              mouseX.set(e.clientX);
            }
          }}
          onPointerLeave={() => {
            mouseX.set(FAR);
          }}
          className={`
            pointer-events-auto fixed
            bottom-5 left-1/2
            flex -translate-x-1/2
            items-center gap-1
            rounded-full border
            px-2 py-2 backdrop-blur-2xl
            transition-colors duration-300

            lg:absolute lg:bottom-auto
            lg:top-5

            ${
              scrolled
                ? "border-primary/20 bg-[#08090D]/95"
                : "border-white/10 bg-[#14151C]/75"
            }

            shadow-[0_10px_50px_rgba(0,0,0,0.45)]
          `}
        >
          {/* Top glass reflection */}
          <span
            aria-hidden="true"
            className="
              pointer-events-none absolute
              inset-x-8 top-0 h-px
              bg-linear-to-r from-transparent
              via-white/20 to-transparent
            "
          />

          {/* Navigation items */}
          {ITEMS.map((item, index) => (
            <DockItem
              key={item.id}
              item={item}
              index={index}
              mouseX={mouseX}
              active={isActive(item.path)}
              compact={compact}
              reduce={reduce}
            />
          ))}

          {/* Scroll progress indicator */}
          <motion.span
            aria-hidden="true"
            style={{ scaleX: progress }}
            className="
              pointer-events-none absolute
              inset-x-6 bottom-[2px]
              h-[2px] origin-left
              rounded-full bg-primary
              shadow-[0_0_8px_#C2F527]
            "
          />
        </motion.nav>

        {/* Right resume button */}
        <ResumeButton />
      </div>
    </header>
  );
}
