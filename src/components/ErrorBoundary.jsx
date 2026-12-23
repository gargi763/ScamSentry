import { Component } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    }
  }

  componentDidCatch(error, info) {
    console.error('ScamSentry UI Error:', error, info)
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' })
    window.location.hash = '#/'
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="ss-card p-6 sm:p-8 max-w-xl mx-auto my-10 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-lg font-semibold text-slate-100">
              Something went wrong displaying this view
            </h2>
            <p className="text-xs font-mono text-rose-300/90 break-words">
              {this.state.message}
            </p>
          </div>
          <button
            type="button"
            onClick={this.handleReset}
            className="ss-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reload Dashboard
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
