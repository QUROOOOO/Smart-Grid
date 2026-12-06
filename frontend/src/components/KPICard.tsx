import { motion } from "motion/react";
import { cn } from "../lib/utils";
import { AnimatedNumber } from "./AnimatedNumber";
import { InfoTip } from "./InfoTip";
import { M3_FAST_SPATIAL } from "../lib/motion";

export type KPICardEmphasis = "default" | "brand" | "obsidian" | "tonal" | "tertiary";

export interface KPICardProps {
  label: string;
  value: string | number;
  decimals?: number;
  unit?: string;
  trend?: { value: number; label: string } | null;
  status?: "normal" | "warning" | "critical" | "success";
  icon?: React.ReactNode;
  hint?: string;
  info?: string;
  emphasis?: KPICardEmphasis;
  className?: string;
}

const SHELL: Record<KPICardEmphasis, string> = {
  default: "bg-surface text-ink shadow-soft ring-1 ring-borderSubtle/60",
  tonal: "bg-surfaceTonal text-ink ring-1 ring-borderSubtle/40",
  brand: "bg-brand text-onBrand shadow-lifted ring-1 ring-brandRim/40",
  tertiary: "bg-tertiaryContainer text-onTertiaryContainer shadow-soft ring-1 ring-tertiary/25",
  obsidian: "bg-obsidian text-[#F4F8FC] shadow-lifted ring-1 ring-borderSubtle/30",
};

export function KPICard({
  label,
  value,
  decimals = 0,
  unit,
  trend,
  status = "normal",
  icon,
  hint,
  info,
  emphasis = "default",
  className,
}: KPICardProps) {
  const inverse = emphasis === "brand" || emphasis === "obsidian";
  const isTertiary = emphasis === "tertiary";
  const onFill = emphasis === "brand" ? "text-onBrand" : "text-[#F4F8FC]";
  const onFillMuted = emphasis === "brand" ? "text-onBrand/70" : "text-[#F4F8FC]/70";
  const onFillSubtle = emphasis === "brand" ? "text-onBrand/60" : "text-[#F4F8FC]/60";
  const onFillChip = emphasis === "brand" ? "bg-onBrand/10 text-onBrand" : "bg-white/12 text-[#F4F8FC]";

  const iconTone = inverse
    ? onFillChip
    : isTertiary
      ? "bg-tertiary/20 text-onTertiaryContainer"
      : status === "critical"
        ? "bg-criticalContainer text-onCriticalContainer"
        : status === "warning"
          ? "bg-warningContainer text-onWarningContainer"
          : status === "success"
            ? "bg-tertiaryContainer text-onTertiaryContainer"
            : "bg-brandContainer text-onBrandContainer";

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.012 }}
      whileTap={{ scale: 0.985 }}
      transition={M3_FAST_SPATIAL}
      className={cn(
        "group flex flex-col justify-between rounded-[24px] p-4 transition-shadow duration-300 hover:shadow-lifted sm:rounded-[28px] sm:p-5",
        SHELL[emphasis],
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={cn(
              "inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]",
              inverse ? onFillMuted : isTertiary ? "text-onTertiaryContainer/75" : "text-inkMuted"
            )}
          >
            <span>{label}</span>
            {info && <InfoTip text={info} label={`${label} info`} />}
          </p>
          <div className="mt-2 flex items-baseline gap-1.5">
            {typeof value === "number" ? (
              <AnimatedNumber
                className="display-figure num-tabular text-[1.5rem] leading-none sm:text-[1.9rem]"
                value={value}
                format={(v) =>
                  new Intl.NumberFormat("en-IN", {
                    minimumFractionDigits: decimals,
                    maximumFractionDigits: decimals,
                  }).format(v)
                }
              />
            ) : (
              <span className="display-figure num-tabular text-[1.5rem] leading-none sm:text-[1.9rem]">{value}</span>
            )}
            {unit && (
              <span className={cn("text-xs font-semibold", inverse ? onFillMuted : "text-inkMuted")}>
                {unit}
              </span>
            )}
          </div>
        </div>
        {icon && (
          <div
            className={cn(
              "grid h-10 w-10 flex-shrink-0 place-items-center rounded-full transition-transform duration-300 ease-expressive group-hover:-rotate-6 group-hover:scale-110",
              iconTone
            )}
          >
            {icon}
          </div>
        )}
      </div>

      {trend && (
        <div className="mt-3 flex items-center gap-1.5">
          <span
            className={cn(
              "num-tabular rounded-full px-2 py-0.5 text-[11px] font-bold",
              inverse
                ? onFillChip
                : trend.value >= 0
                  ? "bg-brandWash text-brand"
                  : "bg-surfaceTonal text-inkSecondary"
            )}
          >
            {trend.value >= 0 ? "+" : ""}
            {trend.value.toFixed(1)}%
          </span>
          <span className={cn("text-[11px]", inverse ? onFillSubtle : "text-inkMuted")}>{trend.label}</span>
        </div>
      )}

      {hint && (
        <p
          className={cn(
            "mt-3 text-[11px] leading-snug",
            inverse ? onFillSubtle : isTertiary ? "text-onTertiaryContainer/80" : "text-inkMuted"
          )}
        >
          {hint}
        </p>
      )}
    </motion.div>
  );
}
