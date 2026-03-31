# Event Web Scraper

A React-based web application for scraping and extracting event information from websites. Built with TypeScript, Vite, and Tailwind CSS.

## Features

- **Event Extraction**: Automatically detect and extract event information from web pages including:
  - Event title, description, and dates
  - Location and venue details
  - Pricing information
  - Categories and tags
  - Contact information and registration URLs
  - Event images

- **Smart Parsing**: Multiple extraction methods with confidence scoring:
  - Schema.org markup detection
  - Microdata and JSON-LD parsing
  - Heuristic-based event detection
  - Google Calendar export parsing

- **Interactive UI**:
  - Real-time event scraping with progress indicators
  - Filter and sort events by date, title, or category
  - Detailed event cards with expandable information
  - Export events to JSON/CSV formats

- **Configurable Options**:
  - Content type selection (text, links, images, metadata, events)
  - Adjustable content limits
  - Request timeout and retry settings
  - Custom proxy support

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS + PostCSS
- **Date Handling**: date-fns
- **Icons**: Lucide React
- **HTML Parsing**: node-html-parser
- **Testing**: Vitest + Testing Library

## Project Structure

```
Webscraper/
├── src/
│   ├── components/         # React components
│   │   ├── ui/            # Reusable UI components (Card, FormInput)
│   │   ├── WebScraper.tsx # Main scraper component
│   │   ├── EventResults.tsx # Event display and filtering
│   │   ├── ScrapeOptionsForm.tsx # Configuration form
│   │   ├── ScrapeResultTabs.tsx # Tabbed results view
│   │   ├── ErrorAlert.tsx # Error display
│   │   └── ProgressBar.tsx # Loading indicator
│   ├── scraper/           # Core scraping logic
│   │   ├── scrapeWebsite.ts # Main scraper function
│   │   └── scrapeWebsite.test.ts # Unit tests
│   ├── utils/             # Utility functions
│   │   ├── parseEvents.ts # Event extraction logic
│   │   ├── parse.ts       # HTML parsing utilities
│   │   ├── network.ts     # Network request handling
│   │   └── validators.ts  # Input validation
│   ├── types/             # TypeScript type definitions
│   │   └── index.ts       # All type interfaces
│   ├── App.tsx            # Root component
│   ├── main.tsx           # Application entry point
│   └── index.css          # Global styles
├── results/               # Exported scraping results (gitignored)
├── templates/             # Test HTML templates
├── public/                # Static assets
└── [config files]         # Build and tool configurations
```

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Run tests with coverage
npm test:coverage

# Preview production build
npm run preview

# Lint code
npm run lint
```

## Usage

1. **Enter URL**: Input the website URL you want to scrape for events
2. **Configure Options**: Adjust scraping options as needed
   - Select content types to extract
   - Set content limits
   - Configure request timeout and retries
3. **Scrape**: Click "Scrape Website" to begin extraction
4. **View Results**: Browse extracted events with filtering and sorting
5. **Export**: Download events as JSON or CSV

## Event Extraction

The scraper uses multiple strategies to extract events:

1. **Schema.org**: Looks for Event schema markup
2. **JSON-LD**: Parses embedded JSON-LD data
3. **Microdata**: Extracts microdata attributes
4. **Heuristic Detection**: Pattern-based event detection
5. **Google Calendar**: Parses Google Calendar export links

Each method provides a confidence score to indicate reliability.

## Configuration Files

- `tsconfig.json` - TypeScript configuration
- `vite.config.ts` - Vite build configuration
- `vitest.config.ts` - Test runner configuration
- `tailwind.config.js` - Tailwind CSS configuration
- `postcss.config.js` - PostCSS configuration
- `eslint.config.mjs` - ESLint linting rules

## Development

The project uses:
- **Hot Module Replacement (HMR)** for instant updates during development
- **TypeScript** for type safety and better developer experience
- **ESLint** for code quality and consistency
- **Vitest** for fast unit testing

## Browser Compatibility

This application runs entirely in the browser. Note:
- CORS restrictions may apply when scraping external websites
- Consider using a CORS proxy for production deployments
- Some dynamic content may require server-side rendering

## License

ISC

## Author

Internal Staff Solutions

---

*This is an internal tool for event data extraction and analysis.*
