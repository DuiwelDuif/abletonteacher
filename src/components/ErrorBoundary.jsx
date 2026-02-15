import { Component } from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'
import './ErrorBoundary.css'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null, errorInfo: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    console.error('App error caught by boundary:', error, errorInfo)
    this.setState({ error, errorInfo })
    
    // Store error in localStorage for debugging
    try {
      const errorLog = {
        timestamp: new Date().toISOString(),
        error: error.toString(),
        stack: error.stack,
        componentStack: errorInfo.componentStack
      }
      localStorage.setItem('amp-teacher-last-error', JSON.stringify(errorLog))
    } catch (e) {
      // If localStorage fails, just log to console
      console.error('Could not store error log', e)
    }
  }

  handleReload = () => {
    window.location.reload()
  }

  handleClearData = () => {
    if (confirm('This will clear all your data and reload the app. Are you sure?')) {
      localStorage.clear()
      window.location.reload()
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div className="error-boundary-content">
            <div className="error-icon">
              <AlertCircle size={64} />
            </div>
            
            <h1>Oops! Something went wrong</h1>
            <p className="error-message">
              The app encountered an unexpected error. This has been logged for debugging.
            </p>

            <div className="error-actions">
              <button className="btn btn-primary" onClick={this.handleReload}>
                <RefreshCw size={20} />
                Reload App
              </button>
              <button className="btn btn-secondary" onClick={this.handleClearData}>
                Clear Data & Reload
              </button>
            </div>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="error-details">
                <summary>Technical Details (Development Only)</summary>
                <pre className="error-stack">
                  <strong>Error:</strong> {this.state.error.toString()}
                  {'\n\n'}
                  <strong>Stack:</strong>
                  {'\n'}
                  {this.state.error.stack}
                  {this.state.errorInfo && (
                    <>
                      {'\n\n'}
                      <strong>Component Stack:</strong>
                      {this.state.errorInfo.componentStack}
                    </>
                  )}
                </pre>
              </details>
            )}

            <p className="error-help-text">
              If this keeps happening, try exporting your data first, then clearing app data.
            </p>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
