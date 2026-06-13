import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('React runtime error', error, info);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFFDF7] flex items-center justify-center px-4 text-[#24160c]">
          <div className="max-w-md rounded-2xl bg-white border border-[#8B4513]/10 p-6 text-center shadow-sm">
            <h1 className="text-xl font-black">Something went wrong</h1>
            <p className="mt-2 text-sm text-[#6f5a48]">
              The page could not render cleanly. Please try refreshing or go back home.
            </p>
            {this.state.error && (
              <details className="mt-3 text-left">
                <summary className="text-xs text-[#9a8c7f] cursor-pointer hover:text-[#6f5a48]">Error details</summary>
                <pre className="mt-2 text-xs text-red-600 bg-red-50 p-3 rounded-lg overflow-auto max-h-32">
                  {this.state.error.message}
                </pre>
              </details>
            )}
            <div className="flex gap-3 mt-5">
              <button
                onClick={this.handleReset}
                className="flex-1 rounded-full bg-white border-2 border-[#8B4513] px-5 py-3 text-sm font-bold text-[#8B4513] hover:bg-[#f8f0df]"
              >
                Try Again
              </button>
              <button
                onClick={() => { this.handleReset(); window.location.href = '/home'; }}
                className="flex-1 rounded-full bg-[#8B4513] px-5 py-3 text-sm font-bold text-white hover:bg-[#6f3610]"
              >
                Go Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
