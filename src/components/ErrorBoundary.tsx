import { Component, type ReactNode } from 'react'

interface Props { children: ReactNode }
interface State { hasError: boolean; error?: Error }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }
  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }
  componentDidCatch(error: Error, info: unknown) {
    // eslint-disable-next-line no-console
    console.error('Render error:', error, info)
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 text-sm text-red-300">
          <div className="font-semibold mb-2">页面渲染异常</div>
          <pre className="whitespace-pre-wrap text-red-200/90">{String(this.state.error)}</pre>
        </div>
      )
    }
    return this.props.children
  }
}


