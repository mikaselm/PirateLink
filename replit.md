# Puzzle Pirates Companion - Replit Configuration

## Overview

This is a full-stack web application designed to help users search for and view Puzzle Pirates player profiles across different game oceans. The application provides a clean interface for searching pirates by name and ocean, displays profile information, and maintains a history of recent searches. It acts as a companion tool for the Puzzle Pirates online game, allowing users to easily access player profiles without dealing with CORS restrictions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript, using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives for consistent, accessible design
- **Styling**: Tailwind CSS with custom CSS variables for theming, featuring a pirate-themed color palette
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form processing

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints for pirate search operations and recent search retrieval
- **CORS Proxy**: Built-in proxy functionality to fetch Puzzle Pirates profiles and bypass CORS restrictions
- **Request Logging**: Custom middleware for API request logging and performance monitoring

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Connection**: Neon Database serverless PostgreSQL for cloud hosting
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Fallback Storage**: In-memory storage implementation for development/testing scenarios
- **Session Storage**: PostgreSQL-based session storage using connect-pg-simple

### Database Design
- **Users Table**: Basic user management with username/password authentication structure
- **Pirate Searches Table**: Tracks search history with pirate names, ocean selections, and timestamps
- **Schema Validation**: Zod schemas for runtime type checking and validation across the stack

### Authentication and Authorization
- **Preparation**: User authentication schema and routes are prepared but not actively implemented
- **Session Management**: Express session handling with PostgreSQL storage backend
- **Future-Ready**: Infrastructure in place for adding authentication features when needed

### Key Features
- **Pirate Profile Search**: Search for player profiles by pirate name and ocean selection
- **Skills Visualization**: Semi-circular gauges showing pirate reputation and skill standings with color-coded levels using authentic game-style background images
- **Trophy System**: Text-based trophy display showing earned trophy names only (image functionality disabled per authenticity requirements)
- **Route Calculator**: Advanced voyage planning tool with ship specifications, League Point calculations, battle estimates, and supply requirements
- **Drink Value Helper**: Economic tool for comparing rum/grog/swill prices to find best value purchases
- **Recent Search History**: Display and interact with recently performed searches
- **Responsive Design**: Mobile-first responsive design with pirate-themed weathered parchment background
- **Real-time Feedback**: Toast notifications and loading states for better user experience

### Development Tools
- **Type Safety**: Full TypeScript coverage across frontend, backend, and shared code
- **Code Quality**: ESLint and TypeScript compiler checks for code quality
- **Hot Reload**: Vite HMR for fast development iteration
- **Path Aliases**: Configured path mapping for clean imports across the codebase

### Performance Optimizations
- **Query Caching**: TanStack Query for intelligent request caching and background updates
- **Bundle Optimization**: Vite's optimized bundling with code splitting
- **Database Indexing**: Proper indexing on frequently queried fields
- **Request Deduplication**: Automatic request deduplication through React Query

## External Dependencies

### Core Dependencies
- **Database**: Neon Database (@neondatabase/serverless) for serverless PostgreSQL hosting
- **ORM**: Drizzle ORM (drizzle-orm) with PostgreSQL dialect for type-safe database operations
- **UI Framework**: Radix UI components for accessible, unstyled UI primitives
- **Styling**: Tailwind CSS for utility-first styling approach
- **Validation**: Zod for schema validation and type inference
- **HTTP Client**: Native fetch API for external requests

### Development Dependencies
- **Build Tool**: Vite for fast development and optimized production builds
- **TypeScript**: Full TypeScript support for type safety
- **React**: React 18 with modern hooks and concurrent features
- **Form Management**: React Hook Form for efficient form handling

### Third-Party Services
- **Puzzle Pirates API**: Scrapes official Puzzle Pirates community profiles (puzzlepirates.com)
- **External Profile URLs**: Direct integration with Puzzle Pirates community pages
- **CORS Proxy**: Built-in proxy to handle cross-origin requests to game servers

### Optional Integrations
- **Replit Integration**: Configured for Replit environment with specific plugins and error handling
- **Development Tools**: Replit-specific development enhancements when running in Replit environment

## Recent Updates

### Android Deployment Package Completed (September 1, 2025)
- **Google Play Store Ready**: Complete Capacitor Android project configured and prepared for APK generation
- **App Branding Updated**: Changed from "Pirate Calculator" to "Puzzle Pirates Companion" across all Android manifests
- **Deployment Documentation**: Created comprehensive guides (ANDROID_DEPLOYMENT_GUIDE.md, GOOGLE_PLAY_SUBMISSION.md)
- **Professional Assets**: Designed custom pirate-themed app icon (app-icon.svg) for store listing
- **Doubloon Exchange Integration**: Fixed API to return authentic rates (Buy: 2,905 PoE, Sell: 3,007 PoE) from ypp.mantid.org
- **Web Build Optimized**: Vite build pipeline producing production-ready assets for mobile deployment
- **Package Configuration**: App ID com.replit.piratecalc ready for Google Play Store submission

### Mobile Deployment Architecture
- **Capacitor Framework**: Web-to-native wrapper enabling Android app generation from React web app
- **Android Project Structure**: Complete Android Studio project with proper manifest, permissions, and asset integration
- **Build Pipeline**: Vite → dist/public → Android assets sync → APK generation workflow
- **App Store Optimization**: Professional branding, store listing content, and submission documentation prepared