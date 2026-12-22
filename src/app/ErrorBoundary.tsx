import { Component, type ErrorInfo, type ReactNode } from 'react'
import { useT } from '@/shared/i18n'

interface Props {
  children: ReactNode
}

interface State {
  failed: boolean
}

/** Catches render errors below it, so one broken page doesn't blank the whole app. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // In production this would go to an error-reporting service.
    console.error(error, info.componentStack)
  }

  render() {
    return this.state.failed ? <ErrorMessage /> : this.props.children
  }
}

function ErrorMessage() {
  const t = useT()
  return (
    <div role="alert" className="rounded-2xl border border-red-300 bg-red-50 p-6 text-red-900">
      <h2 className="text-lg font-bold">{t('pageCrashed')}</h2>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-3 rounded-lg bg-maroon-700 px-4 py-2 font-semibold text-white hover:bg-maroon-800"
      >
        {t('reloadPage')}
      </button>
    </div>
  )
}
