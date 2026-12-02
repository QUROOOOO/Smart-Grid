import { useId, type ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";
import { M3_FAST_SPATIAL } from "../lib/motion";

export interface ConnectedOption {
  value: string;
  label: string;
  icon?: ReactNode;
}

export interface ConnectedButtonGroupProps {
  options: ConnectedOption[];
  value: string;
  onChange: (value: string) => void;
  size?: "sm" | "md";
  className?: string;
  ariaLabel?: string;
}

export function ConnectedButtonGroup({
  options,
  value,
  onChange,
  size = "md",
  className,
  ariaLabel,
}: ConnectedButtonGroupProps) {
  const layoutId = useId();

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        "flex flex-wrap items-center",
        size === "sm" ? "gap-1" : "gap-1.5",
        className
      )}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <motion.button
            key={opt.value}
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt.value)}
            whileTap={{ scale: 0.96 }}
            transition={M3_FAST_SPATIAL}
            className={cn(
              "relative flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-semibold outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brandVivid focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
              size === "sm" ? "px-3 py-1.5 text-xs" : "min-h-[44px] px-4 py-2 text-sm",
              selected
                ? "text-onBrand"
                : "bg-surfaceTonal text-inkSecondary hover:bg-surfaceHover hover:text-ink"
            )}
          >
            {selected && (
              <motion.span
                layoutId={layoutId}
                transition={M3_FAST_SPATIAL}
                className="absolute inset-0 rounded-full bg-brand shadow-pill dark:ring-1 dark:ring-brandVivid"
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {opt.icon}
              {opt.label}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
