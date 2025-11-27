import { BusinessInfo } from '../types';

// LocalStorage keys
const STORAGE_KEYS = {
  BUSINESS_INFO: 'gst_invoice_business_info',
  INVOICE_COUNTER: 'gst_invoice_counter',
};

export class StorageService {
  /**
   * Saves business information to LocalStorage
   * @param info - The business information to save
   */
  saveBusinessInfo(info: BusinessInfo): void {
    try {
      const jsonString = JSON.stringify(info);
      localStorage.setItem(STORAGE_KEYS.BUSINESS_INFO, jsonString);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        throw new Error('Storage quota exceeded. Please clear old data.');
      } else if (error instanceof DOMException && error.name === 'SecurityError') {
        console.warn('LocalStorage access denied. Data will not be persisted.');
      } else {
        throw error;
      }
    }
  }

  /**
   * Loads business information from LocalStorage
   * @returns The saved business information, or null if not found
   */
  loadBusinessInfo(): BusinessInfo | null {
    try {
      const jsonString = localStorage.getItem(STORAGE_KEYS.BUSINESS_INFO);
      if (!jsonString) {
        return null;
      }
      const info = JSON.parse(jsonString) as BusinessInfo;
      // Validate that the loaded data has all required fields
      if (
        typeof info.name === 'string' &&
        typeof info.gstin === 'string' &&
        typeof info.address === 'string' &&
        typeof info.email === 'string' &&
        typeof info.phone === 'string'
      ) {
        return info;
      }
      // Data is corrupted, return null
      console.warn('Corrupted business info data in LocalStorage');
      return null;
    } catch (error) {
      console.error('Error loading business info:', error);
      return null;
    }
  }

  /**
   * Gets the next invoice number and increments the counter
   * @returns The next invoice number
   */
  getNextInvoiceNumber(): number {
    try {
      const counterString = localStorage.getItem(STORAGE_KEYS.INVOICE_COUNTER);
      const currentCounter = counterString ? parseInt(counterString, 10) : 0;
      
      // Validate the counter
      if (isNaN(currentCounter) || currentCounter < 0) {
        // Reset to 1 if corrupted
        this.setInvoiceCounter(1);
        return 1;
      }
      
      const nextNumber = currentCounter + 1;
      this.setInvoiceCounter(nextNumber);
      return nextNumber;
    } catch (error) {
      console.error('Error getting invoice number:', error);
      // Default to 1 if there's an error
      return 1;
    }
  }

  /**
   * Increments the invoice counter
   */
  incrementInvoiceNumber(): void {
    this.getNextInvoiceNumber();
  }

  /**
   * Sets the invoice counter to a specific value
   * @param value - The value to set the counter to
   */
  private setInvoiceCounter(value: number): void {
    try {
      localStorage.setItem(STORAGE_KEYS.INVOICE_COUNTER, value.toString());
    } catch (error) {
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        throw new Error('Storage quota exceeded. Please clear old data.');
      } else if (error instanceof DOMException && error.name === 'SecurityError') {
        console.warn('LocalStorage access denied. Invoice counter will not be persisted.');
      } else {
        throw error;
      }
    }
  }

  /**
   * Gets the current invoice counter value without incrementing
   * @returns The current counter value
   */
  getCurrentInvoiceNumber(): number {
    try {
      const counterString = localStorage.getItem(STORAGE_KEYS.INVOICE_COUNTER);
      const currentCounter = counterString ? parseInt(counterString, 10) : 0;
      
      if (isNaN(currentCounter) || currentCounter < 0) {
        return 0;
      }
      
      return currentCounter;
    } catch (error) {
      console.error('Error getting current invoice number:', error);
      return 0;
    }
  }

  /**
   * Clears all stored data
   */
  clearAll(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.BUSINESS_INFO);
      localStorage.removeItem(STORAGE_KEYS.INVOICE_COUNTER);
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  }
}

// Export a singleton instance
export const storageService = new StorageService();
