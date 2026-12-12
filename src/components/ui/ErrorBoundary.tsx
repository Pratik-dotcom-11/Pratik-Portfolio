import {Component, type ErrorInfo, type ReactNode} from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {hasError: false};

  static getDerivedStateFromError(): State {
    return {hasError: true};
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Portfolio render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F7FA] text-[#171626] flex items-center justify-center p-6">
          <div className="max-w-md rounded-2xl border border-[#E8E5EE] bg-white p-8 text-center shadow-[0_24px_60px_-16px_rgba(23,22,38,0.16)]">
            <h1 className="font-display text-2xl font-semibold text-[#171626]">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm text-[#5F5D73]">
              An unexpected display issue occurred. Reload the page to restore the portfolio.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#D6336C] px-5 py-2.5 text-sm font-semibold text-white hover:brightness-105 transition-all cursor-pointer shadow-[0_10px_24px_-6px_rgba(100,85,232,0.34)]"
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
