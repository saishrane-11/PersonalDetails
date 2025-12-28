# Public Document Vault

## Overview

A public, offline-first document sharing web application. Users can upload documents (PDFs, images) that become visible to everyone - like a shared document board. The app prioritizes offline functionality using IndexedDB as the primary data store, with optional server sync for cloud backup.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state and caching
- **UI Components**: Shadcn UI component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom theme configuration
- **Animations**: Framer Motion for smooth UI transitions
- **Icons**: Lucide React icon library

### Offline-First Data Strategy
- **Primary Storage**: IndexedDB via the `idb` library wrapper
- **Data Flow**: All documents are stored locally first, then optionally synced to server
- **Sync Mechanism**: Manual sync button pushes unsynced local documents to the server API
- **File Storage**: Documents converted to Base64 strings for IndexedDB compatibility
- **Import/Export**: JSON-based vault backup and restore functionality

### Backend Architecture
- **Runtime**: Node.js with Express
- **API Design**: RESTful endpoints defined in `shared/routes.ts` with Zod validation
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema**: Shared between frontend and backend in `shared/schema.ts`

### Key Endpoints
- `GET /api/documents` - List all server-stored documents
- `POST /api/documents` - Create a single document
- `POST /api/documents/sync` - Bulk sync local documents to server

### Data Model
Documents contain: name, uploader name, Base64 content, file MIME type, and creation timestamp.

## External Dependencies

### Database
- **PostgreSQL**: Server-side document backup storage
- **Connection**: Requires `DATABASE_URL` environment variable
- **Migrations**: Managed via Drizzle Kit with `npm run db:push`

### Key NPM Packages
- `idb`: IndexedDB wrapper for offline storage
- `drizzle-orm` / `drizzle-zod`: Database ORM and schema validation
- `@tanstack/react-query`: Async state management
- `date-fns`: Date formatting utilities
- `framer-motion`: Animation library
- `zod`: Runtime type validation for API inputs

### Build Tools
- **Vite**: Frontend bundler with HMR
- **esbuild**: Server bundling for production
- **tsx**: TypeScript execution for development