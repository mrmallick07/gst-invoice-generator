import { useMemo } from 'react'
import { InvoiceItem } from '../types'
import { calculationService } from '../services/CalculationService'

interface InvoiceCalculationsProps {
  items: InvoiceItem[]
  businessGstin: string
  clientGstin?: string
}

export function InvoiceCalculations({ items, businessGstin, clientGstin }: InvoiceCalculationsProps) {
  const calculations = useMemo(() => {
    if (items.length === 0) {
      return {
        subtotal: 0,
        cgst: 0,
        sgst: 0,
        igst: 0,
        total: 0,
        totalInWords: 'Zero Rupees Only',
        isSameState: true,
      }
    }

    const subtotal = calculationService.calculateSubtotal(items)
    const isSameState = calculationService.isSameState(businessGstin, clientGstin)
    const taxes = calculationService.calculateTaxes(items, isSameState)
    const total = calculationService.calculateTotal(subtotal, taxes)
    const totalInWords = calculationService.convertToWords(total)

    return {
      subtotal,
      cgst: taxes.cgst,
      sgst: taxes.sgst,
      igst: taxes.igst,
      total,
      totalInWords,
      isSameState,
    }
  }, [items, businessGstin, clientGstin])

  if (items.length === 0) {
    return null
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Invoice Summary</h2>

      <div className="space-y-3">
        {/* Subtotal */}
        <div className="flex justify-between items-center text-lg">
          <span className="text-gray-700">Subtotal:</span>
          <span className="font-semibold">₹{calculations.subtotal.toFixed(2)}</span>
        </div>

        {/* Tax Breakdown */}
        {calculations.isSameState ? (
          <>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">CGST:</span>
              <span>₹{(calculations.cgst || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">SGST:</span>
              <span>₹{(calculations.sgst || 0).toFixed(2)}</span>
            </div>
          </>
        ) : (
          <div className="flex justify-between items-center">
            <span className="text-gray-600">IGST:</span>
            <span>₹{(calculations.igst || 0).toFixed(2)}</span>
          </div>
        )}

        {/* Divider */}
        <div className="border-t-2 border-gray-300 my-4"></div>

        {/* Total */}
        <div className="flex justify-between items-center text-xl font-bold">
          <span className="text-gray-800">Total:</span>
          <span className="text-primary-700">₹{calculations.total.toFixed(2)}</span>
        </div>

        {/* Total in Words */}
        <div className="mt-4 p-3 bg-gray-50 rounded">
          <p className="text-sm text-gray-600 mb-1">Amount in Words:</p>
          <p className="text-gray-800 font-medium">{calculations.totalInWords}</p>
        </div>

        {/* Tax Type Indicator */}
        <div className="mt-4 text-sm text-gray-500">
          {calculations.isSameState ? (
            <p>✓ Intra-state transaction (CGST + SGST applicable)</p>
          ) : (
            <p>✓ Inter-state transaction (IGST applicable)</p>
          )}
        </div>
      </div>
    </div>
  )
}
