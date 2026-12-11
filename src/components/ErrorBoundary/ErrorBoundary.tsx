import './ErrorBoundary.css';
import { Component, type ReactNode, type ErrorInfo } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
  };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Error Boundary caught an error:', error, info);
  }

  private handleReset = (): void => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="error-boundary">
          <section className="error-boundary-card">
            <div className="error-boundary-icon" aria-hidden="true">
              !
            </div>
            <h1 className="error-boundary-title">Something went wrong</h1>
            <p className="error-boundary-description">
              An unexpected error occurred while rendering the weather dashboard. Please try again.
            </p>
            <button type="button" className="error-boundary-button" onClick={this.handleReset}>
              Try again
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
