import { Component, type ErrorInfo, type ReactNode } from 'react';
import {
  canReloadForStaleChunk,
  isStaleChunkError,
  reloadForStaleChunk,
} from '@/shared/lib/stale-chunk';
import { ErrorState } from './ErrorState';

export type ErrorBoundaryProps = {
  children: ReactNode;
  /** Custom UI instead of the default <ErrorState>. */
  fallback?: ReactNode;
};

type State = { hasError: boolean };

/** Catches render crashes below it so one broken widget doesn't blank the whole page. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // A release replaced a lazy component's file while this tab ran the old version.
    if (isStaleChunkError(error) && canReloadForStaleChunk()) return reloadForStaleChunk();
    console.error('ErrorBoundary caught an error', error, info.componentStack);
  }

  private reset = () => this.setState({ hasError: false });

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      this.props.fallback ?? (
        <ErrorState
          title="حدث خطأ غير متوقع"
          message="أعد المحاولة، وإن تكرر الخطأ حدّث الصفحة."
          onRetry={this.reset}
        />
      )
    );
  }
}
