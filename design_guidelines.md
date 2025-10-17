# StayRooted Design Guidelines

## Design Approach

**Selected Approach:** Design System (Material Design + Civic Tech Best Practices)

**Justification:** As a civic engagement platform focused on community organizing and development tracking, StayRooted requires trust, clarity, and accessibility over visual flair. The information-dense nature (developments, reports, petitions, data) and utility focus demand consistent, reliable patterns that users can quickly learn and trust.

**Key Design Principles:**
- **Trust & Transparency:** Visual design reinforces credibility for community organizing
- **Information Clarity:** Clean hierarchy for complex civic data
- **Accessibility First:** Public civic tool must be universally usable
- **Action-Oriented:** Clear pathways to reporting, petitioning, and organizing

---

## Core Design Elements

### A. Color Palette

**Primary Colors:**
- **Primary:** 219 85% 45% (Deep civic blue - trustworthy, authoritative)
- **Primary Light:** 219 85% 92% (Backgrounds, subtle highlights)
- **Primary Dark:** 219 85% 35% (Active states, emphasis)

**Status & Semantic Colors:**
- **Proposed:** 48 90% 50% (Amber - attention needed)
- **In Review:** 217 91% 60% (Blue - in process)
- **Approved:** 142 71% 45% (Green - positive)
- **Halted:** 0 84% 60% (Red - stopped)
- **Verified Badge:** 142 76% 36% (Deep green with checkmark icon)

**Neutral Palette:**
- **Background:** 0 0% 100% (Light mode)
- **Surface:** 220 13% 98% (Cards, panels)
- **Border:** 220 13% 91% (Dividers, inputs)
- **Text Primary:** 220 9% 15%
- **Text Secondary:** 220 9% 46%

**Dark Mode:**
- **Background:** 220 15% 10%
- **Surface:** 220 13% 14%
- **Border:** 220 13% 22%
- **Text Primary:** 220 9% 95%
- **Text Secondary:** 220 9% 65%

### B. Typography

**Font Stack:** 
- **Primary:** Inter (Google Fonts) - clean, highly legible for data
- **Headings:** Inter SemiBold/Bold
- **Body:** Inter Regular/Medium

**Scale:**
- **Hero/Page Title:** text-4xl font-bold (36px)
- **Section Heading:** text-2xl font-semibold (24px)
- **Card Title:** text-lg font-semibold (18px)
- **Body Text:** text-base (16px)
- **Meta/Label:** text-sm (14px)
- **Caption:** text-xs (12px)

### C. Layout System

**Spacing Primitives:** Tailwind units of **2, 4, 6, 8, 12, 16, 20** (e.g., p-4, gap-6, mb-8, py-12)

**Grid System:**
- **Container:** max-w-7xl mx-auto px-4 sm:px-6 lg:px-8
- **Card Layouts:** grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- **Dashboard:** Two-column layout (sidebar + main) on desktop, stacked on mobile

**Responsive Breakpoints:**
- Mobile-first approach
- sm: 640px, md: 768px, lg: 1024px, xl: 1280px

---

## D. Component Library

### Core UI Elements

**Cards:**
- **Development Card:** White bg, rounded-lg, border border-gray-200, p-6, hover:shadow-lg transition
- **Structure:** Title (font-semibold), neighborhood badge, status chip, tags row, created date (text-sm text-gray-500)
- **Verified Badge:** Inline checkmark icon + "Verified" text in green-600

**Badges & Chips:**
- **Status Chips:** Rounded-full px-3 py-1 text-xs font-medium with status-specific bg/text colors
- **Tag Pills:** Rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-700
- **Neighborhood Badge:** Inline with location icon, text-sm text-gray-600

**Buttons:**
- **Primary:** bg-blue-600 hover:bg-blue-700 text-white rounded-md px-4 py-2 font-medium
- **Secondary:** border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-md px-4 py-2
- **Outline on Images:** bg-white/10 backdrop-blur-md border border-white/20 text-white (no custom hover states)
- **Danger:** bg-red-600 hover:bg-red-700 text-white

### Navigation

**Header:**
- **Structure:** Sticky top-0, bg-white border-b border-gray-200, py-4
- **Layout:** Logo/title left, main nav center, moderator badge/menu right
- **Mobile:** Hamburger menu, slide-out drawer

**Main Navigation Links:**
- Home, Report Development, Petitions, Businesses, (Admin when moderator mode)
- Active state: border-b-2 border-blue-600 text-blue-600

**Moderator Mode Badge:**
- **Position:** Top-right header
- **Style:** bg-amber-100 border border-amber-300 rounded-md px-3 py-1 text-xs font-medium text-amber-800
- **Text:** "🔧 Demo Moderator Mode"

### Forms

**Input Fields:**
- **Text/Textarea:** border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500
- **Dark Mode:** bg-gray-800 border-gray-600 text-white
- **Labels:** text-sm font-medium text-gray-700 mb-1
- **Helper Text:** text-xs text-gray-500 mt-1

**Multi-step Forms (Community Report):**
- **Progress Indicator:** Step circles with connecting lines, current step highlighted
- **Layout:** Single column max-w-2xl, generous py-8 spacing between steps
- **Validation:** Inline error messages in red-600, success in green-600

**File Upload:**
- **Drag-drop Zone:** Dashed border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500
- **Preview:** Thumbnail grid after upload with remove buttons

### Data Displays

**Feed/List Views:**
- **Layout:** Vertical stack with gap-6, each card full-width
- **Filters Panel:** Sticky sidebar (desktop) or collapsible (mobile) with checkbox groups and search input
- **Empty State:** Centered icon + heading + description in text-gray-500

**Development Detail Page:**
- **Hero Section:** Title, neighborhood, status chip, verified badge, image gallery (if images exist)
- **Tabs:** Description, Timeline, Why It Matters, Petition (if exists)
- **Image Gallery:** Grid of images, click to expand modal

**Timeline Component:**
- **Vertical:** Left border with dots for each stage
- **Colors:** Gray for future, blue for current, green for completed

**Petition Panel:**
- **Signature Count:** Large number display (text-3xl font-bold) with "signatures" label
- **Sign Form:** Compact inline (signer name + neighborhood dropdown + comment textarea)
- **Recent Signatures:** List with avatar placeholders, name, neighborhood, comment preview

**Business Directory:**
- **Card Grid:** 3 columns desktop, masonry-style with varied image heights
- **Category Filter:** Horizontal scrollable chips on mobile, sidebar on desktop

### Overlays

**Modals:**
- **Backdrop:** bg-black/50 backdrop-blur-sm
- **Panel:** bg-white rounded-lg shadow-xl max-w-2xl p-6
- **Close Button:** Top-right, icon-only, hover:bg-gray-100 rounded

**Toasts/Notifications:**
- **Position:** Top-right, slide-in animation
- **Style:** Rounded-lg shadow-lg p-4 with icon (checkmark/alert/info)
- **Types:** Success (green), Error (red), Info (blue), Warning (amber)

**Admin Dashboard:**
- **Pending Queue:** Table with expand/collapse rows for review
- **Action Buttons:** Inline approve (green), reject (red), merge (blue)
- **Audit Log:** Compact timeline with action type, entity, timestamp

### E. Animations

**Use Sparingly:**
- **Transitions:** Standard duration-200 ease-in-out for hover states and page transitions
- **Page Loads:** Simple fade-in on mount (no elaborate animations)
- **Loading States:** Spinner or skeleton screens, no complex animations

---

## Images

**Hero Image:**
- **Not Applicable:** This civic tool doesn't use a traditional hero. Instead, the home page leads with a **mission statement banner** (text-only, bg-blue-50, py-8, centered) followed immediately by the development feed.

**Content Images:**
- **Development Photos:** User-uploaded via community reports; displayed in gallery grid on detail pages
- **Business Directory:** Optional business photos in card thumbnails
- **Placeholder Strategy:** Use simple colored rectangles with icons (building icon for developments, storefront for businesses) when no images exist

---

## Additional Specifications

**Accessibility:**
- WCAG 2.1 AA compliance: 4.5:1 contrast for text, 3:1 for UI components
- Keyboard navigation with visible focus rings (ring-2 ring-blue-500)
- Screen reader labels on all interactive elements
- Form errors announced to assistive tech

**Offline UI Indicators:**
- **Status Bar:** Subtle banner at top when offline (bg-gray-800 text-white py-1 text-sm)
- **Queued Actions Badge:** Show count of pending signatures to sync (amber dot with number)

**Responsive Behavior:**
- **Mobile:** Single column, stacked filters, bottom nav consideration
- **Tablet:** 2-column grids, side filters in drawer
- **Desktop:** 3-column grids, persistent filter sidebar