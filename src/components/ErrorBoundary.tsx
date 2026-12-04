import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Voltex ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'Something went wrong while syncing with Voltex Cloud.';
      if (this.state.message.includes('Missing or insufficient permissions')) {
        friendly = 'Access denied by security rules. Please sign in with the verified account.';
      } else if (this.state.message.includes('Quota exceeded')) {
        friendly = 'Daily database quota exceeded. Please try again tomorrow.';
      }
      return (
        <div className="min-h-screen w-full bg-surface text-on-surface flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-surface-container border border-outline rounded-md p-8 flex flex-col gap-4 text-center">
            <h1 className="font-title text-title-md text-on-surface">Session Sync Notice</h1>
            <p className="font-body text-body-md text-on-surface-variant">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="bg-primary text-on-primary font-label text-label-lg py-2.5 px-5 rounded hover:bg-primary-container transition-colors"
            >
              Reload Voltex
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
