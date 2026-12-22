import { Suspense } from 'react'
import { useLanguageEffects, useT } from '@/shared/i18n'
import { Spinner } from '@/shared/ui/Spinner'
import { ErrorBoundary } from './ErrorBoundary'
import { AppHeader } from './layout/AppHeader'
import { AppRoutes } from './routes'

/** The app shell: header, and the current page inside the main landmark. */
function App() {
  const t = useT()
  useLanguageEffects()
  return (
    <div className="min-h-screen">
      <AppHeader />
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-8">
        {/* A crash in one page shows a message instead of a blank screen. */}
        <ErrorBoundary>
          {/* Pages are loaded on demand; this shows while a page's code downloads. */}
          <Suspense fallback={<Spinner label={t('loadingPage')} />}>
            <AppRoutes />
          </Suspense>
        </ErrorBoundary>
      </main>
    </div>
  )
}

export default App
