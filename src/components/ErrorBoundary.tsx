import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('REET RIWAZ ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen reet-cream-canvas flex items-center justify-center p-6">
          <div className="max-w-md w-full reet-rose-card rounded-2xl p-8 text-center">
            <h1 className="font-serif-luxury text-3xl font-semibold text-[#261215] mb-3">
              REET RIWAZ
            </h1>
            <p className="text-sm text-[#3F2024] mb-6 leading-relaxed">
              Something went wrong while loading this view. Please refresh the page to continue browsing.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-sm font-medium hover:bg-[#43141A] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
