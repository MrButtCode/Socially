import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return (
      <main className="loading-screen"><section className="page-placeholder">
        <h1>Something went wrong</h1><p>Reload Socially to try again.</p>
        <button className="primary" onClick={() => window.location.reload()}>Reload</button>
      </section></main>
    );
    return this.props.children;
  }
}
