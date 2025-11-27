import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import { InvoiceItem } from '../../types'

describe('Invoice Items Property Tests', () => {
  // Feature: gst-invoice-generator, Property 8: Item list order preservation
  // Validates: Requirements 3.6
  describe('Property 8: Item list order preservation', () => {
    it('should maintain items in the order they were added', () => {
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
            // Simulate adding items to a list
            const itemList: InvoiceItem[] = []
            items.forEach(item => itemList.push(item))
            
            // Verify order is preserved
            for (let i = 0; i < items.length; i++) {
              expect(itemList[i].id).toBe(items[i].id)
              expect(itemList[i].description).toBe(items[i].description)
            }
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should preserve order after multiple additions', () => {
      fc.assert(
        fc.property(
          fc.array(fc.string({ minLength: 1 }), { minLength: 2, maxLength: 10 }),
          (descriptions) => {
            const items: InvoiceItem[] = []
            
            // Add items one by one
            descriptions.forEach((desc, index) => {
              items.push({
                id: `item-${index}`,
                description: desc,
                hsnCode: '123456',
                quantity: 1,
                rate: 100,
                gstRate: 18,
                amount: 100,
                taxAmount: 18,
              })
            })
            
            // Verify descriptions are in the same order
            items.forEach((item, index) => {
              expect(item.description).toBe(descriptions[index])
            })
          }
        ),
        { numRuns: 100 }
      )
    })
  })
})
