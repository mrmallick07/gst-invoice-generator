import { InvoiceItem } from '../types'
import { validationService } from '../services/ValidationService'
import { calculationService } from '../services/CalculationService'

interface InvoiceItemRowProps {
  item: InvoiceItem
  onUpdate: (item: InvoiceItem) => void
  onRemove: () => void
}

const GST_RATES = [0, 5, 12, 18, 28]

export function InvoiceItemRow({ item, onUpdate, onRemove }: InvoiceItemRowProps) {
  const handleChange = (field: keyof InvoiceItem, value: string | number) => {
    const updated = { ...item, [field]: value }

    // Auto-calculate amount when quantity or rate changes
    if (field === 'quantity' || field === 'rate') {
      const quantity = field === 'quantity' ? Number(value) : item.quantity
      const rate = field === 'rate' ? Number(value) : item.rate
      updated.amount = calculationService.calculateItemAmount(quantity, rate)
      updated.taxAmount = calculationService.calculateTaxAmount(updated.amount, item.gstRate)
    }

    // Auto-calculate tax when GST rate changes
    if (field === 'gstRate') {
      updated.taxAmount = calculationService.calculateTaxAmount(item.amount, Number(value))
    }

    onUpdate(updated)
  }

  return (
    <tr className="border-b hover:bg-gray-50">
      {/* Description */}
      <td className="px-4 py-3">
        <input
          type="text"
          value={item.description}
          onChange={(e) => handleChange('description', e.target.value)}
          className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
          placeholder="Item description"
        />
      </td>

      {/* HSN Code */}
      <td className="px-4 py-3">
        <input
          type="text"
          value={item.hsnCode}
          onChange={(e) => handleChange('hsnCode', e.target.value)}
          maxLength={8}
          className={`w-24 px-2 py-1 border rounded focus:outline-none focus:ring-1 focus:ring-primary-500 ${
            item.hsnCode && !validationService.validateHSNCode(item.hsnCode)
              ? 'border-red-500'
              : 'border-gray-300'
          }`}
          placeholder="HSN"
        />
      </td>

      {/* Quantity */}
      <td className="px-4 py-3">
        <input
          type="number"
          value={item.quantity}
          onChange={(e) => handleChange('quantity', e.target.value)}
          min="1"
          className="w-20 px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
        />
      </td>

      {/* Rate */}
      <td className="px-4 py-3">
        <input
          type="number"
          value={item.rate}
          onChange={(e) => handleChange('rate', e.target.value)}
          min="0"
          step="0.01"
          className="w-24 px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
        />
      </td>

      {/* GST Rate */}
      <td className="px-4 py-3">
        <select
          value={item.gstRate}
          onChange={(e) => handleChange('gstRate', Number(e.target.value))}
          className="w-20 px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
        >
          {GST_RATES.map((rate) => (
            <option key={rate} value={rate}>
              {rate}%
            </option>
          ))}
        </select>
      </td>

      {/* Amount (Read-only) */}
      <td className="px-4 py-3 text-right">
        <span className="font-medium">₹{item.amount.toFixed(2)}</span>
      </td>

      {/* Tax Amount (Read-only) */}
      <td className="px-4 py-3 text-right">
        <span className="text-gray-600">₹{item.taxAmount.toFixed(2)}</span>
      </td>

      {/* Remove Button */}
      <td className="px-4 py-3">
        <button
          onClick={onRemove}
          className="text-red-600 hover:text-red-800 font-medium"
          title="Remove item"
        >
          ✕
        </button>
      </td>
    </tr>
  )
}
