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
        <div className="min-h-screen bg-[#F7F8FC] text-[#15172C] flex items-center justify-center p-6">
          <div className="max-w-md rounded-2xl border border-[#E7E9F1] bg-white p-8 text-center shadow-[0_20px_50px_-20px_rgba(21,23,44,0.12)]">
            <h1 className="font-display text-2xl font-semibold text-[#15172C]">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm text-[#64748B]">
              An unexpected display issue occurred. Reload the page to restore the portfolio.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#3478F6] px-5 py-2.5 text-sm font-semibold text-white hover:brightness-105 transition-all cursor-pointer"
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
