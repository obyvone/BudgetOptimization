# Product Requirements Document: BoS App
## Budget Optimization Solution by OBY Creations

**Version:** 1.0  
**Last Updated:** October 22, 2025  
**Product Owner:** OBY Creations  
**Status:** Proof of Concept - Active Development

---

## Executive Summary

BoS App (Budget Optimization Solution) is an AI-powered affordability calculator designed to answer the critical question: **"Can I actually afford to live in Nova Scotia?"** 

The tool serves newcomers, renters, homebuyers, and people relocating within Maritime communities by providing personalized, real-time affordability insights that replace outdated statistics and word-of-mouth with clear, customized cost breakdowns tailored to unique lifestyles and budgets.

---

## Product Vision

**Vision Statement:**  
To be the trusted decision-making companion for anyone considering relocation to Nova Scotia, providing transparent, data-driven affordability insights that empower confident life decisions.

**Core Value Proposition:**  
BoS App analyzes your budget, lifestyle preferences, housing needs, and transportation costs against real-time market data to recommend the most affordable Nova Scotia communities that match your requirements, with comprehensive neighborhood comparisons including parks, schools, clinics, shopping, safety ratings, and walkability scores.

---

## Target Users

### Primary Personas

1. **Newcomers to Nova Scotia**
   - Demographics: Ages 25-45, individuals or families
   - Pain Point: Uncertainty about cost of living in unfamiliar regions
   - Needs: Clear budget breakdowns, neighborhood comparisons, realistic affordability assessment

2. **Renters**
   - Demographics: Young professionals, students, service workers
   - Pain Point: Finding affordable rental housing in desirable neighborhoods
   - Needs: Real-time rental pricing, total living cost estimates, transit access information

3. **First-time Homebuyers**
   - Demographics: Ages 28-40, ready to purchase property
   - Pain Point: Understanding true cost of homeownership beyond mortgage
   - Needs: Mortgage calculations, property tax estimates, total monthly housing costs

4. **Relocators within Maritime Communities**
   - Demographics: Current residents considering relocation
   - Pain Point: Comparing living costs between different Nova Scotia regions
   - Needs: Side-by-side community comparisons, lifestyle compatibility matching

---

## User Problems & Needs

### Problems Being Solved

1. **Information Gaps:** Outdated or incomplete cost of living data
2. **Hidden Costs:** Failure to account for transportation, groceries, utilities in affordability calculations
3. **Overwhelming Choices:** Too many neighborhoods without clear comparison framework
4. **Budget Uncertainty:** Inability to determine if income supports desired lifestyle in target location
5. **Lifestyle Mismatch:** Moving to areas that don't match personal preferences (urban vs. suburban, walkability, amenities)

### User Needs

- **Accuracy:** Real-time market data from actual rental listings and grocery prices
- **Comprehensiveness:** Total cost of living including housing, transport, food, utilities, and buffer
- **Personalization:** Recommendations based on individual budget, household size, and lifestyle preferences
- **Transparency:** Clear breakdown of all cost components
- **Actionability:** Specific neighborhood recommendations with detailed comparison data

---

## Core Features

### 1. Multi-Step Assessment Form

**Purpose:** Collect comprehensive user information to generate personalized recommendations

**Components:**
- **Step 1: Budget & Intent**
  - Monthly budget input
  - Housing intent selection (rent or buy)
  - Down payment availability (for buyers)
  
- **Step 2: Region Selection**
  - Nova Scotia region targeting (Halifax, Cape Breton, South Shore, Annapolis Valley, Eastern Shore)
  
- **Step 3: Location & Lifestyle**
  - Lifestyle preference selection (urban, suburban, rural - multiple selections allowed)
  - Proximity priorities (parks, schools, shopping, healthcare, transit)
  
- **Step 4: Housing Preferences**
  - Accommodation type (apartment, house, townhouse, etc.)
  - Housing priorities (space, modern amenities, outdoor space, etc.)
  
- **Step 5: Household Information**
  - Household size
  - Household type (single, couple, family, roommates)
  
- **Step 6: Transportation**
  - Transportation method (public transit, car ownership, bike/walk, rideshare)
  
- **Step 7: Review & Submit**
  - Summary of all inputs
  - Edit capability for any section
  - Data persistence for returning users

**Technical Requirements:**
- Form validation using Zod schemas
- Progress tracking with visual indicators
- Data persistence in PostgreSQL database
- Responsive design for mobile and desktop
- Multilingual support (English, French, Spanish)

---

### 2. Smart Recommendation Engine

**Purpose:** Match users with most suitable Nova Scotia neighborhoods based on comprehensive criteria

**Algorithm Components:**

1. **Budget Compatibility Scoring (50% weight)**
   - Compare user's monthly budget against total neighborhood living costs
   - Calculate: Housing + Transportation + Groceries + Utilities + 15% buffer
   - For renters: Average rental prices for accommodation type
   - For buyers: Monthly mortgage calculation (purchase price - down payment) + property tax + home insurance

2. **Lifestyle Matching (30% weight)**
   - Exact match scoring for lifestyle preferences (urban/suburban/rural)
   - Support for multiple lifestyle selections

3. **Proximity Preferences (20% weight)**
   - Calculate overlap between user's desired amenities and neighborhood availability
   - Consider: parks, schools, shopping, healthcare, transit access

**Output:**
- Top 10 scored neighborhoods
- Display top 3 in web interface
- Full 10 neighborhoods in detailed email report
- Budget impact indicators (within budget, slightly over, significantly over)
- Service access ratings for each neighborhood

---

### 3. Real-Time Market Data Integration

**Purpose:** Provide accurate, current pricing instead of outdated statistics

**Data Sources:**

1. **Rental Market Data**
   - Kijiji.ca rental listings (Nova Scotia)
   - Rentals.ca listings
   - Web scraping for live prices within 24 hours
   - Filter by region, accommodation type, bedrooms

2. **Grocery Pricing**
   - No Frills weekly flyers
   - Real-time price extraction for common items
   - Regional price variations

3. **Utilities & Transportation**
   - Average costs by neighborhood
   - Public transit fees
   - Car ownership estimates (insurance, gas, maintenance)

**Technical Implementation:**
- Axios + Cheerio for web scraping
- Data refresh cycle: 24 hours
- Fallback to database averages if scraping fails
- Error handling and validation

---

### 4. Comprehensive Budget Analysis

**Purpose:** Show users complete picture of monthly living costs

**Cost Breakdown Components:**

1. **Housing Costs**
   - **For Renters:** Average rent for selected accommodation type
   - **For Buyers:** 
     - Monthly mortgage payment (principal + interest)
     - Property tax (monthly allocation)
     - Home insurance (monthly allocation)

2. **Transportation Costs**
   - Public transit: Monthly pass fees
   - Car ownership: Insurance + gas + maintenance estimates
   - Bike/Walk: Minimal/zero costs
   - Rideshare: Estimated monthly average

3. **Groceries**
   - Based on household size
   - Regional price variations from scraped data
   - Real-world pricing from local stores

4. **Utilities**
   - Electricity, water, heating
   - Internet and phone
   - Neighborhood averages

5. **Miscellaneous Buffer (15%)**
   - Entertainment, personal care, unexpected expenses
   - Calculated as percentage of total costs

**Display Features:**
- Visual budget impact indicators
- Color-coded affordability status
- Comparison to user's stated budget
- Warning messages when significantly over budget
- Smart recommendations based on actual market conditions

---

### 5. Results Dashboard

**Purpose:** Present recommendations in actionable, comparative format

**Interface Components:**

1. **Monthly Living Costs Overview**
   - Budget-friendly community example
   - User's budget tier community
   - Premium community option
   - Side-by-side cost comparison

2. **Top 3 Neighborhood Cards**
   - Community name and description
   - Budget breakdown (housing, transport, groceries, utilities)
   - Total monthly cost vs. user budget
   - Lifestyle match indicator
   - Amenities list (parks, schools, clinics, shopping)
   - Safety rating
   - Walkability score
   - Visual imagery

3. **Filtering & Sorting Controls**
   - Budget fit filter (within budget, all neighborhoods)
   - Transit access priority toggle
   - Sort by: affordability, lifestyle match, safety, walkability

4. **Live Market Intelligence Panel**
   - Real-time data source indicators
   - Last updated timestamp
   - Data freshness badges (< 24 hours)

5. **Detailed Email Report**
   - Complete analysis of all 10 matched neighborhoods
   - 14,000+ character comprehensive report
   - Formatted HTML email via SendGrid
   - Includes all cost breakdowns, amenity details, and recommendations

---

### 6. Neighborhood Comparison System

**Purpose:** Enable side-by-side evaluation of up to 3 communities

**Comparison Metrics:**
- Total monthly costs
- Housing costs breakdown
- Transportation options and costs
- Grocery price ranges
- Utility averages
- Available amenities (parks, schools, healthcare, shopping)
- Safety ratings (1-10 scale)
- Walkability scores (1-10 scale)
- Lifestyle compatibility match percentage

---

### 7. Multilingual Support

**Purpose:** Serve diverse Nova Scotia population including francophone and Hispanic communities

**Supported Languages:**
- English (default)
- French (Canadian)
- Spanish

**Implementation:**
- Language selector in interface
- Persistent language preference (localStorage)
- Automatic browser language detection
- Translation coverage: all UI elements, form labels, instructions, results

---

## User Stories

### Story 1: First-Time Renter Assessment
**As a** young professional moving to Nova Scotia for work  
**I want to** understand what I can afford on my salary  
**So that** I can choose a neighborhood that fits my budget and lifestyle

**Acceptance Criteria:**
- User can input monthly budget and rental preferences
- System shows only rental-appropriate neighborhoods
- Budget breakdown includes all living costs, not just rent
- Results indicate if budget is realistic for desired lifestyle

---

### Story 2: Homebuyer with Down Payment
**As a** couple ready to buy our first home  
**I want to** see total homeownership costs including mortgage, taxes, and insurance  
**So that** I can determine if we can truly afford to buy vs. rent

**Acceptance Criteria:**
- User can specify down payment amount
- System calculates accurate monthly mortgage payment
- Total costs include property tax and home insurance
- Comparison shows rent vs. buy scenarios

---

### Story 3: Family Relocating for Lifestyle
**As a** parent of two school-age children  
**I want to** find neighborhoods with good schools, parks, and family amenities  
**So that** my family can thrive in our new community

**Acceptance Criteria:**
- User can prioritize schools and parks in preferences
- Results highlight family-friendly neighborhoods
- Amenity information includes schools, parks, healthcare
- Safety ratings prominently displayed

---

### Story 4: Transit-Dependent Urban Dweller
**As a** student without a car  
**I want to** find affordable neighborhoods with good public transit  
**So that** I can get to campus and work without owning a vehicle

**Acceptance Criteria:**
- User can select "public transit" as transportation method
- Transportation costs reflect transit pass pricing
- Results prioritize transit-accessible neighborhoods
- Walkability scores shown for each option

---

### Story 5: Budget-Conscious Comparison
**As a** someone with a strict budget  
**I want to** see only neighborhoods I can actually afford  
**So that** I don't waste time researching unaffordable areas

**Acceptance Criteria:**
- Budget filter shows only within-budget options
- Budget impact indicators clearly visible
- Warning messages for over-budget selections
- Realistic cost estimates based on current market data

---

## Technical Requirements

### Frontend Technology Stack
- **Framework:** React 18 with TypeScript
- **Routing:** Wouter (lightweight client-side routing)
- **UI Components:** Shadcn/ui (Radix UI primitives)
- **Styling:** Tailwind CSS with custom design tokens
- **State Management:** TanStack Query v5 for server state
- **Form Handling:** React Hook Form with Zod validation
- **Build Tool:** Vite for development and production builds

### Backend Technology Stack
- **Runtime:** Node.js 20 with Express.js
- **Language:** TypeScript with ES modules
- **Database:** PostgreSQL (Neon Database serverless)
- **ORM:** Drizzle ORM for type-safe operations
- **Email Service:** SendGrid API for detailed reports
- **Web Scraping:** Axios + Cheerio for market data

### Infrastructure Requirements
- **Hosting Platform:** Replit (development and production)
- **Database:** Neon Database (serverless PostgreSQL)
- **Port Configuration:** Frontend and backend on port 5000 (internal dev), port 80 (external)
- **Environment Variables:** DATABASE_URL, SENDGRID_API_KEY
- **Build Process:** Vite optimization for static assets, ESBuild for server code

### Performance Requirements
- Page load time: < 3 seconds on 3G connection
- Form submission: < 2 seconds response time
- Database queries: < 500ms average
- Email delivery: Within 15 minutes
- Mobile responsive: Support devices 320px width and above

### Security Requirements
- Input validation on all form fields (client and server)
- SQL injection prevention via ORM parameterized queries
- XSS protection via React's default escaping
- Environment secrets managed securely (never committed to repo)
- HTTPS for all production traffic

---

## Data Requirements

### Database Schema

#### Assessments Table
Stores user preferences and assessment data

**Columns:**
- `id` (serial, primary key)
- `monthlyBudget` (integer, required)
- `intent` (text, required: "rent" or "buy")
- `downPayment` (integer, nullable)
- `destinationProvince` (text, required: "Nova Scotia")
- `destinationRegion` (text, required)
- `lifestyle` (text array, required)
- `proximityPreferences` (text array, nullable)
- `accommodationType` (text, required)
- `housingPriorities` (text array, nullable)
- `householdSize` (integer, required)
- `householdType` (text, required)
- `transportationMethod` (text, required)

#### Neighborhoods Table
Contains detailed neighborhood information

**Columns:**
- `id` (serial, primary key)
- `name` (text, required)
- `description` (text, required)
- `province` (text, required)
- `region` (text, required)
- `lifestyle` (text, required)
- `averageRent` (integer, required)
- `averagePurchasePrice` (integer, nullable)
- `propertyTax` (integer, nullable)
- `homeInsurance` (integer, nullable)
- `transportationCost` (integer, required)
- `groceryCost` (integer, required)
- `utilityCost` (integer, required)
- `proximityFeatures` (text array, required)
- `safety` (integer, 1-10 scale)
- `walkability` (integer, 1-10 scale)
- `imageUrl` (text, nullable)

### External Data Sources
- **Kijiji.ca:** Rental listings for Nova Scotia
- **Rentals.ca:** Additional rental market data
- **No Frills:** Grocery pricing via weekly flyers
- **Unsplash:** Neighborhood imagery (copyright compliant)

---

## Success Metrics

### User Engagement Metrics
- **Assessment Completion Rate:** Target 70% of users who start complete the form
- **Email Report Requests:** Target 50% of users who see results request detailed report
- **Return Users:** Target 20% of users return to edit assessment or compare new regions
- **Average Session Duration:** Target 8-12 minutes (indicates thorough exploration)

### Technical Performance Metrics
- **System Uptime:** 99% availability
- **API Response Time:** 95th percentile < 2 seconds
- **Email Delivery Success Rate:** 95% within 15 minutes
- **Data Freshness:** Market data < 24 hours old, 90% of the time

### Business Metrics
- **User Acquisition:** Track unique assessments per month
- **Regional Coverage:** Minimum 8-10 neighborhoods per Nova Scotia region
- **Data Accuracy:** User feedback score 4+ out of 5 for cost accuracy
- **Conversion to Premium:** (Future metric) percentage of users upgrading to paid features

---

## Non-Functional Requirements

### Usability
- Mobile-first responsive design
- Intuitive form flow with clear progress indicators
- Helpful error messages and validation feedback
- Accessible to WCAG 2.1 AA standards (future enhancement)

### Reliability
- Graceful degradation if web scraping fails (use database fallback)
- Error handling for all API calls and database operations
- Retry logic for email delivery
- Data persistence to prevent user data loss

### Maintainability
- Type-safe codebase with TypeScript throughout
- Shared schema definitions between frontend and backend
- Modular component architecture
- Clear separation of concerns (storage, routes, business logic)

### Scalability
- Serverless database supports growth without infrastructure changes
- Stateless backend enables horizontal scaling
- Efficient query patterns with proper indexing
- Caching strategy for frequently accessed data (future enhancement)

---

## Future Enhancements

### Phase 2 Features
1. **Premium Subscription Model**
   - Unlock all neighborhoods (vs. top 3 free)
   - Advanced filtering and sorting options
   - Personalized relocation checklist
   - Direct contact with local real estate agents

2. **Interactive Neighborhood Maps**
   - Visual map interface showing all recommendations
   - Click-to-explore neighborhood details
   - Distance calculations to workplace/schools
   - Street view integration

3. **Comparison History**
   - Save multiple assessments for comparison
   - Track budget changes over time
   - Bookmark favorite neighborhoods
   - Share comparison links with family

4. **Enhanced Data Sources**
   - MLS integration for real-time purchase prices
   - Transit schedule integration (Halifax Transit, etc.)
   - School rating data from provincial sources
   - Crime statistics from municipal data

5. **AI-Powered Insights**
   - Natural language chat interface for questions
   - Personalized move timeline recommendations
   - Budget optimization suggestions
   - Lifestyle compatibility predictions

### Geographic Expansion
- Expand to all Atlantic provinces (New Brunswick, PEI, Newfoundland)
- Major cities across Canada
- International relocation support

### Integration Features
- Export to budgeting apps (Mint, YNAB)
- Calendar integration for moving timeline
- Connection to moving services and utilities setup
- Partnership with local real estate platforms

---

## Out of Scope (This Version)

The following are explicitly NOT included in the current proof of concept:

- Payment processing and subscription management
- User accounts and authentication
- Social features (sharing, reviews, comments)
- Mobile native applications (iOS/Android)
- Real estate agent marketplace
- Mortgage pre-approval integration
- Moving company partnerships
- International relocation (outside Canada)
- Historical data trends and predictions
- Virtual neighborhood tours
- Community forums or discussion boards

---

## Appendix

### Glossary
- **Assessment:** User's completed questionnaire about preferences and budget
- **Neighborhood:** Defined community area within Nova Scotia with distinct characteristics
- **Budget Impact:** Visual indicator showing if neighborhood costs fit within user's budget
- **Lifestyle Match:** Percentage showing compatibility between user preferences and neighborhood characteristics
- **Live Market Intelligence:** Real-time data from rental sites and grocery stores (updated within 24 hours)

### References
- Replit.md: Technical architecture and changelog
- Shared Schema: `/shared/schema.ts` for data models
- SendGrid API Documentation: Email delivery service
- Drizzle ORM Documentation: Database operations

---

**Document Prepared By:** BoT buddy Development Team  
**Contact:** OBY Creations  
**Last Review Date:** October 22, 2025
