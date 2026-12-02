import { useEffect, useState } from "react";

export interface ChartTheme {
  brand: string;
  brandBright: string;
  brandVivid: string;
  tertiary: string;
  warning: string;
  critical: string;
  ink: string;
  muted: string;
  grid: string;
  surface: string;
  tonal: string;
}

function readRgbVar(name: string, fallback: string): string {
  if (typeof document === "undefined") return fallback;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (!raw) return fallback;
  const parts = raw.split(/\s+/);
  if (parts.length >= 3) {
    return `rgb(${parts[0]}, ${parts[1]}, ${parts[2]})`;
  }
  return fallback;
}

function computeChartTheme(): ChartTheme {
  const dark =
    typeof document !== "undefined" && document.documentElement.classList.contains("dark");
  return {
    brand: readRgbVar("--brand", "#3EB8FF"),
    brandBright: readRgbVar("--brand-bright", dark ? "#8CD5FF" : "#1CAEFF"),
    brandVivid: readRgbVar("--brand-vivid", dark ? "#38BDF8" : "#0284C7"),
    tertiary: readRgbVar("--tertiary", dark ? "#34D399" : "#059669"),
    warning: readRgbVar("--warning", dark ? "#FBBF24" : "#D97706"),
    critical: readRgbVar("--critical", dark ? "#FB7185" : "#E11D48"),
    ink: readRgbVar("--ink", dark ? "#FAFAFA" : "#111820"),
    muted: readRgbVar("--ink-muted", dark ? "#71717A" : "#5F7384"),
    grid: readRgbVar("--border", dark ? "#242429" : "#D6E6F5"),
    surface: readRgbVar("--surface", dark ? "#0E0E11" : "#FFFFFF"),
    tonal: readRgbVar("--surface-tonal", dark ? "#17171B" : "#E3F0FC"),
  };
}

export function useChartTheme(): ChartTheme {
  const [theme, setTheme] = useState<ChartTheme>(() => computeChartTheme());

  useEffect(() => {
    const sync = () => setTheme(computeChartTheme());
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-palette"],
    });
    return () => observer.disconnect();
  }, []);

  return theme;
}
