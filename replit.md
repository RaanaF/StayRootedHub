# StayRooted - Community Development Tracking PWA

## Overview

StayRooted is a Progressive Web App that empowers residents to track neighborhood developments, submit community reports, and organize petitions to fight displacement. The application operates without authentication, making civic engagement accessible to all community members. It features offline capabilities through PWA architecture, allowing users to view cached data and queue actions (like petition signatures) when offline.

The platform serves as a civic engagement tool where residents can monitor developments (proposed, in-review, approved, or halted), report new developments with evidence, create and sign petitions, and support local businesses affected by development. A demo moderator mode allows users to explore content moderation features without requiring secure authentication.

**Recent Additions:**
- Rich text editing for development descriptions and report evidence using TipTap WYSIWYG editor
- Formatting toolbar with bold, italic, lists, links, undo/redo
- Backwards compatible display of existing plain text content with XSS protection via DOMPurify
- Step-by-step validation for multi-step report form
- Shareable petition links with social media integration (Twitter, Facebook, Email)
- Copy-to-clipboard functionality for petition URLs
- Open Graph meta tags for enhanced social media previews

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript and Vite for fast development and optimized builds
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: Radix UI components with shadcn/ui design system, styled with Tailwind CSS
- **Form Handling**: React Hook Form with Zod validation for type-safe form schemas
- **Design System**: Material Design-inspired civic tech aesthetic with trust-focused color palette (deep civic blue primary, semantic status colors)
- **PWA Features**: 
  - Service Worker for offline app shell caching
  - IndexedDB (via `idb` library) for caching developments and queuing offline actions
  - Background sync for petition signatures when connection is restored
  - Installable with manifest.json

### Backend Architecture
- **Runtime**: Node.js with Express and TypeScript
- **Database**: SQLite with better-sqlite3 for simple, file-based persistence
- **File Uploads**: Multer for handling development images and report attachments (stored in `/server/uploads`)
- **Security**: Helmet for basic HTTP security headers
- **API Design**: RESTful endpoints under `/api/*` with JSON responses
- **Data Layer**: Storage abstraction pattern (IStorage interface) for database operations

### Data Model (SQLite Schema)
**Core Entities:**
- `neighborhoods`: Geographic areas (name, city, state)
- `developments`: Main entity tracking development projects with status workflow (proposed → in_review → approved/halted), source type (official/community), verification flag, and JSON tags
- `development_images`: Multiple images per development with captions
- `petitions`: One petition per development (1:1 relationship)
- `signatures`: Petition signatures with signer label, neighborhood, and optional comments
- `businesses`: Local businesses with categories and neighborhoods
- `business_development_links`: Many-to-many relationship between businesses and developments
- `reports`: Community-submitted reports with evidence links and approval workflow
- `audit_log`: Activity tracking for moderation actions

**Key Design Decisions:**
- Status workflow uses CHECK constraints for data integrity
- JSON fields (tags_json, attachment_paths_json) for flexible array storage in SQLite
- Verified flag on developments for trust/credibility signaling
- Source type distinguishes official vs community-reported developments
- No user accounts - moderation via localStorage flag (`moderator=true`)

### No-Authentication Architecture
**Rationale**: Removes barriers to civic engagement while maintaining basic moderation capabilities.

**Implementation:**
- Demo moderator mode activated by visiting `/admin?demo=1`
- Sets `localStorage.moderator=true` for client-side feature toggling
- Moderator badge displayed when enabled
- Not secure - intended for demonstration and low-stakes moderation
- Petition signatures require only name/initials and neighborhood (no account verification)

**Trade-offs:**
- **Pros**: Maximum accessibility, no signup friction, rapid engagement
- **Cons**: No spam prevention, no authenticated moderation, potential for abuse
- **Mitigation**: Audit log tracks all actions, export capabilities for manual review

### Offline & PWA Strategy
**Service Worker**: Caches app shell and static assets; network-first strategy for API calls with cache fallback

**IndexedDB Stores:**
- `developments`: Cached feed data for offline viewing
- `queuedSignatures`: Petition signatures submitted offline, synced when online

**Sync Logic**: 
- On reconnection, queued signatures are automatically submitted
- UI shows offline indicator and queued count
- Background sync API used where supported

### File Upload & Storage
- Local filesystem storage in `/server/uploads`
- Multer middleware with file type validation (images only)
- 10MB file size limit
- Unique filenames using timestamp + UUID
- Paths stored in database, files served statically

### Build & Deployment
**Scripts:**
- `npm run dev`: Concurrent client + server development with Vite HMR
- `npm run build`: Vite build for client, esbuild bundle for server
- `npm start`: Production mode serving bundled assets

**Output:**
- Client builds to `/dist/public`
- Server bundles to `/dist/index.js`
- Database file at root: `database.sqlite`

## External Dependencies

### Core Infrastructure
- **Database**: SQLite via better-sqlite3 (file-based, no external service)
- **File Storage**: Local filesystem (`/server/uploads` directory)

### Third-Party Libraries
- **UI Components**: Radix UI primitives (@radix-ui/react-*)
- **Styling**: Tailwind CSS with custom design tokens
- **Forms**: React Hook Form + @hookform/resolvers + Zod
- **Rich Text Editor**: TipTap (@tiptap/react, @tiptap/starter-kit, @tiptap/extension-link, @tiptap/extension-placeholder)
- **Data Fetching**: TanStack Query (@tanstack/react-query)
- **Routing**: Wouter (lightweight React router)
- **CSV Export**: json2csv (Parser class for petition signatures)
- **Offline Storage**: idb (IndexedDB wrapper)
- **PWA**: Workbox (via Vite PWA plugin)
- **File Uploads**: Multer (Express middleware)
- **String Matching**: string-similarity (duplicate detection for reports)

### Development Tools
- **Replit Plugins**: Vite runtime error overlay, cartographer, dev banner
- **Type Safety**: TypeScript with strict mode
- **Code Quality**: ESLint, Prettier (configured but not shown in files)
- **Database Migrations**: Drizzle Kit (configured for PostgreSQL but using SQLite in production)

### Fonts & Assets
- **Typography**: Inter font family from Google Fonts
- **Icons**: Lucide React icon library

### Seeding & Demo Data
- JSON seed files in `/server/seed` (neighborhoods, developments, businesses)
- Auto-ingested on first server boot via `seedDatabase()` function
- Provides demonstration data for 60-90 second demo flows