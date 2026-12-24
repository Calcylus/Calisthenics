import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(err) {
    console.error('UI ErrorBoundary caught:', err);
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="glass-card empty-box">
            <h3>Something went wrong in this panel</h3>
            <p className="muted-text">Your saved workout data is safe. Refresh the view to continue.</p>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => this.setState({ hasError: false })}
            >
              Try again
            </button>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
