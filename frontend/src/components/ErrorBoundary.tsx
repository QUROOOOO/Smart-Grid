import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || "Unexpected rendering error" };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("GridPulse ErrorBoundary caught:", error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: "" });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[340px] flex-col items-center justify-center rounded-[28px] bg-surface p-8 text-center shadow-soft ring-1 ring-borderSubtle/60">
          <div className="grid h-12 w-12 place-items-center rounded-full bg-criticalContainer text-onCriticalContainer">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-ink">View Recovery</h2>
          <p className="mt-1 max-w-md text-xs text-inkMuted">{this.state.message}</p>
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-xs font-bold text-onBrand shadow-pill transition hover:opacity-90"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reload View
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
