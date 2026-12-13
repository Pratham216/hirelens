import type React from "react";
import type { ReactNode } from "react";
import { Component } from "react";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import { captureError } from "@/hooks/feedback/use-analytics";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
    };
  }

  override componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    captureError(error, {
      componentStack: errorInfo.componentStack,
      errorBoundary: "ErrorBoundary",
      errorType: "react_component_error",
    });

    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  handleReset = (): void => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  override render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const showErrorDetails = import.meta.env.DEV && this.state.error !== null;

      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-surface-muted p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-white p-6 shadow-md">
            <div className="mb-4 flex items-center justify-center">
              <div className="rounded-full bg-danger-500/10 p-3">
                <span
                  aria-label="Error icon"
                  className="block h-6 w-6 shrink-0 text-danger-600"
                  role="img"
                >
                  <svg
                    fill="none"
                    height={24}
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    width={24}
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <title>Error icon</title>
                    <path
                      d="M12 9V13M12 17H12.01M10.29 3.86 1.82 18C1.64 18.3 1.55 18.65 1.55 19C1.55 19.35 1.64 19.7 1.82 20 2 20.3 2.26 20.55 2.56 20.73 2.86 20.91 3.2 21 3.55 21H20.45C20.8 21 21.14 20.91 21.44 20.73 21.74 20.55 22 20.3 22.18 20 22.36 19.7 22.45 19.35 22.45 19 22.45 18.65 22.36 18.3 22.18 18L13.71 3.86C13.53 3.56 13.27 3.31 12.97 3.13 12.67 2.95 12.33 2.86 11.99 2.86 11.65 2.86 11.31 2.95 11.01 3.13 10.71 3.31 10.45 3.56 10.27 3.86 10.27 3.86 10.27 3.86 10.29 3.86Z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                    />
                  </svg>
                </span>
              </div>
            </div>
            <h2 className="mb-2 text-center font-semibold text-fg text-xl">
              Something went wrong
            </h2>
            <p className="mb-4 text-center text-fg-muted text-sm">
              We're sorry, but something unexpected happened. Our team has been
              notified and is working on a fix.
            </p>
            {showErrorDetails ? (
              <div className="mb-4 rounded bg-surface-muted p-3">
                <p className="mb-1 font-semibold text-fg text-xs">
                  Error Details (Dev Only):
                </p>
                <p className="text-danger-600 text-xs">
                  {this.state.error?.message ?? ""}
                </p>
                {this.state.error?.stack ? (
                  <pre className="mt-2 max-h-32 overflow-auto text-fg-muted text-xs">
                    {this.state.error.stack}
                  </pre>
                ) : null}
              </div>
            ) : null}
            <div className="flex justify-center gap-3">
              <PrimaryButton onClick={this.handleReset} type="button">
                Try Again
              </PrimaryButton>
              <SecondaryButton
                onClick={() => {
                  window.location.href = "/";
                }}
                type="button"
              >
                Go Home
              </SecondaryButton>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}
