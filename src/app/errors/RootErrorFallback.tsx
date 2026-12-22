/**
 * Last resort, when the app shell itself fails (store, router, header). It may
 * not rely on anything that could have failed: no store, no i18next, no router.
 * So the text is fixed and in both languages, with inline styles.
 */
export function RootErrorFallback() {
  return (
    <div role="alert" style={{ maxWidth: '36rem', margin: '4rem auto', padding: '1.5rem', fontFamily: 'system-ui' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#741619' }}>Something went wrong.</h1>
      <p lang="ml" style={{ marginTop: '0.25rem', color: '#741619' }}>
        എന്തോ പിശക് സംഭവിച്ചു.
      </p>
      <p style={{ marginTop: '1rem' }}>Please reload the page. Your bookings are safe.</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        style={{
          marginTop: '1rem',
          padding: '0.5rem 1rem',
          borderRadius: '0.5rem',
          border: 'none',
          background: '#8f1d22',
          color: '#fff',
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        Reload / <span lang="ml">വീണ്ടും ലോഡ് ചെയ്യുക</span>
      </button>
    </div>
  )
}
