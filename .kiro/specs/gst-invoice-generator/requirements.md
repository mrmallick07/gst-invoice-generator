# Requirements Document

## Introduction

The GST Invoice Generator is a web application designed for Indian freelancers and small businesses to generate GST-compliant invoices quickly and professionally. The system addresses the need for India-specific invoicing solutions that are simple to use while maintaining compliance with GST regulations. The application provides AI-assisted features for HSN code suggestions and item descriptions, along with professional PDF generation capabilities.

## Glossary

- **GST**: Goods and Services Tax, India's indirect tax system
- **GSTIN**: GST Identification Number, a unique 15-character alphanumeric code
- **HSN Code**: Harmonized System of Nomenclature code, a 6-8 digit product classification code
- **CGST**: Central Goods and Services Tax, applied on intra-state transactions
- **SGST**: State Goods and Services Tax, applied on intra-state transactions
- **IGST**: Integrated Goods and Services Tax, applied on inter-state transactions
- **Invoice Generator**: The web application system being developed
- **Business User**: The freelancer or small business owner creating invoices
- **Client**: The recipient of the invoice

## Requirements

### Requirement 1

**User Story:** As a business user, I want to enter and save my business information, so that I can quickly generate invoices without re-entering my details each time.

#### Acceptance Criteria

1. WHEN a business user enters a business name, THEN the Invoice Generator SHALL accept and store text input of any length
2. WHEN a business user enters a GSTIN, THEN the Invoice Generator SHALL validate that the input is exactly 15 alphanumeric characters
3. WHEN a business user enters an address, THEN the Invoice Generator SHALL accept and store multi-line text input
4. WHEN a business user enters an email address, THEN the Invoice Generator SHALL validate that the input follows standard email format
5. WHEN a business user enters a phone number, THEN the Invoice Generator SHALL validate that the input contains exactly 10 digits
6. WHEN a business user saves business information, THEN the Invoice Generator SHALL persist the data to browser LocalStorage
7. WHEN a business user returns to the application, THEN the Invoice Generator SHALL retrieve and populate previously saved business information from LocalStorage

### Requirement 2

**User Story:** As a business user, I want to enter client information for each invoice, so that the invoice clearly identifies the recipient.

#### Acceptance Criteria

1. WHEN a business user enters a client name, THEN the Invoice Generator SHALL accept and store text input of any length
2. WHEN a business user enters a client GSTIN, THEN the Invoice Generator SHALL validate that the input is exactly 15 alphanumeric characters if provided
3. WHEN a business user leaves the client GSTIN field empty, THEN the Invoice Generator SHALL accept the invoice without client GSTIN
4. WHEN a business user enters a client address, THEN the Invoice Generator SHALL accept and store multi-line text input
5. WHEN a business user enters a client email address, THEN the Invoice Generator SHALL validate that the input follows standard email format if provided

### Requirement 3

**User Story:** As a business user, I want to add multiple items to an invoice with detailed information, so that the invoice clearly describes the goods or services provided.

#### Acceptance Criteria

1. WHEN a business user enters an item description, THEN the Invoice Generator SHALL accept and store text input describing the item
2. WHEN a business user enters an HSN code, THEN the Invoice Generator SHALL validate that the input contains 6 to 8 digits
3. WHEN a business user enters a quantity, THEN the Invoice Generator SHALL validate that the input is a number greater than or equal to 1
4. WHEN a business user enters a rate per unit, THEN the Invoice Generator SHALL validate that the input is a number greater than or equal to 0
5. WHEN a business user selects a GST rate, THEN the Invoice Generator SHALL provide options of 0%, 5%, 12%, 18%, and 28%
6. WHEN a business user adds multiple items, THEN the Invoice Generator SHALL maintain all items in an ordered list

### Requirement 4

**User Story:** As a business user, I want automatic calculation of amounts and taxes, so that I can ensure accuracy and save time.

#### Acceptance Criteria

1. WHEN a business user enters quantity and rate for an item, THEN the Invoice Generator SHALL calculate the item amount as quantity multiplied by rate
2. WHEN a business user selects a GST rate for an item, THEN the Invoice Generator SHALL calculate the tax amount based on the item amount and GST rate
3. WHEN multiple items are added, THEN the Invoice Generator SHALL calculate the subtotal as the sum of all item amounts
4. WHEN the business GSTIN and client GSTIN indicate same state, THEN the Invoice Generator SHALL calculate CGST and SGST as half of the total GST amount each
5. WHEN the business GSTIN and client GSTIN indicate different states, THEN the Invoice Generator SHALL calculate IGST as the total GST amount
6. WHEN the client GSTIN is not provided, THEN the Invoice Generator SHALL calculate CGST and SGST
7. WHEN all items and taxes are calculated, THEN the Invoice Generator SHALL calculate the total amount as subtotal plus all applicable taxes
8. WHEN the total amount is calculated, THEN the Invoice Generator SHALL convert the numeric total to words in Indian numbering format
9. WHEN any calculation is performed, THEN the Invoice Generator SHALL round all monetary values to 2 decimal places

### Requirement 5

**User Story:** As a business user, I want to generate a professional PDF invoice, so that I can share it with clients and maintain records.

#### Acceptance Criteria

1. WHEN a business user requests PDF generation, THEN the Invoice Generator SHALL create a document containing all business details
2. WHEN a PDF is generated, THEN the Invoice Generator SHALL include all client details in the document
3. WHEN a PDF is generated, THEN the Invoice Generator SHALL include an itemized table with descriptions, HSN codes, quantities, rates, amounts, and tax amounts
4. WHEN a PDF is generated, THEN the Invoice Generator SHALL include a tax breakdown showing CGST and SGST or IGST as applicable
5. WHEN a PDF is generated, THEN the Invoice Generator SHALL include the total amount in both numeric and word format
6. WHEN a PDF is generated, THEN the Invoice Generator SHALL include a unique invoice number
7. WHEN a PDF is generated, THEN the Invoice Generator SHALL include the invoice date
8. WHEN a PDF is generated, THEN the Invoice Generator SHALL apply professional formatting and layout
9. WHEN a PDF is created, THEN the Invoice Generator SHALL provide a download option to the business user

### Requirement 6

**User Story:** As a business user, I want AI assistance for HSN codes and item descriptions, so that I can create invoices faster with accurate information.

#### Acceptance Criteria

1. WHEN a business user types an item description, THEN the Invoice Generator SHALL send the description to the AI service
2. WHEN the AI service receives an item description, THEN the Invoice Generator SHALL receive HSN code suggestions within 3 seconds
3. WHEN HSN code suggestions are received, THEN the Invoice Generator SHALL display the suggestions to the business user
4. WHEN a business user requests description generation, THEN the Invoice Generator SHALL send the request to the AI service
5. WHEN the AI service generates a description, THEN the Invoice Generator SHALL receive and display the professional description within 3 seconds
6. WHEN AI features are processing, THEN the Invoice Generator SHALL display loading indicators to the business user
7. WHEN AI service requests fail, THEN the Invoice Generator SHALL display clear error messages and allow manual input

### Requirement 7

**User Story:** As a business user, I want automatic invoice numbering, so that I can maintain sequential records without manual tracking.

#### Acceptance Criteria

1. WHEN a business user creates the first invoice, THEN the Invoice Generator SHALL assign invoice number 1
2. WHEN a business user creates subsequent invoices, THEN the Invoice Generator SHALL increment the invoice number sequentially
3. WHEN invoice numbers are generated, THEN the Invoice Generator SHALL persist the current counter to LocalStorage
4. WHEN the application loads, THEN the Invoice Generator SHALL retrieve the last used invoice number from LocalStorage

### Requirement 8

**User Story:** As a business user, I want to use the application on any device, so that I can create invoices whether I'm at my desk or on the go.

#### Acceptance Criteria

1. WHEN a business user accesses the application on a mobile device, THEN the Invoice Generator SHALL display a responsive layout optimized for small screens
2. WHEN a business user accesses the application on a desktop device, THEN the Invoice Generator SHALL display a layout optimized for large screens
3. WHEN a business user interacts with form fields, THEN the Invoice Generator SHALL provide immediate validation feedback
4. WHEN a business user submits invalid data, THEN the Invoice Generator SHALL display clear error messages indicating what needs to be corrected
5. WHEN the application performs operations, THEN the Invoice Generator SHALL display loading states for any action taking more than 500 milliseconds

### Requirement 9

**User Story:** As a business user, I want to complete invoice creation quickly, so that I can focus on my core business activities.

#### Acceptance Criteria

1. WHEN a business user has saved business information and creates a new invoice, THEN the Invoice Generator SHALL allow complete invoice creation in under 2 minutes
2. WHEN a business user enters data in any field, THEN the Invoice Generator SHALL provide instant visual feedback
3. WHEN a business user navigates between form sections, THEN the Invoice Generator SHALL maintain entered data without loss
