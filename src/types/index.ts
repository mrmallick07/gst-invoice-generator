export interface BusinessInfo {
  name: string;
  gstin: string;
  address: string;
  email: string;
  phone: string;
}

export interface ClientInfo {
  name: string;
  gstin?: string;
  address: string;
  email?: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  hsnCode: string;
  quantity: number;
  rate: number;
  gstRate: number;
  amount: number;
  taxAmount: number;
}

export interface TaxBreakdown {
  cgst?: number;
  sgst?: number;
  igst?: number;
}

export interface Invoice {
  invoiceNumber: number;
  invoiceDate: Date;
  businessInfo: BusinessInfo;
  clientInfo: ClientInfo;
  items: InvoiceItem[];
  subtotal: number;
  cgst?: number;
  sgst?: number;
  igst?: number;
  total: number;
  totalInWords: string;
}
