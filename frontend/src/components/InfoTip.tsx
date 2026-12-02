import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { M3_FAST_SPATIAL } from "../lib/motion";
import { cn } from "../lib/utils";

interface InfoTipProps {
  text: string;
  label?: string;
  className?: string;
}

export function InfoTip({ text, label = "More info", className }: InfoTipProps) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const sync = () => {
      const btn = btnRef.current;
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      setPos({
        top: Math.max(12, r.top - 10),
        left: Math.max(136, Math.min(window.innerWidth - 136, r.left + r.width / 2)),
      });
    };
    sync();
    window.addEventListener("scroll", sync, true);
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync, true);
      window.removeEventListener("resize", sync);
    };
  }, [open]);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-label={label}
        aria-describedby={open ? id : undefined}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className={cn(
          "inline-flex h-[17px] w-[17px] flex-shrink-0 items-center justify-center rounded-full border border-current/45 bg-current/[0.06] text-current opacity-80 transition-all hover:scale-110 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
          className
        )}
      >
        <svg viewBox="0 0 16 16" className="h-2.5 w-2.5 fill-current" aria-hidden="true">
          <circle cx="8" cy="4.4" r="1.25" />
          <rect x="7" y="6.8" width="2" height="5.4" rx="1" />
        </svg>
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                id={id}
                role="tooltip"
                initial={{ opacity: 0, y: 4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.96 }}
                transition={M3_FAST_SPATIAL}
                style={{ top: pos.top, left: pos.left, transform: "translate(-50%, -100%)" }}
                className="pointer-events-none fixed z-[9999] w-60 -translate-x-1/2 -translate-y-full rounded-2xl bg-surface px-3.5 py-2.5 text-[11px] font-medium leading-relaxed text-ink shadow-lifted ring-1 ring-borderSubtle"
              >
                {text}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
