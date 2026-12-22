import { screen } from '@testing-library/react'
import App from './App'
import { renderWithProviders } from '@/test/render'

describe('App', () => {
  it('renders the app heading', () => {
    renderWithProviders(<App />)
    expect(screen.getByRole('heading', { name: /tdb guest house booking/i })).toBeInTheDocument()
  })
})
