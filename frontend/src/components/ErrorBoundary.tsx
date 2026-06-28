/**
 * ErrorBoundary — catches unexpected render-time errors and shows a friendly
 * recovery screen instead of a blank page, so a single bad render never leaves
 * a teacher stranded in front of the class.
 */
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  override state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    // In production this is where you'd report to an error service.
    console.error('Unhandled UI error:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  override render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex h-full min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-6 text-center dark:bg-slate-950">
        <span className="text-6xl">😕</span>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
          Something went wrong
        </h1>
        <p className="max-w-md text-slate-500 dark:text-slate-400">
          The app hit an unexpected error. Please reload to continue your lesson.
        </p>
        <button type="button" onClick={this.handleReload} className="btn-primary">
          Reload App
        </button>
      </div>
    );
  }
}
