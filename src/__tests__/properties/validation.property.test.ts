import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import { ValidationService } from '../../services/ValidationService'

const validationService = new ValidationService()

describe('ValidationService Property Tests', () => {
  // Feature: gst-invoice-generator, Property 1: GSTIN validation correctness
  // Validates: Requirements 1.2, 2.2
  describe('Property 1: GSTIN validation correctness', () => {
    it('should return true for any 15-character alphanumeric string', () => {
      fc.assert(
        fc.property(
          fc.array(fc.constantFrom(...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('')), { minLength: 15, maxLength: 15 }).map(arr => arr.join('')),
          (gstin) => {
            const result = validationService.validateGSTIN(gstin)
            expect(result).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return false for strings that are not exactly 15 characters', () => {
      fc.assert(
        fc.property(
          fc.string().filter(s => s.length !== 15),
          (gstin) => {
            const result = validationService.validateGSTIN(gstin)
            expect(result).toBe(false)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return false for 15-character strings containing non-alphanumeric characters', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 15, maxLength: 15 }).filter(s => !/^[A-Z0-9]{15}$/i.test(s)),
          (gstin) => {
            const result = validationService.validateGSTIN(gstin)
            expect(result).toBe(false)
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  // Feature: gst-invoice-generator, Property 2: Email validation correctness
  // Validates: Requirements 1.4, 2.5
  describe('Property 2: Email validation correctness', () => {
    it('should return true for valid email formats', () => {
      fc.assert(
        fc.property(
          fc.emailAddress(),
          (email) => {
            const result = validationService.validateEmail(email)
            expect(result).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return false for strings without @ symbol', () => {
      fc.assert(
        fc.property(
          fc.string().filter(s => !s.includes('@')),
          (email) => {
            const result = validationService.validateEmail(email)
            expect(result).toBe(false)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return false for empty strings', () => {
      const result = validationService.validateEmail('')
      expect(result).toBe(false)
    })
  })

  // Feature: gst-invoice-generator, Property 3: Phone validation correctness
  // Validates: Requirements 1.5
  describe('Property 3: Phone validation correctness', () => {
    it('should return true for strings containing exactly 10 digits', () => {
      fc.assert(
        fc.property(
          fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 10, maxLength: 10 }).map(arr => arr.join('')),
          (phone) => {
            const result = validationService.validatePhone(phone)
            expect(result).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return true for 10 digits with formatting characters', () => {
      fc.assert(
        fc.property(
          fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 10, maxLength: 10 }).map(arr => arr.join('')),
          (digits) => {
            // Add some formatting like spaces or dashes
            const formatted = `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`
            const result = validationService.validatePhone(formatted)
            expect(result).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return false for strings without exactly 10 digits', () => {
      fc.assert(
        fc.property(
          fc.string().filter(s => {
            const digits = s.replace(/\D/g, '')
            return digits.length !== 10
          }),
          (phone) => {
            const result = validationService.validatePhone(phone)
            expect(result).toBe(false)
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  // Feature: gst-invoice-generator, Property 4: HSN code validation correctness
  // Validates: Requirements 3.2
  describe('Property 4: HSN code validation correctness', () => {
    it('should return true for strings containing 6 to 8 digits', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 6, max: 8 }).chain(length =>
            fc.array(fc.integer({ min: 0, max: 9 }), { minLength: length, maxLength: length }).map(arr => arr.join(''))
          ),
          (hsnCode) => {
            const result = validationService.validateHSNCode(hsnCode)
            expect(result).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return false for strings with less than 6 or more than 8 digits', () => {
      fc.assert(
        fc.property(
          fc.oneof(
            fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 0, maxLength: 5 }).map(arr => arr.join('')),
            fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 9, maxLength: 15 }).map(arr => arr.join(''))
          ),
          (hsnCode) => {
            const result = validationService.validateHSNCode(hsnCode)
            expect(result).toBe(false)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return false for strings containing non-digit characters', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 6, maxLength: 8 }).filter(s => /[^\d]/.test(s)),
          (hsnCode) => {
            const result = validationService.validateHSNCode(hsnCode)
            expect(result).toBe(false)
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  // Feature: gst-invoice-generator, Property 5: Quantity validation correctness
  // Validates: Requirements 3.3
  describe('Property 5: Quantity validation correctness', () => {
    it('should return true for numbers greater than or equal to 1', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 10000 }),
          (quantity) => {
            const result = validationService.validateQuantity(quantity)
            expect(result).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return false for numbers less than 1', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: -10000, max: 0 }),
          (quantity) => {
            const result = validationService.validateQuantity(quantity)
            expect(result).toBe(false)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return false for NaN', () => {
      const result = validationService.validateQuantity(NaN)
      expect(result).toBe(false)
    })
  })

  // Feature: gst-invoice-generator, Property 6: Rate validation correctness
  // Validates: Requirements 3.4
  describe('Property 6: Rate validation correctness', () => {
    it('should return true for numbers greater than or equal to 0', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0, max: 1000000, noNaN: true }),
          (rate) => {
            const result = validationService.validatePositiveNumber(rate)
            expect(result).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return false for negative numbers', () => {
      fc.assert(
        fc.property(
          fc.double({ min: -1000000, max: -0.01, noNaN: true }),
          (rate) => {
            const result = validationService.validatePositiveNumber(rate)
            expect(result).toBe(false)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return false for NaN', () => {
      const result = validationService.validatePositiveNumber(NaN)
      expect(result).toBe(false)
    })
  })
})
