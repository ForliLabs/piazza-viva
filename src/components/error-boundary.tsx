"use client";

import { Component, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  fallback?: ReactNode;
};

type State = {
  hasError: boolean;
  error?: Error;
};

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("[ErrorBoundary]", error.message, errorInfo.componentStack);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="mx-auto max-w-xl px-6 py-16 text-center">
          <div className="mb-6 text-6xl">😔</div>
          <h2 className="text-xl font-semibold text-zinc-950">Qualcosa è andato storto</h2>
          <p className="mt-2 text-sm text-zinc-600">
            Si è verificato un errore imprevisto. Riprova o torna alla pagina precedente.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={() => this.setState({ hasError: false, error: undefined })}
              className="rounded-full bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              Riprova
            </button>
            <button
              onClick={() => window.history.back()}
              className="rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
            >
              Torna indietro
            </button>
          </div>
          {process.env.NODE_ENV === "development" && this.state.error && (
            <pre className="mt-8 overflow-auto rounded-xl bg-red-50 p-4 text-left text-xs text-red-800">
              {this.state.error.message}
              {"\n"}
              {this.state.error.stack}
            </pre>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
