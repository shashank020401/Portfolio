import { useCallback, useLayoutEffect, useState } from "react";
import type { MouseEvent } from "react";
import { flushSync } from "react-dom";

type Theme = "light" | "dark";

const KEY = "theme";

const getInitial = (): Theme => {
  if (typeof window === "undefined") return "dark";

  try {
    const saved = localStorage.getItem(KEY);

    if (saved === "light" || saved === "dark") {
      return saved;
    }
  } catch {
    /* Storage unavailable */
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

export default function useTheme() {
  const [theme, setTheme] = useState<Theme>(getInitial);

  useLayoutEffect(() => {
    const root = document.documentElement;

    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
  }, [theme]);

  const toggle = useCallback(
    async (e?: MouseEvent<HTMLElement>) => {
      const next: Theme = theme === "dark" ? "light" : "dark";

      const apply = () => {
        setTheme(next);

        try {
          localStorage.setItem(KEY, next);
        } catch {
          /* Storage unavailable */
        }
      };

      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (!document.startViewTransition || reduce) {
        apply();
        return;
      }

      const rect = e?.currentTarget?.getBoundingClientRect();

      const x = rect
        ? rect.left + rect.width / 2
        : window.innerWidth / 2;

      const y = rect
        ? rect.top + rect.height / 2
        : 0;

      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = document.startViewTransition(() => {
        flushSync(apply);
      });

      try {
        await transition.ready;

        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 550,
            easing: "ease-in-out",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      } catch {
        /* Transition skipped */
      }
    },
    [theme]
  );

  return { theme, toggle };
}