# Design Document

## Overview

The GST Invoice Generator is a single-page React application that enables Indian freelancers and small businesses to create GST-compliant invoices with AI assistance. The application follows a component-based architecture with clear separation between UI components, business logic, and data persistence layers.

The system uses React with TypeScript for type safety, Tailwind CSS for responsive styling, jsPDF for PDF generation, and integrates with Anthropic's Claude API for AI-powered HSN code suggestions and description generation. Data persistence is handled through browser LocalStorage for the MVP phase.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     React Application                    │
├─────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Business   │  │    Client    │  │    Invoice   │  │
│  │     Form     │  │     Form     │  │  Items Table │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Calculations │  │  AI Service  │  │     PDF      │  │
│  │   Display    │  │  Integration │  │  Generator   │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
├─────────────────────────────────────────────────────────┤
│              Business Logic Layer                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  Validation  │  │ Calculation  │  │   Storage    │  │
│  │   Service    │  │   Service    │  │   Service    │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
├─────────────────────────────────────────────────────────┤
│                  Data Layer                              │
│  ┌──────────────┐  ┌──────────────┐                     │
│  │ LocalStorage │  │  Claude API  │                     │
│  └──────────────┘  └──────────────┘                     │
└─────────────────────────────────────────────────────────┘
```

### Component Structure

The application is organized into the following component hierarchy:

- **App**: Root component managing overall application state
  - **BusinessInfoForm**: Captures and displays business details
  - **ClientInfoForm**: Captures client details for each invoice
  - **InvoiceItemsTable**: Manages the list of invoice items
    - **InvoiceItemRow**: Individual item entry with AI assistance
  - **InvoiceCalculations**: Displays calculated totals and taxes
  - **PDFGenerator**: Handles PDF creation and download

## Components and Interfaces

### Data Models

#### BusinessInfo
```typescript
interface BusinessInfo {
  name: string;
  gstin: string;
  address: string;
  email: string;
  phone: string;
}
```

#### ClientInfo
```typescript
interface ClientInfo {
  name: string;
  gstin?: string;
  address: string;
  email?: string;
}
```

#### InvoiceItem
```typescript
interface InvoiceItem {
  id: string;
  description: string;
  hsnCode: string;
  quantity: number;
  rate: number;
  gstRate: number;
  amount: number;
  taxAmount: number;
}
```

#### Invoice
```typescript
interface Invoice {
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
```

### Service Interfaces

#### ValidationService
```typescript
interface ValidationService {
  validateGSTIN(gstin: string): boolean;
  validateEmail(email: string): boolean;
  validatePhone(phone: string): boolean;
  validateHSNCode(hsnCode: string): boolean;
  validatePositiveNumber(value: number): boolean;
}
```

#### CalculationService
```typescript
interface CalculationService {
  calculateItemAmount(quantity: number, rate: number): number;
  calculateTaxAmount(amount: number, gstRate: number): number;
  calculateSubtotal(items: InvoiceItem[]): number;
  calculateTaxes(subtotal: number, items: InvoiceItem[], isSameState: boolean): TaxBreakdown;
  calculateTotal(subtotal: number, taxes: TaxBreakdown): number;
  convertToWords(amount: number): string;
}

interface TaxBreakdown {
  cgst?: number;
  sgst?: number;
  igst?: number;
}
```

#### StorageService
```typescript
interface StorageService {
  saveBusinessInfo(info: BusinessInfo): void;
  loadBusinessInfo(): BusinessInfo | null;
  getNextInvoiceNumber(): number;
  incrementInvoiceNumber(): void;
}
```

#### AIService
```typescript
interface AIService {
  suggestHSNCode(description: string): Promise<string[]>;
  generateDescription(keywords: string): Promise<string>;
}
```

#### PDFService
```typescript
interface PDFService {
  generateInvoicePDF(invoice: Invoice): void;
}
```

## Data Models

### State Management

The application uses React's built-in state management with hooks:

- **useState**: For component-level state (form inputs, items list)
- **useEffect**: For side effects (loading from LocalStorage, AI API calls)
- **useCallback**: For memoized callback functions
- **useMemo**: For expensive calculations

### Data Flow

1. User enters business information → Validated → Saved to LocalStorage
2. User enters client information → Validated → Stored in component state
3. User adds invoice items → Validated → Calculations triggered → State updated
4. User requests PDF → Invoice object created → PDF generated → Download initiated

### LocalStorage Schema

```typescript
// Keys used in LocalStorage
const STORAGE_KEYS = {
  BUSINESS_INFO: 'gst_invoice_business_info',
  INVOICE_COUNTER: 'gst_invoice_counter'
};
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property 1: GSTIN validation correctness
*For any* string input, the GSTIN validation function should return true if and only if the input is exactly 15 alphanumeric characters.
**Validates: Requirements 1.2, 2.2**

### Property 2: Email validation correctness
*For any* string input, the email validation function should return true if and only if the input follows standard email format (contains @ symbol with valid local and domain parts).
**Validates: Requirements 1.4, 2.5**

### Property 3: Phone validation correctness
*For any* string input, the phone validation function should return true if and only if the input contains exactly 10 digits.
**Validates: Requirements 1.5**

### Property 4: HSN code validation correctness
*For any* string input, the HSN code validation function should return true if and only if the input contains 6 to 8 digits.
**Validates: Requirements 3.2**

### Property 5: Quantity validation correctness
*For any* numeric input, the quantity validation function should return true if and only if the input is greater than or equal to 1.
**Validates: Requirements 3.3**

### Property 6: Rate validation correctness
*For any* numeric input, the rate validation function should return true if and only if the input is greater than or equal to 0.
**Validates: Requirements 3.4**

### Property 7: Business info persistence round-trip
*For any* valid BusinessInfo object, saving it to LocalStorage and then loading it should return an equivalent BusinessInfo object with all fields preserved.
**Validates: Requirements 1.6, 1.7**

### Property 8: Item list order preservation
*For any* sequence of invoice items, adding them to the invoice in a specific order should maintain that exact order in the items list.
**Validates: Requirements 3.6**

### Property 9: Item amount calculation correctness
*For any* valid quantity and rate values, the calculated item amount should equal quantity multiplied by rate, rounded to 2 decimal places.
**Validates: Requirements 4.1, 4.9**

### Property 10: Tax amount calculation correctness
*For any* valid item amount and GST rate, the calculated tax amount should equal the item amount multiplied by the GST rate divided by 100, rounded to 2 decimal places.
**Validates: Requirements 4.2, 4.9**

### Property 11: Subtotal calculation correctness
*For any* list of invoice items, the calculated subtotal should equal the sum of all item amounts, rounded to 2 decimal places.
**Validates: Requirements 4.3, 4.9**

### Property 12: Same-state tax calculation correctness
*For any* invoice where business and client GSTINs indicate the same state (first 2 digits match), CGST and SGST should each equal half of the total tax amount, and IGST should be undefined.
**Validates: Requirements 4.4**

### Property 13: Inter-state tax calculation correctness
*For any* invoice where business and client GSTINs indicate different states (first 2 digits differ), IGST should equal the total tax amount, and CGST and SGST should be undefined.
**Validates: Requirements 4.5**

### Property 14: Total amount calculation correctness
*For any* invoice with calculated subtotal and taxes, the total amount should equal the subtotal plus all applicable taxes (CGST + SGST or IGST), rounded to 2 decimal places.
**Validates: Requirements 4.7, 4.9**

### Property 15: Number to words conversion correctness
*For any* valid monetary amount, the conversion to words should produce a grammatically correct Indian English representation of that number.
**Validates: Requirements 4.8**

### Property 16: PDF content completeness
*For any* valid invoice, the generated PDF should contain all required fields: business details (name, GSTIN, address, email, phone), client details (name, address, and GSTIN if provided), all item details (description, HSN code, quantity, rate, amount, tax amount), tax breakdown, total in numeric and word format, invoice number, and invoice date.
**Validates: Requirements 5.1, 5.2, 5.3, 5.5, 5.6, 5.7**

### Property 17: PDF tax breakdown correctness
*For any* invoice, the PDF should display CGST and SGST for same-state transactions, or IGST for inter-state transactions, matching the calculated tax values.
**Validates: Requirements 5.4**

### Property 18: Invoice number uniqueness and increment
*For any* sequence of invoice generations, each invoice number should be unique and increment sequentially (n, n+1, n+2, ...).
**Validates: Requirements 7.2**

### Property 19: Invoice counter persistence round-trip
*For any* invoice counter value, persisting it to LocalStorage and then retrieving it should return the same counter value.
**Validates: Requirements 7.3, 7.4**

### Property 20: Validation feedback immediacy
*For any* form field with validation rules, entering invalid data should immediately trigger validation and display appropriate error feedback.
**Validates: Requirements 8.3, 8.4**

### Property 21: AI service integration
*For any* item description or keyword input, the system should successfully call the AI service and handle both success and failure responses appropriately.
**Validates: Requirements 6.1, 6.4, 6.7**

### Property 22: Loading state display during async operations
*For any* asynchronous operation (AI calls, PDF generation), the system should display loading indicators while the operation is in progress.
**Validates: Requirements 6.6**

### Property 23: Form data persistence during navigation
*For any* partially filled form, navigating between form sections should preserve all entered data without loss.
**Validates: Requirements 9.3**

## Error Handling

### Validation Errors

The application implements comprehensive client-side validation with immediate feedback:

- **Field-level validation**: Each input field validates on blur and on change
- **Form-level validation**: Complete form validation before PDF generation
- **Error messages**: Clear, actionable messages displayed near the relevant field
- **Error states**: Visual indicators (red borders, error icons) for invalid fields

### API Errors

AI service integration includes robust error handling:

- **Network errors**: Caught and displayed with retry option
- **Timeout errors**: 5-second timeout with fallback to manual input
- **Rate limiting**: Graceful degradation with informative messages
- **Invalid responses**: Validation of AI responses before use

### Storage Errors

LocalStorage operations include error handling:

- **Quota exceeded**: Detect and notify user to clear old data
- **Access denied**: Fallback to session-only mode
- **Corrupted data**: Validation on load with reset option

### PDF Generation Errors

PDF generation includes error handling for:

- **Missing required data**: Validation before generation attempt
- **Generation failures**: Error messages with option to retry
- **Browser compatibility**: Feature detection with fallback messages

## Testing Strategy

The GST Invoice Generator will employ a dual testing approach combining unit tests and property-based tests to ensure comprehensive coverage and correctness.

### Unit Testing

Unit tests will be implemented using **Vitest** (React's recommended testing framework) and **React Testing Library** for component testing. Unit tests will focus on:

- **Specific examples**: Testing concrete scenarios with known inputs and expected outputs
- **Edge cases**: Empty inputs, boundary values (minimum/maximum quantities, rates), special characters
- **Error conditions**: Invalid GSTIN formats, malformed email addresses, negative numbers
- **Component integration**: Form submission flows, state updates, user interactions
- **UI behavior**: Button clicks, form validation triggers, loading state displays

Example unit test scenarios:
- Verify that entering "12345678901234A" as GSTIN passes validation
- Verify that entering "ABC" as GSTIN fails validation
- Verify that an empty invoice items list shows appropriate messaging
- Verify that clicking "Generate PDF" with incomplete data shows validation errors

### Property-Based Testing

Property-based tests will be implemented using **fast-check**, a property-based testing library for TypeScript/JavaScript. The system will configure each property test to run a minimum of **100 iterations** to ensure thorough coverage across the input space.

Each property-based test MUST:
- Be tagged with a comment explicitly referencing the correctness property from this design document
- Use the format: `// Feature: gst-invoice-generator, Property {number}: {property_text}`
- Implement exactly ONE correctness property per test
- Run at least 100 iterations with randomly generated inputs

Property tests will verify universal behaviors that should hold across all valid inputs:

- **Validation properties**: For any input string, validation functions return correct boolean results
- **Calculation properties**: For any valid numeric inputs, calculations produce mathematically correct results
- **Persistence properties**: For any valid data, round-trip through LocalStorage preserves all information
- **Invariant properties**: For any invoice state, certain invariants hold (e.g., total = subtotal + taxes)
- **Transformation properties**: For any invoice data, PDF generation includes all required fields

Example property test scenarios:
- For any 15-character alphanumeric string, GSTIN validation returns true
- For any quantity Q and rate R, item amount equals Q × R (rounded to 2 decimals)
- For any list of items, subtotal equals the sum of all item amounts
- For any BusinessInfo object, save-then-load returns equivalent object

### Test Organization

Tests will be organized as follows:
- Component tests: Co-located with components using `.test.tsx` suffix
- Service tests: Co-located with services using `.test.ts` suffix
- Property tests: Separate directory `src/__tests__/properties/` for property-based tests
- Integration tests: `src/__tests__/integration/` for end-to-end workflows

### Coverage Goals

- Unit test coverage: Minimum 80% code coverage
- Property test coverage: All 23 correctness properties must have corresponding property-based tests
- Critical path coverage: 100% coverage of invoice generation workflow

## Implementation Notes

### Technology Choices

1. **React + TypeScript**: Type safety reduces runtime errors and improves developer experience
2. **Tailwind CSS**: Utility-first CSS enables rapid UI development and consistent styling
3. **jsPDF**: Mature library for client-side PDF generation with good browser support
4. **fast-check**: Robust property-based testing library with TypeScript support
5. **Anthropic Claude API**: High-quality AI responses for HSN code suggestions and descriptions

### State Management Approach

The application uses React's built-in state management rather than external libraries (Redux, Zustand) because:
- The state is primarily form-based and component-local
- No complex state sharing between distant components
- LocalStorage provides persistence without need for complex state synchronization

### GSTIN State Detection

GSTIN format: First 2 digits represent the state code (01-37). The application will:
- Extract first 2 digits from business and client GSTINs
- Compare to determine same-state vs inter-state transaction
- Apply appropriate tax calculation (CGST+SGST vs IGST)

### Number to Words Conversion

The conversion will support Indian numbering system:
- Lakhs and crores notation
- Proper handling of decimals (paise)
- Example: 1,25,000.50 → "One Lakh Twenty Five Thousand Rupees and Fifty Paise Only"

### PDF Layout

The PDF will follow standard GST invoice format:
- Header: Business details and invoice metadata
- Client section: Client details
- Items table: Columns for S.No, Description, HSN, Qty, Rate, Amount, Tax, Total
- Footer: Tax breakdown, total amount, amount in words
- Professional styling with borders and proper spacing

### AI Integration

The AI service will:
- Use Anthropic's Claude API with appropriate prompts
- Include timeout handling (5 seconds)
- Cache recent suggestions to reduce API calls
- Provide fallback to manual input on any failure
- Rate limit requests to avoid quota issues

### Browser Compatibility

Target browsers:
- Chrome/Edge (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Mobile browsers (iOS Safari, Chrome Mobile)

LocalStorage is supported in all target browsers. PDF generation via jsPDF works in all modern browsers.
