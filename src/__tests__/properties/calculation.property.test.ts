import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import { CalculationService } from '../../services/CalculationService'
import { InvoiceItem } from '../../types'

const calculationService = new CalculationService()

describe('CalculationService Property Tests', () => {
  // Feature: gst-invoice-generator, Property 9: Item amount calculation correctness
  // Validates: Requirements 4.1, 4.9
  describe('Property 9: Item amount calculation correctness', () => {
    it('should calculate amount as quantity × rate, rounded to 2 decimals', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 10000 }),
          fc.double({ min: 0, max: 1000000, noNaN: true }),
          (quantity, rate) => {
            const result = calculationService.calculateItemAmount(quantity, rate)
            const expected = Math.round(quantity * rate * 100) / 100
            expect(result).toBe(expected)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should always return a number with at most 2 decimal places', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 10000 }),
          fc.double({ min: 0, max: 1000000, noNaN: true }),
          (quantity, rate) => {
            const result = calculationService.calculateItemAmount(quantity, rate)
            const decimalPlaces = (result.toString().split('.')[1] || '').length
            expect(decimalPlaces).toBeLessThanOrEqual(2)
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  // Feature: gst-invoice-generator, Property 10: Tax amount calculation correctness
  // Validates: Requirements 4.2, 4.9
  describe('Property 10: Tax amount calculation correctness', () => {
    it('should calculate tax as (amount × gstRate / 100), rounded to 2 decimals', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0, max: 1000000, noNaN: true }),
          fc.constantFrom(0, 5, 12, 18, 28),
          (amount, gstRate) => {
            const result = calculationService.calculateTaxAmount(amount, gstRate)
            const expected = Math.round((amount * gstRate / 100) * 100) / 100
            expect(result).toBe(expected)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should always return a number with at most 2 decimal places', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0, max: 1000000, noNaN: true }),
          fc.constantFrom(0, 5, 12, 18, 28),
          (amount, gstRate) => {
            const result = calculationService.calculateTaxAmount(amount, gstRate)
            const decimalPlaces = (result.toString().split('.')[1] || '').length
            expect(decimalPlaces).toBeLessThanOrEqual(2)
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  // Feature: gst-invoice-generator, Property 11: Subtotal calculation correctness
  // Validates: Requirements 4.3, 4.9
  describe('Property 11: Subtotal calculation correctness', () => {
    it('should calculate subtotal as sum of all item amounts', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              id: fc.uuid(),
              description: fc.string({ minLength: 1 }),
              hsnCode: fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 6, maxLength: 8 }).map(arr => arr.join('')),
              quantity: fc.integer({ min: 1, max: 1000 }),
              rate: fc.double({ min: 0, max: 10000, noNaN: true }),
              gstRate: fc.constantFrom(0, 5, 12, 18, 28),
              amount: fc.double({ min: 0, max: 1000000, noNaN: true }),
              taxAmount: fc.double({ min: 0, max: 100000, noNaN: true }),
            }),
            { minLength: 1, maxLength: 20 }
          ),
          (items: InvoiceItem[]) => {
            const result = calculationService.calculateSubtotal(items)
            const expected = Math.round(items.reduce((sum, item) => sum + item.amount, 0) * 100) / 100
            expect(result).toBe(expected)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return 0 for empty item list', () => {
      const result = calculationService.calculateSubtotal([])
      expect(result).toBe(0)
    })
  })

  // Feature: gst-invoice-generator, Property 12: Same-state tax calculation correctness
  // Validates: Requirements 4.4
  describe('Property 12: Same-state tax calculation correctness', () => {
    it('should split tax equally into CGST and SGST for same state', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              id: fc.uuid(),
              description: fc.string({ minLength: 1 }),
              hsnCode: fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 6, maxLength: 8 }).map(arr => arr.join('')),
              quantity: fc.integer({ min: 1, max: 1000 }),
              rate: fc.double({ min: 0, max: 10000, noNaN: true }),
              gstRate: fc.constantFrom(0, 5, 12, 18, 28),
              amount: fc.double({ min: 0, max: 1000000, noNaN: true }),
              taxAmount: fc.double({ min: 0, max: 100000, noNaN: true }),
            }),
            { minLength: 1, maxLength: 20 }
          ),
          (items: InvoiceItem[]) => {
            const taxes = calculationService.calculateTaxes(items, true)
            
            // Should have CGST and SGST, not IGST
            expect(taxes.cgst).toBeDefined()
            expect(taxes.sgst).toBeDefined()
            expect(taxes.igst).toBeUndefined()
            
            // Sum should equal total tax
            const totalTax = Math.round(items.reduce((sum, item) => sum + item.taxAmount, 0) * 100) / 100
            const calculatedTotal = Math.round(((taxes.cgst || 0) + (taxes.sgst || 0)) * 100) / 100
            expect(calculatedTotal).toBe(totalTax)
            
            // CGST and SGST should be approximately equal (within 0.01 due to rounding)
            const diff = Math.round(Math.abs((taxes.cgst || 0) - (taxes.sgst || 0)) * 100) / 100
            expect(diff).toBeLessThanOrEqual(0.01)
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  // Feature: gst-invoice-generator, Property 13: Inter-state tax calculation correctness
  // Validates: Requirements 4.5
  describe('Property 13: Inter-state tax calculation correctness', () => {
    it('should calculate IGST only for inter-state transactions', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              id: fc.uuid(),
              description: fc.string({ minLength: 1 }),
              hsnCode: fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 6, maxLength: 8 }).map(arr => arr.join('')),
              quantity: fc.integer({ min: 1, max: 1000 }),
              rate: fc.double({ min: 0, max: 10000, noNaN: true }),
              gstRate: fc.constantFrom(0, 5, 12, 18, 28),
              amount: fc.double({ min: 0, max: 1000000, noNaN: true }),
              taxAmount: fc.double({ min: 0, max: 100000, noNaN: true }),
            }),
            { minLength: 1, maxLength: 20 }
          ),
          (items: InvoiceItem[]) => {
            const taxes = calculationService.calculateTaxes(items, false)
            
            // Should have IGST, not CGST/SGST
            expect(taxes.igst).toBeDefined()
            expect(taxes.cgst).toBeUndefined()
            expect(taxes.sgst).toBeUndefined()
            
            // IGST should equal total tax
            const totalTax = Math.round(items.reduce((sum, item) => sum + item.taxAmount, 0) * 100) / 100
            expect(taxes.igst).toBe(totalTax)
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  // Feature: gst-invoice-generator, Property 14: Total amount calculation correctness
  // Validates: Requirements 4.7, 4.9
  describe('Property 14: Total amount calculation correctness', () => {
    it('should calculate total as subtotal + all taxes', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0, max: 1000000, noNaN: true }),
          fc.boolean(),
          (subtotal, isSameState) => {
            const taxAmount = subtotal * 0.18 // 18% tax
            const taxes = isSameState
              ? { cgst: taxAmount / 2, sgst: taxAmount / 2 }
              : { igst: taxAmount }
            
            const result = calculationService.calculateTotal(subtotal, taxes)
            const expected = Math.round((subtotal + taxAmount) * 100) / 100
            expect(result).toBe(expected)
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  // Feature: gst-invoice-generator, Property 15: Number to words conversion correctness
  // Validates: Requirements 4.8
  describe('Property 15: Number to words conversion correctness', () => {
    it('should convert numbers to grammatically correct Indian English', () => {
      // Test specific known values
      expect(calculationService.convertToWords(0)).toBe('Zero Rupees Only')
      expect(calculationService.convertToWords(1)).toBe('One Rupee Only')
      expect(calculationService.convertToWords(100)).toBe('One Hundred Rupees Only')
      expect(calculationService.convertToWords(1000)).toBe('One Thousand Rupees Only')
      expect(calculationService.convertToWords(100000)).toBe('One Lakh Rupees Only')
      expect(calculationService.convertToWords(10000000)).toBe('One Crore Rupees Only')
    })

    it('should handle decimal values (paise)', () => {
      expect(calculationService.convertToWords(1.50)).toBe('One Rupee and Fifty Paise Only')
      expect(calculationService.convertToWords(100.25)).toBe('One Hundred Rupees and Twenty Five Paise Only')
    })

    it('should always return a non-empty string', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0, max: 99999999, noNaN: true }),
          (amount) => {
            const result = calculationService.convertToWords(amount)
            expect(result.length).toBeGreaterThan(0)
            expect(result).toContain('Only')
          }
        ),
        { numRuns: 100 }
      )
    })
  })
})
