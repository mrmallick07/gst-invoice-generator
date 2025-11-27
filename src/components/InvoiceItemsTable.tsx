import { useState } from 'react'
import { InvoiceItem } from '../types'
import { InvoiceItemRow } from './InvoiceItemRow'

interface InvoiceItemsTableProps {
  onItemsChange: (items: InvoiceItem[]) => void
}

export function InvoiceItemsTable({ onItemsChange }: InvoiceItemsTableProps) {
  const [items, setItems] = useState<InvoiceItem[]>([])

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: crypto.randomUUID(),
      description: '',
      hsnCode: '',
      quantity: 1,
      rate: 0,
      gstRate: 18,
      amount: 0,
      taxAmount: 0,
    }

    const updatedItems = [...items, newItem]
    setItems(updatedItems)
    onItemsChange(updatedItems)
  }

  const updateItem = (index: number, updatedItem: InvoiceItem) => {
    const updatedItems = items.map((item, i) => (i === index ? updatedItem : item))
    setItems(updatedItems)
    onItemsChange(updatedItems)
  }

  const removeItem = (index: number) => {
    const updatedItems = items.filter((_, i) => i !== index)
    setItems(updatedItems)
    onItemsChange(updatedItems)
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Invoice Items</h2>
        <button
          onClick={addItem}
          className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          + Add Item
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg">No items added yet</p>
          <p className="text-sm mt-2">Click "Add Item" to start adding invoice items</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                  Description
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                  HSN Code
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                  Qty
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                  Rate
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                  GST %
                </th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                  Amount
                </th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                  Tax
                </th>
                <th className="px-4 py-3 text-sm font-semibold text-gray-700"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <InvoiceItemRow
                  key={item.id}
                  item={item}
                  onUpdate={(updatedItem) => updateItem(index, updatedItem)}
                  onRemove={() => removeItem(index)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
