# BoS App - Budget Optimization Solution

## Overview
The BoS App (Budget Optimization Solution) is an AI-powered decision-making tool by OBY Creations designed for individuals considering relocating to or within Nova Scotia. Its primary purpose is to provide personalized, real-time affordability insights, helping users answer "Can I actually afford to live in Nova Scotia?" by offering customized cost breakdowns based on their lifestyle and budget. The app targets newcomers, renters, homebuyers, and those relocating within Maritime communities, aiming to replace outdated information with accurate, tailored financial guidance.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture
The BoS App utilizes a modern full-stack architecture. The frontend is built with **React 18** and **TypeScript**, using **Wouter** for routing, **Shadcn/ui** (based on Radix UI) for UI components, and **Tailwind CSS** for styling. State management is handled by **TanStack Query**, and forms are managed with **React Hook Form** and **Zod** validation. **Vite** is used for fast development and optimized builds.

The backend is developed with **Node.js** and **Express.js**, written in **TypeScript**. Data is stored in a **PostgreSQL** database hosted on **Neon Database**, with **Drizzle ORM** for type-safe interactions and **Drizzle Kit** for schema management. The API follows a **RESTful** design with JSON responses.

**Key Features include:**
- **Multi-step Assessment Form**: A progressive questionnaire to gather user preferences with validation and data persistence.
- **Smart Recommendation Engine**: An algorithm that matches users with compatible neighborhoods based on budget, lifestyle, and proximity preferences, supporting both renting and buying scenarios.
- **Real-time Market Data Integration**: Web scraping from sources like Kijiji, Rentals.ca, and grocery store flyers for live pricing.
- **Intelligent Budget Analysis**: AI-powered warnings and recommendations based on current market conditions.
- **Advanced Filtering and Comparison**: Tools for filtering by budget and transit access, and side-by-side comparison of up to three neighborhoods.
- **Results Dashboard**: Interactive display of budget impact and service access ratings.
- **Comprehensive Cost Analysis**: Detailed breakdowns for renters and buyers using real-world pricing.
- **Transit & Services Access Scoring**: Detailed ratings for walkability, safety, and proximity to essential services.
- **Multilingual Support**: Interface available in English, French, and Spanish with persistent language preferences.
- **Responsive Design**: Mobile-first approach with desktop optimization.

**Data Model:**
- **Assessments Table**: Stores user-specific inputs like budget, housing intent, location, household details, transportation needs, and lifestyle preferences.
- **Neighborhoods Table**: Contains detailed information for 42 communities across 7 Nova Scotia regions, including cost breakdowns (rent, purchase, transport, groceries, utilities, property tax, insurance), lifestyle characteristics, amenities, safety, walkability, image URLs, and comprehensive transit and services availability (e.g., hospitals, schools, grocery stores).

## External Dependencies
- **Database**: Neon Database (PostgreSQL)
- **UI Framework**: Radix UI
- **Validation**: Zod
- **Web Scraping**: Axios, Cheerio
- **Real-time Data Sources**: Kijiji.ca, Rentals.ca, No Frills flyers
- **Image Assets**: Unsplash
- **Icons**: Lucide React
- **Email Service**: SendGrid (for detailed reports)