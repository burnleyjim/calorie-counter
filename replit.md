# replit.md

## Overview

This is a calorie/points tracking application that allows users to log foods and monitor their daily nutritional intake. Users can search for foods, add them to daily logs, and track progress against a daily points budget. The app converts calories to a simplified "points" system (calories / 100, rounded to nearest 0.5) for easier tracking.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight alternative to React Router)
- **State Management**: TanStack React Query for server state, local React state for UI
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Build Tool**: Vite with HMR support
- **Animations**: Framer Motion for smooth list transitions
- **Forms**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **API Pattern**: RESTful endpoints defined in `shared/routes.ts`
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Schema Validation**: Zod with drizzle-zod integration

### Project Structure
```
client/           # React frontend
  src/
    components/   # UI components (custom + shadcn/ui)
    pages/        # Route pages
    hooks/        # Custom React hooks
    lib/          # Utilities and query client
server/           # Express backend
  routes.ts       # API route handlers
  storage.ts      # Database operations
  db.ts           # Database connection
shared/           # Shared code between client/server
  schema.ts       # Drizzle database schema
  routes.ts       # API route definitions with Zod schemas
```

### Data Flow
1. Frontend components use custom hooks (`use-foods.ts`) that wrap TanStack Query
2. Hooks call API endpoints defined in `shared/routes.ts`
3. Express routes in `server/routes.ts` handle requests
4. Storage layer (`server/storage.ts`) performs database operations via Drizzle ORM
5. Responses are validated with Zod schemas before reaching the client

### Key Design Decisions
- **Shared Schema**: Database schema and API contracts live in `shared/` for type safety across the stack
- **Points System**: Calories are converted to points using `calculatePoints()` helper for simplified tracking
- **Date-based Logging**: Logs are filtered by date (YYYY-MM-DD format) for daily tracking

## External Dependencies

### Database
- **PostgreSQL**: Primary data store via `DATABASE_URL` environment variable
- **Drizzle ORM**: Schema management and queries
- **drizzle-kit**: Database migrations (`npm run db:push`)

### UI Component Library
- **shadcn/ui**: Pre-built accessible components using Radix UI primitives
- **Radix UI**: Low-level UI primitives for dialogs, dropdowns, etc.
- **Lucide React**: Icon library

### Development Tools
- **Vite**: Frontend build and dev server
- **esbuild**: Production server bundling
- **tsx**: TypeScript execution for development