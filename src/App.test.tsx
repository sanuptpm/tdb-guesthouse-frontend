import { screen } from '@testing-library/react'
import App from './App'
import { renderWithStore } from './test/render'

describe('App', () => {
  it('renders the app heading', () => {
    renderWithStore(<App />)
    expect(screen.getByRole('heading', { name: /tdb guest house booking/i })).toBeInTheDocument()
  })
})
