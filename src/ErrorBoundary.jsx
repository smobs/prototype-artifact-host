import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Playground crashed:', error, info);
  }

  reset = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      return (
        <div className="playground-error">
          <h2>This playground crashed.</h2>
          <pre>{String(this.state.error?.message ?? this.state.error)}</pre>
          <button type="button" onClick={this.reset}>Reset</button>
        </div>
      );
    }
    return this.props.children;
  }
}
