import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { InvoiceItemsTable } from './InvoiceItemsTable'

describe('InvoiceItemsTable', () => {
  const mockOnItemsChange = vi.fn()

  beforeEach(() => {
    mockOnItemsChange.mockClear()
  })

  it('renders empty state initially', () => {
    render(<InvoiceItemsTable onItemsChange={mockOnItemsChange} />)

    expect(screen.getByText(/no items added yet/i)).toBeInTheDocument()
    expect(screen.getByText(/click "add item" to start/i)).toBeInTheDocument()
  })

  it('renders add item button', () => {
    render(<InvoiceItemsTable onItemsChange={mockOnItemsChange} />)

    expect(screen.getByRole('button', { name: /add item/i })).toBeInTheDocument()
  })

  it('adds a new item when add button is clicked', () => {
    render(<InvoiceItemsTable onItemsChange={mockOnItemsChange} />)

    const addButton = screen.getByRole('button', { name: /add item/i })
    fireEvent.click(addButton)

    // Table should now be visible
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.queryByText(/no items added yet/i)).not.toBeInTheDocument()

    // Callback should be called with one item
    expect(mockOnItemsChange).toHaveBeenCalled()
    const items = mockOnItemsChange.mock.calls[0][0]
    expect(items).toHaveLength(1)
  })

  it('displays table headers when items exist', () => {
    render(<InvoiceItemsTable onItemsChange={mockOnItemsChange} />)

    fireEvent.click(screen.getByRole('button', { name: /add item/i }))

    expect(screen.getByText('Description')).toBeInTheDocument()
    expect(screen.getByText('HSN Code')).toBeInTheDocument()
    expect(screen.getByText('Qty')).toBeInTheDocument()
    expect(screen.getByText('Rate')).toBeInTheDocument()
    expect(screen.getByText('GST %')).toBeInTheDocument()
    expect(screen.getByText('Amount')).toBeInTheDocument()
    expect(screen.getByText('Tax')).toBeInTheDocument()
  })

  it('adds multiple items in order', () => {
    render(<InvoiceItemsTable onItemsChange={mockOnItemsChange} />)

    const addButton = screen.getByRole('button', { name: /add item/i })
    
    // Add 3 items
    fireEvent.click(addButton)
    fireEvent.click(addButton)
    fireEvent.click(addButton)

    // Should have 3 items
    const lastCall = mockOnItemsChange.mock.calls[mockOnItemsChange.mock.calls.length - 1][0]
    expect(lastCall).toHaveLength(3)
  })

  it('removes an item when remove button is clicked', async () => {
    render(<InvoiceItemsTable onItemsChange={mockOnItemsChange} />)

    // Add two items
    const addButton = screen.getByRole('button', { name: /add item/i })
    fireEvent.click(addButton)
    fireEvent.click(addButton)

    // Find and click the first remove button
    const removeButtons = screen.getAllByTitle('Remove item')
    fireEvent.click(removeButtons[0])

    await waitFor(() => {
      const lastCall = mockOnItemsChange.mock.calls[mockOnItemsChange.mock.calls.length - 1][0]
      expect(lastCall).toHaveLength(1)
    })
  })

  it('updates item when field is changed', async () => {
    render(<InvoiceItemsTable onItemsChange={mockOnItemsChange} />)

    fireEvent.click(screen.getByRole('button', { name: /add item/i }))

    // Find description input and change it
    const descriptionInput = screen.getByPlaceholderText('Item description')
    fireEvent.change(descriptionInput, { target: { value: 'Test Item' } })

    await waitFor(() => {
      const lastCall = mockOnItemsChange.mock.calls[mockOnItemsChange.mock.calls.length - 1][0]
      expect(lastCall[0].description).toBe('Test Item')
    })
  })

  it('auto-calculates amount when quantity and rate are entered', async () => {
    render(<InvoiceItemsTable onItemsChange={mockOnItemsChange} />)

    fireEvent.click(screen.getByRole('button', { name: /add item/i }))

    // Find quantity and rate inputs (both are spinbuttons)
    const spinbuttons = screen.getAllByRole('spinbutton')
    const quantityInput = spinbuttons[0] // First spinbutton is quantity
    const rateInput = spinbuttons[1] // Second spinbutton is rate

    fireEvent.change(quantityInput, { target: { value: '5' } })
    fireEvent.change(rateInput, { target: { value: '100' } })

    await waitFor(() => {
      const lastCall = mockOnItemsChange.mock.calls[mockOnItemsChange.mock.calls.length - 1][0]
      expect(lastCall[0].amount).toBe(500)
    })
  })
})
