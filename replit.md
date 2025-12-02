# BoS App - Budget Optimization Solution

## Overview

BoS App (Budget Optimization Solution) by OBY Creations is an AI-powered decision-making companion focused on Nova Scotia that answers the critical question: "Can I actually afford to live in Nova Scotia?" Designed for newcomers, renters, homebuyers, and people relocating within Maritime communities, it provides personalized, real-time affordability insights for Nova Scotia regions that replace outdated stats and word-of-mouth with clear, customized cost breakdowns tailored to unique lifestyles and budgets.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens
- **State Management**: TanStack Query for server state management
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite for fast development and optimized builds

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **API Design**: RESTful endpoints with JSON responses
- **Development**: Hot reload with Vite middleware integration

### Data Storage Solutions
- **Primary Database**: PostgreSQL via Neon Database (active)
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Storage Implementation**: DatabaseStorage class with persistent data

## Key Components

### Database Schema
Two main entities define the application's data model:

1. **Assessments Table**: Stores user preferences and requirements
   - Budget constraints (monthly budget)
   - Housing intent (rent or buy)
   - Down payment availability (for buyers)
   - Location preferences (destination province)
   - Household information (size, type)
   - Housing preferences (accommodation type, priorities)
   - Transportation needs (method, budget)
   - Lifestyle preferences and proximity requirements

2. **Neighborhoods Table**: Contains detailed neighborhood information
   - Basic information (name, description, province, region)
   - Cost breakdown (rent, purchase prices, transport, groceries, utilities)
   - Homeowner costs (property tax, home insurance)
   - Lifestyle characteristics and amenities
   - Safety and walkability ratings
   - Visual representation (image URLs)
   - Transit availability (local bus, community shuttle, intercity bus)
   - Services: hospitals, restaurants, universities, English schools, French-Acadian schools, French-Immersion schools, walk-in clinics, grocery stores

### Core Features
- **Multi-step Assessment Form**: Progressive data collection with validation and data persistence for editing
- **Smart Recommendation Engine**: Algorithm-based neighborhood matching with dual rent/buy support
- **Real-time Market Data Integration**: Web scraping from Kijiji, Rentals.ca, and grocery store flyers for live pricing
- **Intelligent Budget Analysis**: AI-powered warnings and recommendations based on actual market conditions
- **Advanced Filtering System**: Budget-based filtering, transit access prioritization, and sorting options
- **Real-time Neighborhood Comparisons**: Side-by-side comparison of up to 3 neighborhoods
- **Live Market Intelligence**: Fresh data from rental sites and grocery stores updated within 24 hours
- **Results Dashboard**: Interactive dashboard with budget impact indicators and service access ratings
- **Cost Analysis**: Comprehensive breakdown using real-world pricing data for renters and buyers
- **Transit & Services Access**: Detailed scoring of walkability, safety, and proximity to essential services
- **Multilingual Support**: Complete interface translation in English, French, and Spanish with persistent language preferences
- **Responsive Design**: Mobile-first approach with desktop optimization

### User Interface Components
- **Welcome Section**: Onboarding and feature introduction
- **Assessment Form**: Six-step wizard with progress tracking
- **Results Section**: Recommendation cards with scoring system
- **UI Kit**: Complete design system with consistent theming

## Data Flow

1. **User Assessment**: Users complete a comprehensive questionnaire about their preferences, budget, and lifestyle requirements
2. **Data Validation**: Form inputs are validated using Zod schemas both client-side and server-side
3. **Assessment Storage**: User responses are stored in the assessments table
4. **Neighborhood Matching**: Server-side algorithm scores neighborhoods based on compatibility
5. **Recommendation Generation**: Top-scoring neighborhoods are returned with detailed explanations
6. **Results Display**: Frontend renders recommendations with filtering and sorting options

### Scoring Algorithm
The recommendation system uses a weighted scoring approach:
- **Budget Compatibility (50% weight)**: Compares user budget against total neighborhood costs
- **Lifestyle Matching (30% weight)**: Exact match for lifestyle preferences
- **Proximity Preferences (20% weight)**: Overlap between desired and available amenities

## External Dependencies

### Core Dependencies
- **Database**: Neon Database for serverless PostgreSQL hosting
- **UI Framework**: Radix UI for accessible component primitives
- **Validation**: Zod for runtime type checking and validation
- **Web Scraping**: Axios and Cheerio for real-time data extraction from rental and grocery sites
- **Real-time Data Sources**: Kijiji.ca, Rentals.ca, and No Frills flyers for current market pricing
- **Image Assets**: Unsplash for neighborhood imagery
- **Icons**: Lucide React for consistent iconography

### Development Tools
- **Build System**: Vite with React plugin and TypeScript support
- **Code Quality**: ESLint and TypeScript compiler
- **CSS Processing**: PostCSS with Tailwind CSS and Autoprefixer
- **Development**: Replit integration with custom workflows

## Deployment Strategy

### Production Build
- **Frontend**: Vite builds optimized static assets to `dist/public`
- **Backend**: ESBuild bundles server code for Node.js runtime
- **Environment**: Production environment variables for database connection

### Development Environment
- **Local Development**: Concurrent frontend and backend development servers
- **Database**: Automatic provisioning of PostgreSQL instance
- **Hot Reload**: File watching with automatic browser refresh

### Replit Configuration
- **Modules**: Node.js 20, Web development, PostgreSQL 16
- **Deployment**: Autoscale deployment target with custom build commands
- **Port Configuration**: Internal development on port 5000, external on port 80

## Changelog

```
Changelog:
- June 17, 2025. Initial setup and core functionality implementation
- June 17, 2025. Added PDF export functionality using jsPDF for downloadable recommendation reports
- June 17, 2025. Integrated PostgreSQL database with Drizzle ORM, migrated from in-memory to persistent storage
- June 28, 2025. Enhanced with Nova Scotia neighborhood coverage (8 new areas)
- June 28, 2025. Implemented multiple lifestyle selection capability (urban + suburban simultaneously)
- June 28, 2025. Added premium preview page with upgrade prompts and feature comparison
- June 28, 2025. Bypassed payment system for proof of concept testing - all premium features accessible
- June 28, 2025. Made tool inclusive for home buyers with mortgage calculations and purchase price analysis
- June 28, 2025. Enhanced database schema with purchase prices, property taxes, and home insurance costs
- June 28, 2025. Updated algorithm to calculate monthly housing costs for both renters and buyers
- June 28, 2025. Implemented comprehensive prioritization features: budget-based filtering, transit access scoring, and real-time neighborhood comparisons
- June 28, 2025. Added advanced filtering controls with budget fit indicators and transit accessibility levels
- June 28, 2025. Enhanced results dashboard with service proximity indicators and budget impact alerts
- June 28, 2025. Implemented multilingual support with English, French, and Spanish translations across all key interface elements
- June 28, 2025. Added language selector with persistent preferences and automatic browser language detection
- June 30, 2025. Aligned proof of concept messaging with OBY Creations pitch vision: "Can I actually afford to live here?"
- June 30, 2025. Updated welcome section and feature cards to emphasize real-time affordability insights over outdated stats
- June 30, 2025. Enhanced results section to position tool as AI-powered decision-making companion for confident, sustainable, affordable living
- January 2, 2026. Streamlined application to focus specifically on Nova Scotia for targeted proof of concept
- January 2, 2026. Updated location selection to Nova Scotia regions (Halifax, Cape Breton, South Shore, Annapolis Valley, Eastern Shore)
- January 2, 2026. Modified welcome messaging and branding to emphasize Nova Scotia and Maritime community focus
- January 2, 2026. Configured backend to automatically filter for Nova Scotia neighborhoods only
- July 4, 2025. Enhanced budget calculations to include comprehensive monthly living costs: housing, transportation, groceries, utilities, plus 15% buffer for miscellaneous expenses
- July 4, 2025. Added "Monthly Living Costs by Community" overview section showing budget-friendly, user's budget, and premium community options
- July 4, 2025. Fixed critical assessment form flow issues: resolved JSX syntax errors, implemented proper step reordering (budget first, then region, location & lifestyle, housing, household, transport, review), prevented automatic form submission on Step 7 review page
- July 4, 2025. Enhanced preview page stability with null checking and proper API response parsing, made "Generate Recommendations" button require explicit user interaction
- July 9, 2025. Resolved persistent runtime error by eliminating nested FormField components that caused React Hook Form conflicts
- July 9, 2025. Successfully implemented horizontal assessment form layout with questions on left and response fields on right as requested
- July 9, 2025. Added functional reset button to clear form data for fresh testing, maintaining all form validation and error handling
- July 9, 2025. Confirmed stable form operation with all original assessment questions restored in simplified, error-free structure
- July 10, 2025. Fixed form initialization to start completely empty - no preset values when users navigate from landing page
- July 10, 2025. Enhanced reset button functionality to properly clear all form fields and provide true fresh start experience
- July 10, 2025. Implemented data persistence for "Edit Assessment" functionality - users retain all their previous entries when returning to modify their assessment, preventing data loss
- July 14, 2025. Fixed navigation bug when editing assessments without changes - users can now proceed to results even if no modifications were made
- July 14, 2025. Implemented comprehensive web scraping system for real-time market data from Kijiji, Rentals.ca, and No Frills grocery flyers
- July 14, 2025. Added intelligent budget analysis using live rental prices and grocery costs to provide accurate affordability assessments
- July 14, 2025. Enhanced results section with "Live Market Intelligence" showing real-time data from Nova Scotia rental sites and grocery stores
- July 14, 2025. Integrated smart warnings and recommendations based on actual market conditions rather than static database values
- July 14, 2025. Redesigned assessment form for optimal UX with progress sidebar, color-coded sections, better visual hierarchy, and logical organization of fields
- July 14, 2025. Simplified transportation section by removing redundant budget field - users now only enter total monthly budget once, with transportation method used for cost allocation
- July 15, 2025. Fixed critical geographic accuracy issue - Halifax selection now properly shows only Halifax Regional Municipality communities (Bedford, Dartmouth, Cole Harbour, etc.) instead of incorrectly including Cape Breton areas like Glace Bay and Sydney
- July 15, 2025. Implemented region-based neighborhood filtering with proper database schema additions to ensure accurate geographic targeting for all Nova Scotia regions
- July 15, 2025. Limited main results display to 3 communities as requested, with full 10 communities available via detailed email report for better user experience and monetization strategy
- July 15, 2025. Enhanced budget breakdown to show realistic housing costs even when technically over budget, eliminating confusing $0 housing values in favor of actual market estimates
- July 15, 2025. Completed email report system with SendGrid integration - email simulation working perfectly with 14,400 characters of detailed community analysis, professional HTML formatting, and complete error handling. Ready for production with sender email verification.
- July 15, 2025. Activated production email delivery mode - system successfully sending real emails with "Detailed report sent successfully" status, processing 10 communities with 14,394 characters. Email delivery confirmed via SendGrid API, troubleshooting delivery delay with user.
- December 2, 2025. Major data update: Expanded to 42 communities across 7 Nova Scotia regions (6 per region) with comprehensive transit and services information
- December 2, 2025. Added new database fields: localBus, communityShuttle, intercityBus (transit options), plus hospitals, restaurants, universities, englishSchools, frenchAcadianSchools, frenchImmersionSchools, walkInClinics, groceryStores (services arrays)
- December 2, 2025. Enhanced community cards with dynamic Transit Options section showing Local Bus, Shuttle, and Intercity Bus availability with color-coded badges
- December 2, 2025. Added Available Services section displaying hospitals, clinics, grocery stores, restaurants, universities, and schools specific to each community
- December 2, 2025. Updated region values: halifax-regional-municipality, cape-breton-island, eastern-shore, northumberland-shore, bay-of-fundy-annapolis-valley, south-shore, yarmouth-acadian-shores
- December 2, 2025. Reorganized results page: Budget Reality Check and Smart Recommendations moved below "Your Most Affordable Options" header
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
```