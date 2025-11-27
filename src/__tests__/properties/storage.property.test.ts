import { describe, it, expect, beforeEach } from 'vitest'
import * as fc from 'fast-check'
import { StorageService } from '../../services/StorageService'
import { BusinessInfo } from '../../types'

// Mock localStorage for testing
const localStorageMock = (() => {
  let store: Record<string, string> = {}

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString()
    },
    removeItem: (key: string) => {
      delete store[key]
    },
    clear: () => {
      store = {}
    },
  }
})()

// Replace global localStorage with mock
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true,
})

describe('StorageService Property Tests', () => {
  let storageService: StorageService

  beforeEach(() => {
    localStorageMock.clear()
    storageService = new StorageService()
  })

  // Feature: gst-invoice-generator, Property 7: Business info persistence round-trip
  // Validates: Requirements 1.6, 1.7
  describe('Property 7: Business info persistence round-trip', () => {
    it('should preserve all fields when saving and loading BusinessInfo', () => {
      fc.assert(
        fc.property(
          fc.record({
            name: fc.string({ minLength: 1 }),
            gstin: fc.array(fc.constantFrom(...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('')), { minLength: 15, maxLength: 15 }).map(arr => arr.join('')),
            address: fc.string({ minLength: 1 }),
            email: fc.emailAddress(),
            phone: fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 10, maxLength: 10 }).map(arr => arr.join('')),
          }),
          (businessInfo: BusinessInfo) => {
            // Save the business info
            storageService.saveBusinessInfo(businessInfo)
            
            // Load it back
            const loaded = storageService.loadBusinessInfo()
            
            // Verify all fields are preserved
            expect(loaded).not.toBeNull()
            expect(loaded?.name).toBe(businessInfo.name)
            expect(loaded?.gstin).toBe(businessInfo.gstin)
            expect(loaded?.address).toBe(businessInfo.address)
            expect(loaded?.email).toBe(businessInfo.email)
            expect(loaded?.phone).toBe(businessInfo.phone)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return null when no data is stored', () => {
      const loaded = storageService.loadBusinessInfo()
      expect(loaded).toBeNull()
    })

    it('should overwrite previous data when saving new BusinessInfo', () => {
      fc.assert(
        fc.property(
          fc.record({
            name: fc.string({ minLength: 1 }),
            gstin: fc.array(fc.constantFrom(...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('')), { minLength: 15, maxLength: 15 }).map(arr => arr.join('')),
            address: fc.string({ minLength: 1 }),
            email: fc.emailAddress(),
            phone: fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 10, maxLength: 10 }).map(arr => arr.join('')),
          }),
          fc.record({
            name: fc.string({ minLength: 1 }),
            gstin: fc.array(fc.constantFrom(...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('')), { minLength: 15, maxLength: 15 }).map(arr => arr.join('')),
            address: fc.string({ minLength: 1 }),
            email: fc.emailAddress(),
            phone: fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 10, maxLength: 10 }).map(arr => arr.join('')),
          }),
          (first: BusinessInfo, second: BusinessInfo) => {
            // Save first
            storageService.saveBusinessInfo(first)
            
            // Save second (should overwrite)
            storageService.saveBusinessInfo(second)
            
            // Load and verify it's the second one
            const loaded = storageService.loadBusinessInfo()
            expect(loaded).not.toBeNull()
            expect(loaded?.name).toBe(second.name)
            expect(loaded?.gstin).toBe(second.gstin)
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  // Feature: gst-invoice-generator, Property 19: Invoice counter persistence round-trip
  // Validates: Requirements 7.3, 7.4
  describe('Property 19: Invoice counter persistence round-trip', () => {
    it('should start at 1 for the first invoice', () => {
      const firstNumber = storageService.getNextInvoiceNumber()
      expect(firstNumber).toBe(1)
    })

    it('should increment sequentially', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 100 }),
          (count) => {
            localStorageMock.clear()
            const numbers: number[] = []
            
            for (let i = 0; i < count; i++) {
              numbers.push(storageService.getNextInvoiceNumber())
            }
            
            // Verify sequential increment
            for (let i = 0; i < numbers.length; i++) {
              expect(numbers[i]).toBe(i + 1)
            }
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should persist counter value across service instances', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 1000 }),
          (targetNumber) => {
            localStorageMock.clear()
            const service1 = new StorageService()
            
            // Generate invoices up to targetNumber
            for (let i = 0; i < targetNumber; i++) {
              service1.getNextInvoiceNumber()
            }
            
            // Create new service instance (simulating app reload)
            const service2 = new StorageService()
            const nextNumber = service2.getNextInvoiceNumber()
            
            // Should continue from where we left off
            expect(nextNumber).toBe(targetNumber + 1)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return current counter without incrementing', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 100 }),
          (count) => {
            localStorageMock.clear()
            
            // Generate some invoices
            for (let i = 0; i < count; i++) {
              storageService.getNextInvoiceNumber()
            }
            
            // Get current without incrementing
            const current = storageService.getCurrentInvoiceNumber()
            expect(current).toBe(count)
            
            // Verify it didn't increment
            const next = storageService.getNextInvoiceNumber()
            expect(next).toBe(count + 1)
          }
        ),
        { numRuns: 100 }
      )
    })
  })
})
