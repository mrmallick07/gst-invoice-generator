export class ValidationService {
  /**
   * Validates GSTIN format
   * GSTIN must be exactly 15 alphanumeric characters
   * @param gstin - The GSTIN string to validate
   * @returns true if valid, false otherwise
   */
  validateGSTIN(gstin: string): boolean {
    if (!gstin || gstin.length !== 15) {
      return false;
    }
    // Check if all characters are alphanumeric
    return /^[A-Z0-9]{15}$/i.test(gstin);
  }

  /**
   * Validates email format
   * @param email - The email string to validate
   * @returns true if valid, false otherwise
   */
  validateEmail(email: string): boolean {
    if (!email) {
      return false;
    }
    // Basic email validation: must have @ symbol with valid local and domain parts
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validates phone number format
   * Phone must contain exactly 10 digits
   * @param phone - The phone string to validate
   * @returns true if valid, false otherwise
   */
  validatePhone(phone: string): boolean {
    if (!phone) {
      return false;
    }
    // Remove all non-digit characters and check if exactly 10 digits remain
    const digits = phone.replace(/\D/g, '');
    return digits.length === 10;
  }

  /**
   * Validates HSN code format
   * HSN code must contain 6 to 8 digits
   * @param hsnCode - The HSN code string to validate
   * @returns true if valid, false otherwise
   */
  validateHSNCode(hsnCode: string): boolean {
    if (!hsnCode) {
      return false;
    }
    // Check if the string contains only digits and is 6-8 characters long
    const digits = hsnCode.replace(/\D/g, '');
    return digits.length >= 6 && digits.length <= 8 && digits === hsnCode;
  }

  /**
   * Validates that a number is positive (>= 0)
   * @param value - The number to validate
   * @returns true if valid, false otherwise
   */
  validatePositiveNumber(value: number): boolean {
    return typeof value === 'number' && !isNaN(value) && value >= 0;
  }

  /**
   * Validates that a number is greater than or equal to 1
   * @param value - The number to validate
   * @returns true if valid, false otherwise
   */
  validateQuantity(value: number): boolean {
    return typeof value === 'number' && !isNaN(value) && value >= 1;
  }
}

// Export a singleton instance
export const validationService = new ValidationService();
