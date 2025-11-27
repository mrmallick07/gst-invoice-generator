import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App'

describe('App', () => {
  it('renders the app title', () => {
    render(<App />)
    expect(screen.getByText('GST Invoice Generator')).toBeInTheDocument()
  })

  it('renders the app description', () => {
    render(<App />)
    expect(screen.getByText(/Professional GST-compliant invoices/i)).toBeInTheDocument()
  })
})
