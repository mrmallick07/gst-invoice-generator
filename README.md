# GST Invoice Generator

A professional web application for generating GST-compliant invoices for Indian freelancers and small businesses.

## Features

- 📝 Easy-to-use invoice creation forms
- 🤖 AI-powered HSN code suggestions
- 📄 Professional PDF generation
- 💾 Auto-save business information
- 📱 Responsive design for mobile and desktop
- ✅ GST-compliant calculations (CGST, SGST, IGST)

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **PDF Generation**: jsPDF
- **Testing**: Vitest + React Testing Library + fast-check
- **Build Tool**: Vite

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

## Project Structure

```
src/
├── components/      # React components
├── services/        # Business logic services
├── types/          # TypeScript type definitions
├── utils/          # Utility functions
├── __tests__/      # Test files
│   ├── properties/ # Property-based tests
│   └── integration/# Integration tests
└── test/           # Test setup
```

## Testing

The project uses a dual testing approach:

- **Unit Tests**: Vitest + React Testing Library
- **Property-Based Tests**: fast-check (100+ iterations per property)

Run tests:
```bash
npm test          # Run all tests
npm run test:ui   # Run tests with UI
```

## License

MIT
