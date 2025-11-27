# Implementation Plan

- [x] 1. Set up project structure and dependencies


  - Initialize React + TypeScript project with Vite
  - Install dependencies: Tailwind CSS, jsPDF, fast-check, vitest, @testing-library/react
  - Configure Tailwind CSS
  - Set up testing configuration for Vitest and fast-check
  - Create directory structure: components/, services/, types/, utils/
  - _Requirements: All_

- [x] 2. Implement core data types and validation service


  - Define TypeScript interfaces for BusinessInfo, ClientInfo, InvoiceItem, Invoice, TaxBreakdown
  - Implement ValidationService with methods for GSTIN, email, phone, HSN code, and numeric validation
  - _Requirements: 1.2, 1.4, 1.5, 2.2, 2.5, 3.2, 3.3, 3.4_

- [x] 2.1 Write property test for GSTIN validation


  - **Property 1: GSTIN validation correctness**
  - **Validates: Requirements 1.2, 2.2**

- [x] 2.2 Write property test for email validation


  - **Property 2: Email validation correctness**
  - **Validates: Requirements 1.4, 2.5**

- [x] 2.3 Write property test for phone validation


  - **Property 3: Phone validation correctness**
  - **Validates: Requirements 1.5**

- [x] 2.4 Write property test for HSN code validation

  - **Property 4: HSN code validation correctness**
  - **Validates: Requirements 3.2**

- [x] 2.5 Write property test for quantity validation

  - **Property 5: Quantity validation correctness**
  - **Validates: Requirements 3.3**

- [x] 2.6 Write property test for rate validation

  - **Property 6: Rate validation correctness**
  - **Validates: Requirements 3.4**

- [x] 3. Implement storage service



  - Create StorageService with methods to save/load BusinessInfo and manage invoice counter
  - Implement error handling for LocalStorage quota and access issues
  - _Requirements: 1.6, 1.7, 7.1, 7.2, 7.3, 7.4_

- [x] 3.1 Write property test for business info persistence


  - **Property 7: Business info persistence round-trip**
  - **Validates: Requirements 1.6, 1.7**

- [x] 3.2 Write property test for invoice counter persistence


  - **Property 19: Invoice counter persistence round-trip**
  - **Validates: Requirements 7.3, 7.4**

- [x] 4. Implement calculation service



  - Create CalculationService with methods for item amount, tax amount, subtotal, taxes, and total calculations
  - Implement number-to-words conversion for Indian numbering system
  - Implement GSTIN state code extraction and comparison logic
  - Ensure all monetary calculations round to 2 decimal places
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9_

- [x] 4.1 Write property test for item amount calculation


  - **Property 9: Item amount calculation correctness**
  - **Validates: Requirements 4.1, 4.9**

- [x] 4.2 Write property test for tax amount calculation

  - **Property 10: Tax amount calculation correctness**
  - **Validates: Requirements 4.2, 4.9**

- [x] 4.3 Write property test for subtotal calculation

  - **Property 11: Subtotal calculation correctness**
  - **Validates: Requirements 4.3, 4.9**

- [x] 4.4 Write property test for same-state tax calculation

  - **Property 12: Same-state tax calculation correctness**
  - **Validates: Requirements 4.4**

- [x] 4.5 Write property test for inter-state tax calculation

  - **Property 13: Inter-state tax calculation correctness**
  - **Validates: Requirements 4.5**

- [x] 4.6 Write property test for total amount calculation

  - **Property 14: Total amount calculation correctness**
  - **Validates: Requirements 4.7, 4.9**

- [x] 4.7 Write property test for number to words conversion

  - **Property 15: Number to words conversion correctness**
  - **Validates: Requirements 4.8**

- [x] 5. Create business information form component



  - Build BusinessInfoForm component with fields for name, GSTIN, address, email, phone
  - Integrate ValidationService for real-time field validation
  - Implement form state management with React hooks
  - Add visual feedback for validation errors
  - Integrate StorageService to auto-save and load business info
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 8.3, 8.4_






- [ ] 5.1 Write unit tests for BusinessInfoForm component
  - Test form rendering, validation feedback, and storage integration
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 8.3, 8.4_

- [ ] 6. Create client information form component
  - Build ClientInfoForm component with fields for name, GSTIN (optional), address, email (optional)





  - Integrate ValidationService for conditional validation
  - Implement form state management
  - Add visual feedback for validation errors
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 8.3, 8.4_

- [ ] 6.1 Write unit tests for ClientInfoForm component
  - Test form rendering, optional field handling, and validation
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_



- [x] 7. Create invoice items table component


  - Build InvoiceItemsTable component to manage list of items
  - Create InvoiceItemRow component for individual item entry
  - Implement fields: description, HSN code, quantity, rate, GST rate dropdown (0%, 5%, 12%, 18%, 28%)
  - Integrate ValidationService for item field validation
  - Implement auto-calculation of amount and tax amount using CalculationService
  - Add/remove item functionality
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 4.1, 4.2_

- [ ] 7.1 Write property test for item list order preservation
  - **Property 8: Item list order preservation**
  - **Validates: Requirements 3.6**

- [ ] 7.2 Write unit tests for InvoiceItemsTable component
  - Test item addition, removal, and order preservation
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

- [ ] 8. Implement AI service integration
  - Create AIService with methods for HSN code suggestions and description generation
  - Integrate with Anthropic Claude API
  - Implement timeout handling (5 seconds)
  - Add error handling and fallback to manual input
  - Implement loading state management
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7_

- [ ] 8.1 Write property test for AI service integration
  - **Property 21: AI service integration**
  - **Validates: Requirements 6.1, 6.4, 6.7**

- [ ] 8.2 Write property test for loading state display
  - **Property 22: Loading state display during async operations**
  - **Validates: Requirements 6.6**



- [ ] 8.3 Write unit tests for AIService
  - Test API calls, timeout handling, and error scenarios
  - _Requirements: 6.1, 6.4, 6.7_

- [ ] 9. Add AI features to invoice item row
  - Integrate AIService into InvoiceItemRow component
  - Add HSN code suggestion on description input
  - Add description generation button


  - Display loading indicators during AI operations

  - Handle and display AI service errors
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7_

- [ ] 9.1 Write unit tests for AI-enhanced InvoiceItemRow
  - Test AI suggestion display and error handling
  - _Requirements: 6.3, 6.6, 6.7_

- [ ] 10. Create invoice calculations display component
  - Build InvoiceCalculations component to display subtotal, taxes, and total
  - Integrate CalculationService for all calculations
  - Implement logic to determine same-state vs inter-state based on GSTINs
  - Display CGST+SGST or IGST based on transaction type
  - Display total amount in both numeric and word format
  - Update calculations reactively when items change
  - _Requirements: 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9_

- [ ] 10.1 Write unit tests for InvoiceCalculations component
  - Test calculation display and reactive updates
  - _Requirements: 4.3, 4.4, 4.5, 4.7, 4.8_

- [ ] 11. Implement PDF generation service
  - Create PDFService using jsPDF library


  - Design professional GST invoice template layout
  - Implement header section with business details and invoice metadata
  - Implement client details section
  - Implement itemized table with all item fields
  - Implement tax breakdown section
  - Implement footer with total amount in numeric and word format
  - Add proper styling, borders, and spacing
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9_

- [ ] 11.1 Write property test for PDF content completeness
  - **Property 16: PDF content completeness**
  - **Validates: Requirements 5.1, 5.2, 5.3, 5.5, 5.6, 5.7**

- [ ] 11.2 Write property test for PDF tax breakdown
  - **Property 17: PDF tax breakdown correctness**
  - **Validates: Requirements 5.4**

- [ ] 11.3 Write unit tests for PDFService
  - Test PDF generation with various invoice configurations
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

- [ ] 12. Create main app component and wire everything together
  - Build App component to orchestrate all form components
  - Implement state management for complete invoice data
  - Add "Generate PDF" button with validation
  - Integrate StorageService for invoice number generation
  - Integrate PDFService for PDF generation and download
  - Implement form data persistence during navigation
  - Add responsive layout with Tailwind CSS
  - _Requirements: 5.9, 7.1, 7.2, 8.1, 8.2, 9.1, 9.2, 9.3_

- [ ] 12.1 Write property test for invoice number uniqueness
  - **Property 18: Invoice number uniqueness and increment**
  - **Validates: Requirements 7.2**

- [ ] 12.2 Write property test for validation feedback
  - **Property 20: Validation feedback immediacy**
  - **Validates: Requirements 8.3, 8.4**

- [ ] 12.3 Write property test for form data persistence
  - **Property 23: Form data persistence during navigation**
  - **Validates: Requirements 9.3**

- [ ] 12.4 Write integration tests for complete invoice workflow
  - Test end-to-end flow from form entry to PDF generation
  - _Requirements: 9.1_

- [ ] 13. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
