import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { InvoiceCalculations } from './InvoiceCalculations'
import { InvoiceItem } from '../types'

describe('InvoiceCalculations', () => {
  const sampleItems: InvoiceItem[] = [
    {
      id: '1',
      description: 'Item 1',
      hsnCode: '123456',
      quantity: 2,
      rate: 100,
      gstRate: 18,
      amount: 200,
      taxAmount: 36,
    },
    {
      id: '2',
      description: 'Item 2',
      hsnCode: '789012',
      quantity: 1,
      rate: 300,
      gstRate: 18,
      amount: 300,
      taxAmount: 54,
    },
  ]

  it('renders nothing when no items', () => {
    const { container } = render(
      <InvoiceCalculations items={[]} businessGstin="27ABCDE1234F1Z5" />
    )
    expect(container.firstChild).toBeNull()
  })

  it('displays subtotal correctly', () => {
    render(
      <InvoiceCalculations
        items={sampleItems}
        businessGstin="27ABCDE1234F1Z5"
        clientGstin="27XYZAB5678G2W6"
      />
    )

    expect(screen.getByText(/subtotal:/i)).toBeInTheDocument()
    expect(screen.getByText('₹500.00')).toBeInTheDocument()
  })

  it('displays CGST and SGST for same-state transaction', () => {
    render(
      <InvoiceCalculations
        items={sampleItems}
        businessGstin="27ABCDE1234F1Z5"
        clientGstin="27XYZAB5678G2W6" // Same state code (27)
      />
    )

    expect(screen.getByText(/cgst:/i)).toBeInTheDocument()
    expect(screen.getByText(/sgst:/i)).toBeInTheDocument()
    expect(screen.queryByText(/igst:/i)).not.toBeInTheDocument()
    expect(screen.getByText(/intra-state transaction/i)).toBeInTheDocument()
  })

  it('displays IGST for inter-state transaction', () => {
    render(
      <InvoiceCalculations
        items={sampleItems}
        businessGstin="27ABCDE1234F1Z5"
        clientGstin="29XYZAB5678G2W6" // Different state code (29)
      />
    )

    expect(screen.getByText(/igst:/i)).toBeInTheDocument()
    expect(screen.queryByText(/cgst:/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/sgst:/i)).not.toBeInTheDocument()
    expect(screen.getByText(/inter-state transaction/i)).toBeInTheDocument()
  })

  it('displays CGST and SGST when client GSTIN is not provided', () => {
    render(
      <InvoiceCalculations
        items={sampleItems}
        businessGstin="27ABCDE1234F1Z5"
      />
    )

    expect(screen.getByText(/cgst:/i)).toBeInTheDocument()
    expect(screen.getByText(/sgst:/i)).toBeInTheDocument()
    expect(screen.queryByText(/igst:/i)).not.toBeInTheDocument()
  })

  it('displays total amount', () => {
    render(
      <InvoiceCalculations
        items={sampleItems}
        businessGstin="27ABCDE1234F1Z5"
        clientGstin="27XYZAB5678G2W6"
      />
    )

    expect(screen.getByText(/^total:$/i)).toBeInTheDocument()
    // Total should be 500 + 90 (tax) = 590
    expect(screen.getByText('₹590.00')).toBeInTheDocument()
  })

  it('displays total in words', () => {
    render(
      <InvoiceCalculations
        items={sampleItems}
        businessGstin="27ABCDE1234F1Z5"
        clientGstin="27XYZAB5678G2W6"
      />
    )

    expect(screen.getByText(/amount in words:/i)).toBeInTheDocument()
    expect(screen.getByText(/five hundred ninety rupees only/i)).toBeInTheDocument()
  })

  it('updates calculations when items change', () => {
    const { rerender } = render(
      <InvoiceCalculations
        items={[sampleItems[0]]}
        businessGstin="27ABCDE1234F1Z5"
        clientGstin="27XYZAB5678G2W6"
      />
    )

    // Initial total: 200 + 36 = 236
    expect(screen.getByText('₹236.00')).toBeInTheDocument()

    // Update with both items
    rerender(
      <InvoiceCalculations
        items={sampleItems}
        businessGstin="27ABCDE1234F1Z5"
        clientGstin="27XYZAB5678G2W6"
      />
    )

    // New total: 500 + 90 = 590
    expect(screen.getByText('₹590.00')).toBeInTheDocument()
  })
})
