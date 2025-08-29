# Overview

This is a zero-tap GPS lap timer application specifically designed for Gingerman Raceway. It's a Progressive Web App (PWA) that allows drivers to automatically track lap times using GPS coordinates without any on-track interaction. The application uses GPS crossing detection to identify when a vehicle passes through a virtual start/finish line and automatically records lap times with real-time statistics.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with dark theme support and custom CSS variables
- **Routing**: Wouter for client-side routing (currently single-page application)
- **State Management**: React hooks for local state, TanStack Query for server state (though minimal server interaction)

## Backend Architecture
- **Server**: Express.js with TypeScript
- **Development Setup**: Vite middleware integration for hot module replacement
- **Database ORM**: Drizzle ORM configured for PostgreSQL
- **API Structure**: RESTful endpoints with `/api` prefix (currently minimal implementation)
- **Storage**: In-memory storage implementation with interface for future database integration

## Progressive Web App Features
- **Service Worker**: Caches application shell and map tiles for offline functionality
- **Web Manifest**: Configured for standalone mobile app experience
- **Wake Lock API**: Keeps screen active during racing sessions
- **Geolocation API**: High-accuracy GPS tracking with configurable parameters

## GPS and Mapping
- **Map Integration**: Leaflet.js for interactive track visualization loaded via CDN
- **GPS Mathematics**: Custom equirectangular projection for local coordinate conversion
- **Line Crossing Detection**: Vector cross-product algorithm for detecting start/finish line crossings
- **Coordinate System**: WGS84 GPS coordinates converted to local meters for precise calculations

## Data Storage Solutions
- **Client-side**: Browser localStorage for settings persistence
- **Session Data**: In-memory React state for lap times and real-time data
- **Export Capabilities**: CSV export and clipboard copying functionality
- **Database Ready**: Drizzle schema defined for future PostgreSQL integration

## Key Algorithms
- **Lap Detection**: Monitors GPS position changes to detect crossings of a predefined start/finish line
- **Time Filtering**: Minimum lap time threshold to prevent false positives from pit stops
- **Statistics Calculation**: Real-time computation of best, average, and last lap times with delta comparisons

## Mobile Optimization
- **Touch-friendly UI**: Large buttons and glove-friendly interface design
- **Responsive Design**: Mobile-first approach with portrait orientation
- **Battery Monitoring**: Display of device battery level when available
- **Performance**: Optimized for iPhone Safari with HTTPS requirement

# External Dependencies

## Core Frontend Libraries
- **React & React DOM**: UI framework and rendering
- **Vite**: Build tool and development server
- **TypeScript**: Type safety and development experience
- **Tailwind CSS**: Utility-first CSS framework

## UI Component Libraries
- **Radix UI**: Headless UI primitives for accessibility
- **Shadcn/ui**: Pre-built component library
- **Lucide React**: Icon library for UI elements
- **Class Variance Authority**: Component variant management

## Backend Dependencies
- **Express.js**: Web server framework
- **Drizzle ORM**: Type-safe database ORM
- **Neon Database**: Serverless PostgreSQL provider
- **Connect PG Simple**: PostgreSQL session store

## External Services
- **Leaflet.js**: Mapping library loaded via CDN
- **OpenStreetMap**: Tile provider for map data
- **Google Fonts**: Web fonts (Inter and JetBrains Mono)

## Development Tools
- **TanStack Query**: Server state management
- **Wouter**: Lightweight routing library
- **PostCSS & Autoprefixer**: CSS processing
- **ESBuild**: Fast JavaScript bundler for production

## GPS and Racing Features
- **Web Geolocation API**: Built-in browser GPS access
- **Wake Lock API**: Screen management during sessions
- **Web Workers**: Service worker for PWA functionality
- **Vibration API**: Haptic feedback for lap detection