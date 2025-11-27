import { InvoiceItem, TaxBreakdown } from '../types';

export class CalculationService {
  /**
   * Calculates the item amount (quantity × rate)
   * @param quantity - The quantity of items
   * @param rate - The rate per unit
   * @returns The calculated amount, rounded to 2 decimal places
   */
  calculateItemAmount(quantity: number, rate: number): number {
    const amount = quantity * rate;
    return this.roundToTwoDecimals(amount);
  }

  /**
   * Calculates the tax amount for an item
   * @param amount - The item amount
   * @param gstRate - The GST rate percentage (e.g., 18 for 18%)
   * @returns The calculated tax amount, rounded to 2 decimal places
   */
  calculateTaxAmount(amount: number, gstRate: number): number {
    const taxAmount = (amount * gstRate) / 100;
    return this.roundToTwoDecimals(taxAmount);
  }

  /**
   * Calculates the subtotal of all items
   * @param items - Array of invoice items
   * @returns The subtotal, rounded to 2 decimal places
   */
  calculateSubtotal(items: InvoiceItem[]): number {
    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    return this.roundToTwoDecimals(subtotal);
  }

  /**
   * Calculates taxes based on state (same-state or inter-state)
   * @param items - Array of invoice items
   * @param isSameState - Whether business and client are in the same state
   * @returns Tax breakdown with CGST/SGST or IGST
   */
  calculateTaxes(
    items: InvoiceItem[],
    isSameState: boolean
  ): TaxBreakdown {
    // Calculate total tax from all items
    const totalTax = items.reduce((sum, item) => sum + item.taxAmount, 0);
    const roundedTotalTax = this.roundToTwoDecimals(totalTax);

    if (isSameState) {
      // Same state: Split into CGST and SGST (half each)
      const halfTax = this.roundToTwoDecimals(roundedTotalTax / 2);
      // To handle odd penny rounding, calculate second half as difference
      const cgst = halfTax;
      const sgst = this.roundToTwoDecimals(roundedTotalTax - halfTax);
      return {
        cgst,
        sgst,
      };
    } else {
      // Inter-state: IGST only
      return {
        igst: roundedTotalTax,
      };
    }
  }

  /**
   * Calculates the total amount (subtotal + taxes)
   * @param subtotal - The subtotal amount
   * @param taxes - The tax breakdown
   * @returns The total amount, rounded to 2 decimal places
   */
  calculateTotal(subtotal: number, taxes: TaxBreakdown): number {
    const taxTotal = (taxes.cgst || 0) + (taxes.sgst || 0) + (taxes.igst || 0);
    const total = subtotal + taxTotal;
    return this.roundToTwoDecimals(total);
  }

  /**
   * Converts a number to words in Indian numbering format
   * @param amount - The amount to convert
   * @returns The amount in words
   */
  convertToWords(amount: number): string {
    if (amount === 0) {
      return 'Zero Rupees Only';
    }

    // Split into rupees and paise
    const rupees = Math.floor(amount);
    const paise = Math.round((amount - rupees) * 100);

    let words = '';

    // Convert rupees to words
    if (rupees > 0) {
      words += this.numberToWords(rupees) + ' Rupee';
      if (rupees !== 1) {
        words += 's';
      }
    }

    // Convert paise to words
    if (paise > 0) {
      if (words) {
        words += ' and ';
      }
      words += this.numberToWords(paise) + ' Paise';
    }

    words += ' Only';
    return words;
  }

  /**
   * Extracts the state code from a GSTIN (first 2 digits)
   * @param gstin - The GSTIN string
   * @returns The state code, or null if invalid
   */
  extractStateCode(gstin: string): string | null {
    if (!gstin || gstin.length < 2) {
      return null;
    }
    return gstin.substring(0, 2);
  }

  /**
   * Determines if two GSTINs are from the same state
   * @param businessGstin - The business GSTIN
   * @param clientGstin - The client GSTIN (optional)
   * @returns true if same state, false otherwise
   */
  isSameState(businessGstin: string, clientGstin?: string): boolean {
    if (!clientGstin) {
      // If no client GSTIN, assume same state (CGST/SGST)
      return true;
    }

    const businessState = this.extractStateCode(businessGstin);
    const clientState = this.extractStateCode(clientGstin);

    if (!businessState || !clientState) {
      return true; // Default to same state if invalid
    }

    return businessState === clientState;
  }

  /**
   * Rounds a number to 2 decimal places
   * @param value - The value to round
   * @returns The rounded value
   */
  private roundToTwoDecimals(value: number): number {
    return Math.round(value * 100) / 100;
  }

  /**
   * Converts a number to words (Indian numbering system)
   * @param num - The number to convert
   * @returns The number in words
   */
  private numberToWords(num: number): string {
    if (num === 0) {
      return 'Zero';
    }

    const ones = [
      '',
      'One',
      'Two',
      'Three',
      'Four',
      'Five',
      'Six',
      'Seven',
      'Eight',
      'Nine',
    ];
    const teens = [
      'Ten',
      'Eleven',
      'Twelve',
      'Thirteen',
      'Fourteen',
      'Fifteen',
      'Sixteen',
      'Seventeen',
      'Eighteen',
      'Nineteen',
    ];
    const tens = [
      '',
      '',
      'Twenty',
      'Thirty',
      'Forty',
      'Fifty',
      'Sixty',
      'Seventy',
      'Eighty',
      'Ninety',
    ];

    const convertLessThanThousand = (n: number): string => {
      if (n === 0) return '';

      if (n < 10) {
        return ones[n];
      } else if (n < 20) {
        return teens[n - 10];
      } else if (n < 100) {
        const ten = Math.floor(n / 10);
        const one = n % 10;
        return tens[ten] + (one > 0 ? ' ' + ones[one] : '');
      } else {
        const hundred = Math.floor(n / 100);
        const remainder = n % 100;
        return (
          ones[hundred] +
          ' Hundred' +
          (remainder > 0 ? ' ' + convertLessThanThousand(remainder) : '')
        );
      }
    };

    // Indian numbering system: crores, lakhs, thousands, hundreds
    const crore = Math.floor(num / 10000000);
    const lakh = Math.floor((num % 10000000) / 100000);
    const thousand = Math.floor((num % 100000) / 1000);
    const remainder = num % 1000;

    let result = '';

    if (crore > 0) {
      result += convertLessThanThousand(crore) + ' Crore ';
    }

    if (lakh > 0) {
      result += convertLessThanThousand(lakh) + ' Lakh ';
    }

    if (thousand > 0) {
      result += convertLessThanThousand(thousand) + ' Thousand ';
    }

    if (remainder > 0) {
      result += convertLessThanThousand(remainder);
    }

    return result.trim();
  }
}

// Export a singleton instance
export const calculationService = new CalculationService();
