# StayRooted

A Progressive Web App (PWA) that helps residents track neighborhood developments, submit community reports, and organize petitions to fight displacement.

## Features

- **Development Feed**: Track proposed, in-review, approved, and halted developments in your neighborhood
- **Advanced Filtering**: Filter by neighborhood, status, tags, verification status, and search
- **Community Reports**: Multi-step form to submit development reports with evidence and images
- **Petitions**: Create and sign petitions without authentication; export signatures as CSV
- **Business Directory**: Support local businesses impacted by development
- **Admin Dashboard**: Demo moderator mode for approving reports and managing content
- **Offline Support**: PWA with IndexedDB caching and background sync for signatures
- **No Authentication**: Fully accessible without user accounts

## Quick Start

```bash
# Install dependencies
npm install

# Start development server (runs both client and server)
npm run dev
```

The app will be available at `http://localhost:5000`

## Demo Flow (60-90 seconds)

### 1. View Feed & Filter (15s)
- Open the app to see seeded developments
- Use filters to narrow by neighborhood, status, or tags
- Toggle "Verified only" checkbox

### 2. View Development Details (15s)
- Click any development card
- Explore tabs: Description, Timeline, Why It Matters, Petition
- View images and status timeline

### 3. Create & Sign Petition (20s)
- On a development detail page, create a new petition
- Add your name/initials and neighborhood
- Leave an optional comment
- Sign the petition
- Export signatures as CSV

### 4. Submit Community Report (20s)
- Click "Report a Development" button
- Fill out multi-step form:
  - Basics: title, address, neighborhood
  - Details: description, tags
  - Evidence: links, meeting notices, upload images
  - Review and submit
- Note: Report goes to pending queue for approval

### 5. Admin Approval (15s)
- Visit `/admin?demo=1` to enable moderator mode
- See "Demo Moderator Mode" badge appear
- Go to Admin Dashboard
- Approve pending report
- Report becomes verified and appears in feed

## Tech Stack

### Frontend
- React 18 + TypeScript
- Vite for fast builds
- Wouter for routing
- TanStack Query for data fetching
- Shadcn UI + Tailwind CSS
- IndexedDB (idb) for offline storage
- Workbox for service worker

### Backend
- Node.js + Express + TypeScript
- better-sqlite3 for database
- Multer for file uploads
- Helmet for security
- Zod for validation

## Project Structure

```
stayrooted/
├── client/               # React frontend
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Route pages
│   │   ├── lib/         # Utilities (offline, PWA, queryClient)
│   │   └── App.tsx      # Main app with routing
│   └── public/          # Static assets & PWA files
├── server/              # Express backend
│   ├── db.ts           # Database schema & seeding
│   ├── storage.ts      # Data access layer
│   ├── routes.ts       # API endpoints
│   └── uploads/        # User-uploaded images
└── shared/             # Shared TypeScript types
    └── schema.ts       # Drizzle schema & Zod validators
```

## API Endpoints

### Developments
- `GET /api/developments` - List all developments
- `GET /api/developments/:id` - Get development details
- `POST /api/developments` - Create development (moderator)
- `PATCH /api/developments/:id` - Update development (moderator)
- `POST /api/developments/:id/images` - Upload images

### Reports
- `POST /api/reports` - Submit community report
- `GET /api/reports/pending` - Get pending reports (moderator)
- `POST /api/reports/:id/approve` - Approve report (moderator)
- `POST /api/reports/:id/reject` - Reject report (moderator)
- `POST /api/reports/:id/merge` - Merge report (moderator)

### Petitions
- `POST /api/developments/:id/petition` - Create petition
- `GET /api/petitions/:id` - Get petition with signatures
- `POST /api/petitions/:id/sign` - Sign petition (works offline)
- `GET /api/petitions/:id/signatures.csv` - Export as CSV

### Other
- `GET /api/neighborhoods` - List neighborhoods
- `GET /api/businesses` - List businesses
- `POST /api/businesses` - Create business (moderator)
- `GET /api/audit-log` - View audit log (moderator)

## PWA Features

- **Offline Access**: Cached app shell and last viewed feed
- **Background Sync**: Queued petition signatures sync when online
- **Installable**: Add to home screen on mobile devices
- **Service Worker**: Network-first strategy with cache fallback

## Demo Moderator Mode

To enable moderator features without authentication:

1. Visit `/admin?demo=1`
2. "Demo Moderator Mode" badge appears in header
3. Admin Dashboard becomes accessible
4. Can approve/reject reports, mark developments verified

**Note**: This is for demo purposes only. Production would require proper authentication.

## Offline Functionality

- **View cached developments** when offline
- **Sign petitions offline** - signatures queued in IndexedDB
- **Auto-sync** when connection restored (on window focus or online event)
- **Visual indicator** shows offline status

## Development

- Database auto-initializes on first run
- Seed data creates example neighborhoods, developments, and businesses
- Hot reload for both client and server
- TypeScript strict mode enabled
- Zod validation on client and server

## Production Deployment

The app is designed to run on Replit with:
- Single port (5000) serving both API and static files
- SQLite database file persists in the project directory
- Uploads stored in `/server/uploads`
- Helmet security headers enabled

## License

MIT
