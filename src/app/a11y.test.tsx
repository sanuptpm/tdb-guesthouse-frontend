import { screen, waitFor, within } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import App from './App'
import { configureApi, SEED_PHONE } from '@/api'
import { upcomingNights } from '@/shared/lib/time'
import { formatNight } from '@/shared/lib/format'
import { renderWithProviders } from '@/test/render'

const tomorrow = upcomingNights(7)[1]

/** Press Tab until `element` has focus, proving it is reachable by keyboard. */
async function tabTo(user: UserEvent, element: HTMLElement, maxTabs = 30) {
  for (let i = 0; i < maxTabs && document.activeElement !== element; i++) await user.tab()
  expect(element).toHaveFocus()
}

const focused = () => document.activeElement as HTMLElement

describe('Keyboard-only booking flow', () => {
  it('pick guest house, night, room type, fill the form and book without a mouse', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />)
    // Pages are lazy-loaded: wait for the page before checking its controls.
    await waitFor(async () => expect(await screen.findByLabelText('Guest house')).toBeEnabled())

    // Guest house and night are native selects. In a browser the arrow keys change them;
    // jsdom has no keyboard support for <select>, so the option is chosen on the
    // element that Tab focused.
    await tabTo(user, screen.getByLabelText('Guest house'))
    await user.selectOptions(focused(), 'sannidhanam')
    await tabTo(user, screen.getByLabelText('Night'))
    await user.selectOptions(focused(), tomorrow)

    // Room type: Tab into the radio group, arrow key to the next room type.
    const dormitory = await screen.findByRole('radio', { name: /dormitory/i })
    await tabTo(user, dormitory)
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('radio', { name: /double room/i })).toBeChecked()

    // The form, field by field with Tab, then Enter to submit.
    await tabTo(user, screen.getByLabelText('Name'))
    await user.keyboard('Arjun Menon')
    await user.tab()
    expect(screen.getByLabelText('Phone number')).toHaveFocus()
    await user.keyboard('9123456789')
    await user.tab()
    expect(screen.getByLabelText('Number of rooms')).toHaveFocus()
    await user.keyboard('{Backspace}2{Enter}')

    // Focus lands on the confirmation, which is also in a live region.
    const confirmation = await screen.findByRole('heading', { name: /booking confirmed/i })
    expect(confirmation).toHaveFocus()
    expect(confirmation.closest('[role="status"]')).toHaveTextContent(/2 × Double Room at Sannidhanam/)
  })

  it('the skip link is the first stop and jumps to the main content', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />)
    await screen.findByLabelText('Guest house') // lazy-loaded page

    await user.tab()
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('an invalid form moves focus to the first field with an error', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />, { route: `/?house=sannidhanam&night=${tomorrow}` })
    await user.click(await screen.findByRole('radio', { name: /double room/i }))
    await user.type(screen.getByLabelText('Name'), 'Arjun Menon')

    await user.click(screen.getByRole('button', { name: 'Book' }))

    expect(screen.getByLabelText('Phone number')).toHaveFocus()
    expect(screen.getByLabelText('Phone number')).toHaveAccessibleDescription(/enter your phone number/i)
  })
})

describe('Screen reader announcements', () => {
  it('a failed booking is announced in an alert region', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />, { route: `/?house=sannidhanam&night=${tomorrow}` })
    await user.click(await screen.findByRole('radio', { name: /double room/i }))
    await user.type(screen.getByLabelText('Name'), 'Arjun Menon')
    await user.type(screen.getByLabelText('Phone number'), '9123456789')

    configureApi({ failureRate: 1, lostResponseShare: 0 })
    await user.click(screen.getByRole('button', { name: 'Book' }))

    await waitFor(() =>
      expect(screen.getAllByRole('alert').some((a) => /booking failed/i.test(a.textContent ?? ''))).toBe(true),
    )
  })
})

describe('English / Malayalam', () => {
  it('switching to Malayalam changes labels, buttons and date formatting', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />, { route: `/?house=sannidhanam&night=${tomorrow}` })
    await user.click(await screen.findByRole('radio', { name: /double room/i }))
    const englishNight = formatNight(tomorrow, 'en-IN')
    expect(screen.getByRole('option', { name: new RegExp(englishNight) })).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText(/Language/), 'ml')

    // Labels
    expect(screen.getByLabelText('ഗസ്റ്റ് ഹൗസ്')).toBeInTheDocument()
    expect(screen.getByLabelText('രാത്രി')).toBeInTheDocument()
    expect(screen.getByLabelText('പേര്')).toBeInTheDocument()
    expect(screen.getByLabelText('ഫോൺ നമ്പർ')).toBeInTheDocument()
    // Buttons and links
    expect(screen.getByRole('button', { name: 'ബുക്ക് ചെയ്യുക' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'എന്റെ ബുക്കിംഗുകൾ' })).toBeInTheDocument()
    // Dates follow the language
    const malayalamNight = formatNight(tomorrow, 'ml-IN')
    expect(malayalamNight).not.toBe(englishNight)
    expect(screen.getByRole('option', { name: new RegExp(malayalamNight) })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: new RegExp(englishNight) })).not.toBeInTheDocument()
    // The page language is set for screen readers
    expect(document.documentElement).toHaveAttribute('lang', 'ml')
  })

  it('remembers the choice on the next visit', async () => {
    const user = userEvent.setup()
    const first = renderWithProviders(<App />)
    await user.selectOptions(screen.getByLabelText(/Language/), 'ml')
    first.unmount()

    // A new visit: fresh store and page.
    renderWithProviders(<App />)
    expect(screen.getByLabelText(/Language/)).toHaveValue('ml')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('ടിഡിബി ഗസ്റ്റ് ഹൗസ് ബുക്കിംഗ്')
  })

  it('validation messages follow the language', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />, { route: `/?house=sannidhanam&night=${tomorrow}` })
    await user.selectOptions(screen.getByLabelText(/Language/), 'ml')
    await user.click(await screen.findByRole('radio', { name: /double room/i }))

    await user.click(screen.getByRole('button', { name: 'ബുക്ക് ചെയ്യുക' }))

    expect(screen.getByLabelText('പേര്')).toHaveAccessibleDescription('നിങ്ങളുടെ പേര് നൽകുക.')
  })
})

describe('Messages already on screen follow a language switch', () => {
  async function openForm(user: UserEvent) {
    renderWithProviders(<App />, { route: `/?house=sannidhanam&night=${tomorrow}` })
    await user.click(await screen.findByRole('radio', { name: /double room/i }))
  }

  it('validation errors', async () => {
    const user = userEvent.setup()
    await openForm(user)
    await user.click(screen.getByRole('button', { name: 'Book' }))
    expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('Enter your name.')

    await user.selectOptions(screen.getByLabelText(/Language/), 'ml')

    expect(screen.getByLabelText('പേര്')).toHaveAccessibleDescription('നിങ്ങളുടെ പേര് നൽകുക.')
    expect(screen.queryByText('Enter your name.')).not.toBeInTheDocument()
  })

  it('a failed booking', async () => {
    const user = userEvent.setup()
    await openForm(user)
    await user.type(screen.getByLabelText('Name'), 'Arjun Menon')
    await user.type(screen.getByLabelText('Phone number'), '9123456789')
    configureApi({ failureRate: 1, lostResponseShare: 0 })
    await user.click(screen.getByRole('button', { name: 'Book' }))
    expect(await screen.findByText(/booking failed\. network error/i)).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText(/Language/), 'ml')

    expect(screen.getByText(/ബുക്കിംഗ് പരാജയപ്പെട്ടു\. നെറ്റ്‌വർക്ക് പിശക്/)).toBeInTheDocument()
    expect(screen.queryByText(/booking failed/i)).not.toBeInTheDocument()
  })

  it('a failed cancellation', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />, { route: '/bookings' })
    await user.type(await screen.findByLabelText('Phone number'), SEED_PHONE)
    await user.click(screen.getByRole('button', { name: 'Show bookings' }))
    const upcoming = await screen.findByRole('article', { name: /^Ettumanoor Guest House/ })
    configureApi({ failureRate: 1 })
    await user.click(within(upcoming).getByRole('button', { name: 'Cancel booking' }))
    await user.click(within(upcoming).getByRole('button', { name: 'Yes, cancel' }))
    expect(await within(upcoming).findByText(/couldn't cancel this booking/i)).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText(/Language/), 'ml')

    expect(within(upcoming).getByText(/ഈ ബുക്കിംഗ് റദ്ദാക്കാനായില്ല/)).toBeInTheDocument()
    expect(within(upcoming).queryByText(/couldn't cancel/i)).not.toBeInTheDocument()
  })

  it('a validation error disappears once the field is fixed', async () => {
    const user = userEvent.setup()
    await openForm(user)
    await user.click(screen.getByRole('button', { name: 'Book' }))
    expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('Enter your name.')

    await user.type(screen.getByLabelText('Name'), 'Arjun Menon')

    expect(screen.getByLabelText('Name')).not.toHaveAccessibleDescription()
    expect(screen.getByLabelText('Name')).toHaveAttribute('aria-invalid', 'false')
  })
})

describe('Every form field has a label a screen reader announces', () => {
  it.each(['en', 'ml'] as const)('booking page and My bookings page (%s)', async (language) => {
    localStorage.setItem('tdb.language', language)
    const user = userEvent.setup()

    const booking = renderWithProviders(<App />, { route: `/?house=sannidhanam&night=${tomorrow}` })
    await user.click(await screen.findByRole('radio', { name: /double room/i }))
    const bookingFields = document.querySelectorAll('input, select')
    expect(bookingFields.length).toBeGreaterThanOrEqual(9) // language, house, night, 3 radios, 3 form fields
    bookingFields.forEach((field) => expect(field).toHaveAccessibleName())
    // Every text input also shows an example as a placeholder, in the chosen language.
    const textInputs = document.querySelectorAll('input:not([type="radio"])')
    expect(textInputs.length).toBe(3) // name, phone, rooms
    textInputs.forEach((field) => expect(field.getAttribute('placeholder')).toMatch(/\S/))
    expect(textInputs[0]).toHaveAttribute('placeholder', language === 'en' ? 'e.g. Arjun Menon' : 'ഉദാ. അർജുൻ മേനോൻ')
    booking.unmount()

    renderWithProviders(<App />, { route: '/bookings' })
    // The only text box on the page, found by role so it works in either language.
    await user.type(await screen.findByRole('textbox'), SEED_PHONE)
    const lookupFields = document.querySelectorAll('input, select')
    expect(lookupFields.length).toBe(2) // language, phone
    lookupFields.forEach((field) => expect(field).toHaveAccessibleName())
    expect(screen.getByRole('textbox')).toHaveAttribute(
      'placeholder',
      language === 'en' ? 'e.g. 98765 43210' : 'ഉദാ. 98765 43210',
    )
  })
})
