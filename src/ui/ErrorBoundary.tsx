import { Component, type ReactNode } from 'react'

/** Last-resort screen if a bug stops rendering. Data stays on the device; reloading is safe. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    console.error('Human OS stopped rendering', error)
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col justify-center gap-3 px-6">
        <h1 className="text-title font-bold">Something went wrong</h1>
        <p className="text-section leading-[1.5] text-muted">Your data is still saved on this device. Reloading usually fixes it.</p>
        <button type="button" onClick={() => location.reload()} className="mt-2 h-12 rounded-button bg-pri text-body font-semibold text-on-pri">Reload</button>
      </main>
    )
  }
}
