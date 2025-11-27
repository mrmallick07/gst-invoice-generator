import jsPDF from 'jspdf'
import { Invoice } from '../types'

export class PDFService {
  generateInvoicePDF(invoice: Invoice): void {
    const doc = new jsPDF()
    let yPos = 20

    // Title
    doc.setFontSize(20)
    doc.text('TAX INVOICE', 105, yPos, { align: 'center' })
    yPos += 15

    // Invoice metadata
    doc.setFontSize(10)
    doc.text(`Invoice No: ${invoice.invoiceNumber}`, 20, yPos)
    doc.text(`Date: ${invoice.invoiceDate.toLocaleDateString()}`, 150, yPos)
    yPos += 10

    // Business Info
    doc.setFontSize(12)
    doc.text('From:', 20, yPos)
    yPos += 7
    doc.setFontSize(10)
    doc.text(invoice.businessInfo.name, 20, yPos)
    yPos += 5
    doc.text(`GSTIN: ${invoice.businessInfo.gstin}`, 20, yPos)
    yPos += 5
    const addressLines = doc.splitTextToSize(invoice.businessInfo.address, 80)
    doc.text(addressLines, 20, yPos)
    yPos += addressLines.length * 5
    doc.text(`Email: ${invoice.businessInfo.email}`, 20, yPos)
    yPos += 5
    doc.text(`Phone: ${invoice.businessInfo.phone}`, 20, yPos)
    yPos += 15

    // Client Info
    doc.setFontSize(12)
    doc.text('To:', 20, yPos)
    yPos += 7
    doc.setFontSize(10)
    doc.text(invoice.clientInfo.name, 20, yPos)
    yPos += 5
    if (invoice.clientInfo.gstin) {
      doc.text(`GSTIN: ${invoice.clientInfo.gstin}`, 20, yPos)
      yPos += 5
    }
    const clientAddressLines = doc.splitTextToSize(invoice.clientInfo.address, 80)
    doc.text(clientAddressLines, 20, yPos)
    yPos += clientAddressLines.length * 5
    if (invoice.clientInfo.email) {
      doc.text(`Email: ${invoice.clientInfo.email}`, 20, yPos)
      yPos += 5
    }
    yPos += 10

    // Items Table Header
    doc.setFontSize(9)
    doc.text('Description', 20, yPos)
    doc.text('HSN', 80, yPos)
    doc.text('Qty', 105, yPos)
    doc.text('Rate', 125, yPos)
    doc.text('Amount', 150, yPos)
    doc.text('Tax', 175, yPos)
    yPos += 5
    doc.line(20, yPos, 190, yPos)
    yPos += 5

    // Items
    invoice.items.forEach((item) => {
      doc.text(item.description.substring(0, 30), 20, yPos)
      doc.text(item.hsnCode, 80, yPos)
      doc.text(item.quantity.toString(), 105, yPos)
      doc.text(`₹${item.rate.toFixed(2)}`, 125, yPos)
      doc.text(`₹${item.amount.toFixed(2)}`, 150, yPos)
      doc.text(`₹${item.taxAmount.toFixed(2)}`, 175, yPos)
      yPos += 6
    })

    yPos += 5
    doc.line(20, yPos, 190, yPos)
    yPos += 7

    // Totals
    doc.setFontSize(10)
    doc.text('Subtotal:', 130, yPos)
    doc.text(`₹${invoice.subtotal.toFixed(2)}`, 175, yPos, { align: 'right' })
    yPos += 6

    if (invoice.cgst !== undefined && invoice.sgst !== undefined) {
      doc.text('CGST:', 130, yPos)
      doc.text(`₹${invoice.cgst.toFixed(2)}`, 175, yPos, { align: 'right' })
      yPos += 6
      doc.text('SGST:', 130, yPos)
      doc.text(`₹${invoice.sgst.toFixed(2)}`, 175, yPos, { align: 'right' })
      yPos += 6
    } else if (invoice.igst !== undefined) {
      doc.text('IGST:', 130, yPos)
      doc.text(`₹${invoice.igst.toFixed(2)}`, 175, yPos, { align: 'right' })
      yPos += 6
    }

    doc.setFontSize(12)
    doc.text('Total:', 130, yPos)
    doc.text(`₹${invoice.total.toFixed(2)}`, 175, yPos, { align: 'right' })
    yPos += 10

    // Total in words
    doc.setFontSize(9)
    const wordsLines = doc.splitTextToSize(`Amount in Words: ${invoice.totalInWords}`, 170)
    doc.text(wordsLines, 20, yPos)

    // Download
    doc.save(`Invoice-${invoice.invoiceNumber}.pdf`)
  }
}

export const pdfService = new PDFService()
