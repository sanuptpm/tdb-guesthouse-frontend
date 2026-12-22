import { Suspense } from 'react'
import { useLocation } from 'react-router-dom'
import { useLanguageEffects, useT } from '@/shared/i18n'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary'
import { Spinner } from '@/shared/ui/Spinner'
import { PageErrorFallback } from './errors/PageErrorFallback'
import { AppHeader } from './layout/AppHeader'
import { AppRoutes } from './routes'

/** The app shell: header, and the current page inside the main landmark. */
function App() {
  const t = useT()
  useLanguageEffects()
  const { pathname } = useLocation()
  return (
    <div className="min-h-screen">
      <AppHeader />
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-8">
        {/* A crash in one page shows a message instead of a blank screen; the header
            stays usable, and going to another page clears the error. */}
        <ErrorBoundary name="page" fallback={PageErrorFallback} resetKeys={[pathname]}>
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
