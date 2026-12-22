import { useHref } from 'react-router-dom'
import { useT } from '@/shared/i18n'
import { formatNight } from '@/shared/lib/format'

interface Props {
  guestHouseId: string
  guestHouseName: string
  date: string
}

/**
 * A link that opens WhatsApp with a message about this guest house and night,
 * including the shareable page URL. wa.me opens the WhatsApp app on phones and
 * WhatsApp Web on desktop; the person still chooses who to send it to.
 */
export function ShareOnWhatsApp({ guestHouseId, guestHouseName, date }: Props) {
  const t = useT()
  // Built from the selection, not the current location, so the link always matches what is on screen.
  // useHref adds the router's basename, in case the app is served from a sub-path.
  const href = useHref({ pathname: '/', search: `?${new URLSearchParams({ house: guestHouseId, night: date })}` })
  const pageUrl = new URL(href, window.location.origin).toString()
  const message = t('shareMessage', { guestHouse: guestHouseName, night: formatNight(date, t('locale')), url: pageUrl })

  return (
    <a
      href={`https://wa.me/?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-lg border border-emerald-700 px-3 py-1.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13"
        />
      </svg>
      {t('shareOnWhatsApp')} <span className="sr-only">{t('opensInNewTab')}</span>
    </a>
  )
}
