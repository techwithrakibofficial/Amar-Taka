import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('Amar Taka shell', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });
  it('renders the English shell by default', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Amar Taka' })).toBeInTheDocument()
    expect(screen.getByText('Personal Income & Expense Manager')).toBeInTheDocument()
    expect(screen.getByText('Your account-ready ledger')).toBeInTheDocument()
  })

  it('switches to Bangla and back instantly', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /switch language/i }))
    expect(screen.getByRole('heading', { name: 'আমার টাকা' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /switch language/i }))
    expect(screen.getByRole('heading', { name: 'Amar Taka' })).toBeInTheDocument()
  })

  it('honours a stored Bangla language preference', () => {
    window.localStorage.setItem('amartaka.lang', 'bn')
    render(<App />)
    expect(screen.getByRole('heading', { name: 'আমার টাকা' })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('bn')
  })

  it('applies the smart-effects preference through the central controller', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(document.documentElement.dataset.effects).toBe('full')

    await user.click(screen.getByRole('button', { name: 'Settings' }))
    expect(
      await screen.findByRole('radiogroup', { name: 'Smart visual effects' }),
    ).toBeInTheDocument()

    await user.click(await screen.findByRole('radio', { name: /Off/ }))
    await waitFor(() => {
      expect(document.documentElement.dataset.effects).toBe('off')
    })
    expect(window.localStorage.getItem('amartaka.effects')).toBe('off')
  })

  it('exposes the primary navigation with five tabs', () => {
    render(<App />)
    const navigation = screen.getByRole('navigation', { name: 'Primary' })
    expect(navigation.querySelectorAll('button')).toHaveLength(5)
  })

  it('opens the profile directory tab', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Profile' }))
    expect(
      await screen.findByRole('heading', { name: 'Profile directory' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText(/guest/i).length).toBeGreaterThan(0)
  })
})
