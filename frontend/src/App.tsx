import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { M3Icon } from "./components/M3Icon";
import { PaletteMenu } from "./components/PaletteMenu";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { M3_FAST_SPATIAL, M3_SPRING_DEFAULT_SPATIAL } from "./lib/motion";
import {
  PALETTE_STORAGE_KEY,
  PaletteId,
  SingleHueId,
  applyPaletteToDocument,
  generateRandomViewPalettes,
} from "./lib/palette";
import { ForecastView } from "./views/ForecastView";
import { PeakChargingView } from "./views/PeakChargingView";
import { CEAStateExplorerView } from "./views/CEAStateExplorerView";
import { CarbonScorecardView } from "./views/CarbonScorecardView";
import { ModelTelemetryView } from "./views/ModelTelemetryView";
import { cn } from "./lib/utils";
import { getApiClient } from "./services/apiClient";

type ViewType = "forecast" | "peak-charging" | "cea-explorer" | "carbon-scorecard" | "model-telemetry";
type Theme = "light" | "dark";

const VIEW_IDS: readonly ViewType[] = [
  "forecast",
  "peak-charging",
  "cea-explorer",
  "carbon-scorecard",
  "model-telemetry",
];

const NAV_ITEMS: { id: ViewType; label: string; short: string; icon: string; subtitle: string }[] = [
  { id: "forecast", label: "Forecast", short: "Forecast", icon: "bolt", subtitle: "24–168h load & weather" },
  { id: "peak-charging", label: "Charging", short: "Charging", icon: "ev_station", subtitle: "ToD tariff & EV shift" },
  { id: "cea-explorer", label: "CEA 2026", short: "CEA", icon: "bar_chart_4_bars", subtitle: "State deficit & peaks" },
  { id: "carbon-scorecard", label: "Carbon", short: "Carbon", icon: "eco", subtitle: "CO₂ abatement & grade" },
  { id: "model-telemetry", label: "Model", short: "Model", icon: "neurology", subtitle: "Holdout & SHAP metrics" },
];

const SPRING = M3_SPRING_DEFAULT_SPATIAL;

function renderView(view: ViewType) {
  switch (view) {
    case "forecast":
      return <ForecastView />;
    case "peak-charging":
      return <PeakChargingView />;
    case "cea-explorer":
      return <CEAStateExplorerView />;
    case "carbon-scorecard":
      return <CarbonScorecardView />;
    case "model-telemetry":
      return <ModelTelemetryView />;
    default:
      return <ForecastView />;
  }
}

export function App() {
  const [activeView, setActiveView] = useState<ViewType>("forecast");
  const [theme, setTheme] = useState<Theme>(() =>
    typeof document !== "undefined" && document.documentElement.classList.contains("dark") ? "dark" : "light"
  );
  const [palette, setPalette] = useState<PaletteId>(() => {
    try {
      const saved = localStorage.getItem(PALETTE_STORAGE_KEY) as PaletteId | null;
      return saved || "official";
    } catch {
      return "official";
    }
  });
  const [viewPalettes, setViewPalettes] = useState<Record<ViewType, SingleHueId>>(() =>
    generateRandomViewPalettes(VIEW_IDS)
  );
  const [apiMode, setApiMode] = useState<"live" | "mock">(() => getApiClient().getMode());
  const [weatherLive, setWeatherLive] = useState<boolean>(() => getApiClient().getWeatherLive());

  const handlePaletteChange = (next: PaletteId) => {
    setPalette(next);
    if (next === "official") {
      setViewPalettes(generateRandomViewPalettes(VIEW_IDS));
    }
  };

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    const effectivePalette = palette === "official" ? viewPalettes[activeView] : palette;
    applyPaletteToDocument(effectivePalette, theme === "dark");
    try {
      localStorage.setItem("gridpulse-theme", theme);
      localStorage.setItem(PALETTE_STORAGE_KEY, palette);
    } catch {
      /* storage unavailable */
    }
  }, [theme, palette, activeView, viewPalettes]);

  useEffect(() => {
    let cancelled = false;
    const api = getApiClient();
    const sync = () => {
      if (cancelled) return;
      setApiMode(api.getMode());
      setWeatherLive(api.getWeatherLive());
    };

    const handleOffline = () => {
      api.setBrowserOnline(false);
      sync();
    };
    const handleOnline = () => {
      api.setBrowserOnline(true);
      api.probeLive().finally(sync);
    };

    const unsub = api.subscribeStatus(sync);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    api.probeLive().finally(sync);
    const timer = window.setInterval(() => {
      api.probeLive().finally(sync);
    }, 1500);

    return () => {
      cancelled = true;
      unsub();
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
      window.clearInterval(timer);
    };
  }, []);

  const isLiveAny = apiMode === "live" || weatherLive;
  const pillLabel = isLiveAny ? "Live" : "Offline";
  const pillTitle =
    apiMode === "live"
      ? "Live — connected to FastAPI backend"
      : weatherLive
      ? "Live — pulling real-time Open-Meteo data"
      : "Offline — showing fallback data";

  const statusPill = (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em]",
        isLiveAny
          ? "bg-tertiaryContainer text-onTertiaryContainer ring-1 ring-tertiary/30"
          : "bg-criticalContainer text-onCriticalContainer ring-1 ring-critical/30"
      )}
      title={pillTitle}
    >
      <span className="relative flex h-1.5 w-1.5">
        {isLiveAny && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-tertiary/75" />
        )}
        <span
          className={cn(
            "relative inline-flex h-1.5 w-1.5 rounded-full",
            isLiveAny ? "bg-tertiary" : "bg-critical"
          )}
        />
      </span>
      <span>{pillLabel}</span>
    </span>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip bg-canvas text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-onBrand focus:shadow-lifted"
        >
          Skip to main content
        </a>

        {/* Living ambient tonal washes — breathe subtly with the active palette */}
        <motion.div
          aria-hidden="true"
          animate={{
            opacity: [0.65, 0.9, 0.65],
            scale: [1, 1.04, 1],
          }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none fixed inset-x-0 top-0 h-[440px]"
          style={{
            background:
              "radial-gradient(62% 100% at 50% 0%, rgb(var(--brand) / 0.14) 0%, rgb(var(--tertiary) / 0.07) 44%, transparent 76%)",
          }}
        />
        <motion.div
          aria-hidden="true"
          animate={{
            x: [0, 32, 0],
            y: [0, -18, 0],
          }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none fixed -right-32 top-24 h-80 w-80 rounded-full blur-3xl"
          style={{ background: "rgb(var(--brand) / 0.08)" }}
        />

        {/* Mobile / Tablet top bar */}
        <header className="sticky top-0 z-40 px-3 pt-3 lg:hidden">
          <div className="mx-auto flex items-center justify-between gap-2 rounded-full bg-surface/85 px-4 py-2 shadow-pill ring-1 ring-borderSubtle/70 backdrop-blur-xl">
            <div className="inline-flex flex-col text-ink" aria-label="Grid Pulse">
              <span className="brand-grid text-[23px] uppercase">GRID</span>
              <span className="brand-pulse mt-0.5 flex w-full justify-between text-[7.5px] uppercase">
                <span>P</span><span>U</span><span>L</span><span>S</span><span>E</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              {statusPill}
              <PaletteMenu value={palette} onChange={handlePaletteChange} placement="header" />
              <motion.button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label="Toggle color theme"
                whileTap={{ scale: 0.9, rotate: -15 }}
                transition={M3_FAST_SPATIAL}
                className="grid h-9 w-9 place-items-center rounded-full bg-surfaceTonal text-inkSecondary ring-1 ring-borderSubtle/60 transition-colors hover:bg-surfaceHover hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <M3Icon name={theme === "dark" ? "light_mode" : "dark_mode"} size={20} filled />
              </motion.button>
            </div>
          </div>
        </header>

        {/* Adaptive Workspace: M3 Expressive Navigation Rail (lg+) + Main Stage */}
        <div className="relative mx-auto flex max-w-[1640px] gap-4 px-3 pb-20 pt-3 sm:px-4 lg:py-4">
          {/* Desktop Navigation Rail */}
          <aside
            aria-label="Primary navigation"
            className="sticky top-4 hidden h-[calc(100vh-2rem)] w-[76px] flex-shrink-0 flex-col justify-between rounded-[28px] bg-surface/90 p-2.5 shadow-soft ring-1 ring-borderSubtle/70 backdrop-blur-xl lg:flex xl:w-[210px]"
          >
            <div className="space-y-6">
              {/* Brand Text Only */}
              <div className="px-2 pt-2">
                <div className="hidden flex-col text-ink xl:inline-flex" aria-label="Grid Pulse">
                  <span className="brand-grid text-[36px] uppercase">GRID</span>
                  <span className="brand-pulse mt-1 flex w-full justify-between text-[10px] uppercase text-inkSecondary">
                    <span>P</span><span>U</span><span>L</span><span>S</span><span>E</span>
                  </span>
                </div>
                <p className="text-center font-display text-[13px] font-extrabold tracking-tight text-ink xl:hidden">
                  GP
                </p>
              </div>

              {/* Destinations */}
              <nav aria-label="Primary" className="flex flex-col gap-1.5">
                {NAV_ITEMS.map((item) => {
                  const active = activeView === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      onClick={() => setActiveView(item.id)}
                      aria-current={active ? "page" : undefined}
                      title={item.label}
                      whileHover={{ x: active ? 0 : 3 }}
                      whileTap={{ scale: 0.97 }}
                      transition={M3_FAST_SPATIAL}
                      className={cn(
                        "group relative flex items-center justify-center gap-3 rounded-2xl px-3 py-3 text-left outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-brand xl:justify-start",
                        active ? "text-onBrand" : "text-inkSecondary hover:bg-surfaceTonal/70 hover:text-ink"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="rail-active-pill"
                          transition={SPRING}
                          className="absolute inset-0 rounded-2xl bg-brand shadow-pill"
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-3">
                        <M3Icon name={item.icon} size={22} filled={active} />
                        <span className="hidden min-w-0 xl:block">
                          <span className="block text-[13px] font-bold leading-tight">{item.label}</span>
                          <span
                            className={cn(
                              "mt-0.5 block truncate text-[10px]",
                              active ? "text-onBrand/75" : "text-inkMuted"
                            )}
                          >
                            {item.subtitle}
                          </span>
                        </span>
                      </span>
                    </motion.button>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Controls */}
            <div className="flex flex-col items-center gap-2 border-t border-borderSubtle/60 pt-3 xl:items-stretch">
              <div className="hidden justify-center xl:flex xl:justify-start">{statusPill}</div>
              <PaletteMenu value={palette} onChange={handlePaletteChange} placement="rail" />
              <motion.button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label="Toggle color theme"
                whileTap={{ scale: 0.96 }}
                transition={M3_FAST_SPATIAL}
                className="flex items-center justify-center gap-2.5 rounded-2xl bg-surfaceTonal px-3 py-2.5 text-xs font-semibold text-inkSecondary ring-1 ring-borderSubtle/60 transition-colors hover:bg-surfaceHover hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand xl:justify-between"
              >
                <span className="hidden xl:inline">{theme === "dark" ? "Dark Mode" : "Light Mode"}</span>
                <M3Icon name={theme === "dark" ? "light_mode" : "dark_mode"} size={18} filled />
              </motion.button>
            </div>
          </aside>

          {/* Main Stage */}
          <main id="main-content" className="min-w-0 flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                initial={{ opacity: 0, y: 12, scale: 0.992 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.995 }}
                transition={M3_SPRING_DEFAULT_SPATIAL}
              >
                <ErrorBoundary>{renderView(activeView)}</ErrorBoundary>
              </motion.div>
            </AnimatePresence>

            <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-borderSubtle/70 pt-4 text-[11px] text-inkMuted">
              <span className="inline-flex items-center gap-1.5">
                <M3Icon name="verified" size={14} />
                Grid Pulse · Smart Grid Demand Forecasting &amp; Carbon Abatement
              </span>
              <span>CEA CO₂ Baseline Database v22.0 · 2026</span>
            </footer>
          </main>
        </div>

        {/* Mobile / Tablet M3 Expressive Bottom Navigation Bar */}
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-3 bottom-3 z-50 flex items-center justify-around gap-1 rounded-[28px] bg-surface/90 p-1.5 shadow-lifted ring-1 ring-borderSubtle/70 backdrop-blur-xl lg:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <motion.button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                aria-current={active ? "page" : undefined}
                whileTap={{ scale: 0.93 }}
                transition={M3_FAST_SPATIAL}
                className={cn(
                  "relative flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-2 text-[10px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand",
                  active ? "text-onBrand" : "text-inkSecondary"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-active-pill"
                    transition={SPRING}
                    className="absolute inset-0 rounded-2xl bg-brand shadow-pill"
                  />
                )}
                <span className="relative z-10 flex flex-col items-center gap-0.5">
                  <M3Icon name={item.icon} size={20} filled={active} />
                  <span>{item.short}</span>
                </span>
              </motion.button>
            );
          })}
        </nav>
      </div>
    </MotionConfig>
  );
}
