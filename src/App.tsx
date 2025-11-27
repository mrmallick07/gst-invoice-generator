import { useState } from 'react'
import { BusinessInfo, ClientInfo, InvoiceItem } from './types'
import { BusinessInfoForm } from './components/BusinessInfoForm'
import { ClientInfoForm } from './components/ClientInfoForm'
import { InvoiceItemsTable } from './components/InvoiceItemsTable'
import { InvoiceCalculations } from './components/InvoiceCalculations'
import { storageService } from './services/StorageService'
import { pdfService } from './services/PDFService'

function App() {
  const [businessInfo, setBusinessInfo] = useState<BusinessInfo>({
    name: '',
    gstin: '',
    address: '',
    email: '',
    phone: '',
  })

  const [clientInfo, setClientInfo] = useState<ClientInfo>({
    name: '',
    address: '',
  })

  const [items, setItems] = useState<InvoiceItem[]>([])

  const handleGeneratePDF = () => {
    // Validate required fields
    if (!businessInfo.name || !businessInfo.gstin || !clientInfo.name || items.length === 0) {
      alert('Please fill in all required fields and add at least one item.')
      return
    }

    const invoiceNumber = storageService.getNextInvoiceNumber()
    const invoiceDate = new Date()

    // Calculate totals
    const subtotal = items.reduce((sum, item) => sum + item.amount, 0)
    const totalTax = items.reduce((sum, item) => sum + item.taxAmount, 0)
    const isSameState = !clientInfo.gstin || businessInfo.gstin.substring(0, 2) === clientInfo.gstin.substring(0, 2)

    // Import calculation service
    import('./services/CalculationService').then((module) => {
      const invoice = {
        invoiceNumber,
        invoiceDate,
        businessInfo,
        clientInfo,
        items,
        subtotal: Math.round(subtotal * 100) / 100,
        cgst: isSameState ? Math.round((totalTax / 2) * 100) / 100 : undefined,
        sgst: isSameState ? Math.round((totalTax / 2) * 100) / 100 : undefined,
        igst: !isSameState ? Math.round(totalTax * 100) / 100 : undefined,
        total: Math.round((subtotal + totalTax) * 100) / 100,
        totalInWords: module.calculationService.convertToWords(Math.round((subtotal + totalTax) * 100) / 100),
      }

      pdfService.generateInvoicePDF(invoice)
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-primary-700 mb-2">
            GST Invoice Generator
          </h1>
          <p className="text-gray-600">
            Professional GST-compliant invoices for Indian businesses
          </p>
        </header>

        <div className="space-y-6">
          <BusinessInfoForm onBusinessInfoChange={setBusinessInfo} />
          <ClientInfoForm onClientInfoChange={setClientInfo} />
          <InvoiceItemsTable onItemsChange={setItems} />
          <InvoiceCalculations
            items={items}
            businessGstin={businessInfo.gstin}
            clientGstin={clientInfo.gstin}
          />

          {items.length > 0 && (
            <div className="flex justify-end">
              <button
                onClick={handleGeneratePDF}
                className="px-8 py-3 bg-primary-600 text-white text-lg font-semibold rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-lg"
              >
                Generate PDF Invoice
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
