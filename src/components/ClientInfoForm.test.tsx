import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { ClientInfoForm } from './ClientInfoForm'

describe('ClientInfoForm', () => {
  const mockOnClientInfoChange = vi.fn()

  beforeEach(() => {
    mockOnClientInfoChange.mockClear()
  })

  it('renders all form fields', () => {
    render(<ClientInfoForm onClientInfoChange={mockOnClientInfoChange} />)

    expect(screen.getByLabelText(/client name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/client gstin/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/client address/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/client email/i)).toBeInTheDocument()
  })

  it('marks optional fields correctly', () => {
    render(<ClientInfoForm onClientInfoChange={mockOnClientInfoChange} />)

    // GSTIN and Email should be marked as optional
    expect(screen.getByText(/client gstin/i).textContent).toContain('Optional')
    expect(screen.getByText(/client email/i).textContent).toContain('Optional')
  })

  it('shows validation error for empty required fields', async () => {
    render(<ClientInfoForm onClientInfoChange={mockOnClientInfoChange} />)

    const nameInput = screen.getByLabelText(/client name/i)
    fireEvent.blur(nameInput)

    await waitFor(() => {
      expect(screen.getByText(/client name is required/i)).toBeInTheDocument()
    })
  })

  it('accepts empty optional GSTIN field', async () => {
    render(<ClientInfoForm onClientInfoChange={mockOnClientInfoChange} />)

    const gstinInput = screen.getByLabelText(/client gstin/i)
    fireEvent.change(gstinInput, { target: { value: '' } })
    fireEvent.blur(gstinInput)

    await waitFor(() => {
      expect(screen.queryByText(/GSTIN must be exactly 15 alphanumeric characters/i)).not.toBeInTheDocument()
    })
  })

  it('validates GSTIN when provided', async () => {
    render(<ClientInfoForm onClientInfoChange={mockOnClientInfoChange} />)

    const gstinInput = screen.getByLabelText(/client gstin/i)
    fireEvent.change(gstinInput, { target: { value: 'INVALID' } })
    fireEvent.blur(gstinInput)

    await waitFor(() => {
      expect(screen.getByText(/GSTIN must be exactly 15 alphanumeric characters/i)).toBeInTheDocument()
    })
  })

  it('accepts empty optional email field', async () => {
    render(<ClientInfoForm onClientInfoChange={mockOnClientInfoChange} />)

    const emailInput = screen.getByLabelText(/client email/i)
    fireEvent.change(emailInput, { target: { value: '' } })
    fireEvent.blur(emailInput)

    await waitFor(() => {
      expect(screen.queryByText(/please enter a valid email address/i)).not.toBeInTheDocument()
    })
  })

  it('validates email when provided', async () => {
    render(<ClientInfoForm onClientInfoChange={mockOnClientInfoChange} />)

    const emailInput = screen.getByLabelText(/client email/i)
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } })
    fireEvent.blur(emailInput)

    await waitFor(() => {
      expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument()
    })
  })

  it('calls onClientInfoChange when fields are updated', () => {
    render(<ClientInfoForm onClientInfoChange={mockOnClientInfoChange} />)

    const nameInput = screen.getByLabelText(/client name/i)
    fireEvent.change(nameInput, { target: { value: 'Test Client' } })

    expect(mockOnClientInfoChange).toHaveBeenCalled()
    const lastCall = mockOnClientInfoChange.mock.calls[mockOnClientInfoChange.mock.calls.length - 1][0]
    expect(lastCall.name).toBe('Test Client')
  })

  it('accepts valid client information', async () => {
    render(<ClientInfoForm onClientInfoChange={mockOnClientInfoChange} />)

    const nameInput = screen.getByLabelText(/client name/i)
    const addressInput = screen.getByLabelText(/client address/i)

    fireEvent.change(nameInput, { target: { value: 'Valid Client' } })
    fireEvent.blur(nameInput)
    fireEvent.change(addressInput, { target: { value: '123 Client St' } })
    fireEvent.blur(addressInput)

    await waitFor(() => {
      expect(screen.queryByText(/is required/i)).not.toBeInTheDocument()
    })
  })
})
