import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BusinessInfoForm } from './BusinessInfoForm'
import { storageService } from '../services/StorageService'

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString()
    },
    removeItem: (key: string) => {
      delete store[key]
    },
    clear: () => {
      store = {}
    },
  }
})()

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true,
})

describe('BusinessInfoForm', () => {
  const mockOnBusinessInfoChange = vi.fn()

  beforeEach(() => {
    localStorageMock.clear()
    mockOnBusinessInfoChange.mockClear()
  })

  it('renders all form fields', () => {
    render(<BusinessInfoForm onBusinessInfoChange={mockOnBusinessInfoChange} />)

    expect(screen.getByLabelText(/business name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/gstin/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/address/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/phone/i)).toBeInTheDocument()
  })

  it('loads saved business info from storage on mount', () => {
    const savedInfo = {
      name: 'Test Business',
      gstin: '12ABCDE3456F7Z8',
      address: '123 Test St',
      email: 'test@example.com',
      phone: '1234567890',
    }

    storageService.saveBusinessInfo(savedInfo)

    render(<BusinessInfoForm onBusinessInfoChange={mockOnBusinessInfoChange} />)

    expect(screen.getByDisplayValue('Test Business')).toBeInTheDocument()
    expect(screen.getByDisplayValue('12ABCDE3456F7Z8')).toBeInTheDocument()
    expect(screen.getByDisplayValue('123 Test St')).toBeInTheDocument()
    expect(screen.getByDisplayValue('test@example.com')).toBeInTheDocument()
    expect(screen.getByDisplayValue('1234567890')).toBeInTheDocument()
  })

  it('shows validation error for invalid GSTIN', async () => {
    render(<BusinessInfoForm onBusinessInfoChange={mockOnBusinessInfoChange} />)

    const gstinInput = screen.getByLabelText(/gstin/i)
    fireEvent.change(gstinInput, { target: { value: 'INVALID' } })
    fireEvent.blur(gstinInput)

    await waitFor(() => {
      expect(screen.getByText(/GSTIN must be exactly 15 alphanumeric characters/i)).toBeInTheDocument()
    })
  })

  it('shows validation error for invalid email', async () => {
    render(<BusinessInfoForm onBusinessInfoChange={mockOnBusinessInfoChange} />)

    const emailInput = screen.getByLabelText(/email/i)
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } })
    fireEvent.blur(emailInput)

    await waitFor(() => {
      expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument()
    })
  })

  it('shows validation error for invalid phone', async () => {
    render(<BusinessInfoForm onBusinessInfoChange={mockOnBusinessInfoChange} />)

    const phoneInput = screen.getByLabelText(/phone/i)
    fireEvent.change(phoneInput, { target: { value: '123' } })
    fireEvent.blur(phoneInput)

    await waitFor(() => {
      expect(screen.getByText(/phone number must contain exactly 10 digits/i)).toBeInTheDocument()
    })
  })

  it('calls onBusinessInfoChange when fields are updated', () => {
    render(<BusinessInfoForm onBusinessInfoChange={mockOnBusinessInfoChange} />)

    const nameInput = screen.getByLabelText(/business name/i)
    fireEvent.change(nameInput, { target: { value: 'New Business' } })

    expect(mockOnBusinessInfoChange).toHaveBeenCalled()
    const lastCall = mockOnBusinessInfoChange.mock.calls[mockOnBusinessInfoChange.mock.calls.length - 1][0]
    expect(lastCall.name).toBe('New Business')
  })

  it('auto-saves business info to storage', async () => {
    render(<BusinessInfoForm onBusinessInfoChange={mockOnBusinessInfoChange} />)

    const nameInput = screen.getByLabelText(/business name/i)
    const gstinInput = screen.getByLabelText(/gstin/i)

    fireEvent.change(nameInput, { target: { value: 'Auto Save Test' } })
    fireEvent.change(gstinInput, { target: { value: '12ABCDE3456F7Z8' } })

    await waitFor(() => {
      const loaded = storageService.loadBusinessInfo()
      expect(loaded?.name).toBe('Auto Save Test')
      expect(loaded?.gstin).toBe('12ABCDE3456F7Z8')
    })
  })

  it('does not show validation errors before field is touched', () => {
    render(<BusinessInfoForm onBusinessInfoChange={mockOnBusinessInfoChange} />)

    const gstinInput = screen.getByLabelText(/gstin/i)
    fireEvent.change(gstinInput, { target: { value: 'INVALID' } })

    // Error should not appear until blur
    expect(screen.queryByText(/GSTIN must be exactly 15 alphanumeric characters/i)).not.toBeInTheDocument()
  })

  it('accepts valid GSTIN without showing error', async () => {
    render(<BusinessInfoForm onBusinessInfoChange={mockOnBusinessInfoChange} />)

    const gstinInput = screen.getByLabelText(/gstin/i)
    fireEvent.change(gstinInput, { target: { value: '12ABCDE3456F7Z8' } })
    fireEvent.blur(gstinInput)

    await waitFor(() => {
      expect(screen.queryByText(/GSTIN must be exactly 15 alphanumeric characters/i)).not.toBeInTheDocument()
    })
  })
})
