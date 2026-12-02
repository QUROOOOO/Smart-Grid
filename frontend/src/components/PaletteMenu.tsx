import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { M3Icon } from "./M3Icon";
import { PALETTE_OPTIONS, PaletteId, getPaletteOption } from "../lib/palette";
import { M3_FAST_SPATIAL, M3_SPRING_DEFAULT_SPATIAL } from "../lib/motion";
import { cn } from "../lib/utils";

interface PaletteMenuProps {
  value: PaletteId;
  onChange: (id: PaletteId) => void;
  /** Placement of the popover menu */
  placement?: "rail" | "header";
}

export function PaletteMenu({ value, onChange, placement = "rail" }: PaletteMenuProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const current = getPaletteOption(value);

  useEffect(() => {
    if (!open) return;

    const updatePosition = () => {
      const btn = buttonRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const menuHeight = 390;
      if (placement === "rail") {
        setCoords({
          top: Math.max(12, Math.min(window.innerHeight - menuHeight, rect.bottom - 340)),
          left: rect.right + 12,
        });
      } else {
        setCoords({
          top: rect.bottom + 10,
          left: Math.max(12, Math.min(window.innerWidth - 252, rect.right - 240)),
        });
      }
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        buttonRef.current &&
        !buttonRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, placement]);

  return (
    <>
      <motion.button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Choose UI color palette"
        whileTap={{ scale: 0.94 }}
        transition={M3_FAST_SPATIAL}
        className={cn(
          "flex items-center justify-center gap-2.5 rounded-2xl bg-surfaceTonal text-xs font-semibold text-inkSecondary ring-1 ring-borderSubtle/60 transition-colors hover:bg-surfaceHover hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
          placement === "rail" ? "w-full px-3 py-2.5 xl:justify-between" : "h-9 rounded-full px-2.5"
        )}
      >
        <span className="flex items-center gap-2">
          <span
            className="h-4 w-4 flex-shrink-0 rounded-full ring-2 ring-surface shadow-sm"
            style={{ background: current.swatch }}
          />
          {placement === "rail" && (
            <span className="hidden truncate xl:inline">{current.label}</span>
          )}
        </span>
        {placement === "rail" && (
          <M3Icon
            name={open ? "expand_less" : "palette"}
            size={17}
            className="hidden text-inkMuted xl:inline-block"
          />
        )}
      </motion.button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={menuRef}
                role="menu"
                aria-label="Color System"
                style={{ top: coords.top, left: coords.left }}
                initial={{ opacity: 0, scale: 0.94, y: placement === "rail" ? 8 : -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: placement === "rail" ? 8 : -8 }}
                transition={M3_SPRING_DEFAULT_SPATIAL}
                className="fixed z-[9999] w-[240px] rounded-[24px] bg-surface p-2 shadow-lifted ring-1 ring-borderSubtle"
              >
                <div className="px-2.5 pb-1.5 pt-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-inkMuted">
                    Color System
                  </p>
                </div>

                <div className="space-y-1">
                  {PALETTE_OPTIONS.map((opt) => {
                    const active = opt.id === value;
                    return (
                      <motion.button
                        key={opt.id}
                        role="menuitemradio"
                        aria-checked={active}
                        type="button"
                        whileHover={{ x: 2 }}
                        whileTap={{ scale: 0.98 }}
                        transition={M3_FAST_SPATIAL}
                        onClick={() => {
                          onChange(opt.id);
                          setOpen(false);
                        }}
                        className={cn(
                          "flex w-full items-center gap-2.5 rounded-2xl px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                          active
                            ? "bg-brand text-onBrand shadow-pill"
                            : "text-ink hover:bg-surfaceTonal/80"
                        )}
                      >
                        <span
                          className="h-5 w-5 flex-shrink-0 rounded-full ring-2 ring-surface/90 shadow-sm"
                          style={{ background: opt.swatch }}
                        />
                        <span className="min-w-0 flex-1 truncate text-xs font-bold">
                          {opt.label}
                        </span>
                        {active && <M3Icon name="check_circle" size={17} filled />}
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
