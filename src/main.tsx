import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/app/index.css'
import App from '@/app/App'
import { RootErrorFallback } from '@/app/errors/RootErrorFallback'
import { AppProviders } from '@/app/providers'
import { applyEnvConfig } from '@/shared/config/env'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary'

applyEnvConfig()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Outermost: catches failures in the store, router or app shell too. */}
    <ErrorBoundary name="root" fallback={RootErrorFallback}>
      <AppProviders>
        <App />
      </AppProviders>
    </ErrorBoundary>
  </StrictMode>,
)
