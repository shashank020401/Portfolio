import { Moon, Sun } from "lucide-react";
import { motion } from "motion/react";
import useTheme from "../hooks/useTheme";

const ThemeToggle = () => {
  const { theme, toggle } = useTheme();

  return (
    <motion.button
      type="button"
      onClick={toggle}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.9 }}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      className="
        relative flex size-11 cursor-pointer
        items-center justify-center
        rounded-full border border-border
        bg-surface/70 text-foreground
        backdrop-blur-xl transition-colors
        hover:border-primary hover:text-accent
      "
    >
      <motion.span
        key={theme}
        initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        {theme === "dark" ? (
          <Sun size={19} />
        ) : (
          <Moon size={19} />
        )}
      </motion.span>
    </motion.button>
  );
};

export default ThemeToggle;