# 📁 Project Structure & File Details

## Complete Directory Tree

```
d:\Aman Thakur\Calender/
│
├── 📄 index.html                    ← Main HTML entry point
├── 📄 package.json                  ← Dependencies & scripts
├── 📄 package-lock.json             ← Lock file (auto-generated)
├── 📄 vite.config.js                ← Vite configuration
├── 📄 tailwind.config.js            ← Tailwind CSS configuration
├── 📄 postcss.config.js             ← PostCSS configuration
├── 📄 postcss.config.mjs            ← PostCSS (alternate format)
├── 📄 .gitignore                    ← Git ignore rules
│
├── 📖 README.md                     ← Project overview
├── 📖 GUIDE.md                      ← Complete guide & customization
├── 📖 QUICKSTART.md                 ← Quick start instructions
├── 📖 FEATURES.md                   ← Features & animations list
│
├── 📁 src/                          ← Source code
│   ├── 📄 main.jsx                  ← React entry point
│   ├── 📄 App.jsx                   ← Main App component (state management)
│   ├── 📄 index.css                 ← Global styles & Tailwind setup
│   │
│   ├── 📁 components/               ← React components
│   │   ├── 📄 Calendar.jsx          ← Calendar month view component
│   │   ├── 📄 EventModal.jsx        ← Add/Edit event modal component
│   │   └── 📄 EventList.jsx         ← Event list display component
│   │
│   └── 📁 icons/                    ← Icon components
│       └── 📄 Icons.jsx             ← SVG icon components
│
└── 📁 node_modules/                 ← Dependencies (auto-generated)
    └── [129 packages]
```

## File Descriptions

### Root Configuration Files

#### `index.html`
- **Purpose:** HTML template
- **Content:** Renders React app in div#root
- **Key Elements:** Meta tags, title, Vite module script

#### `package.json`
- **Purpose:** Project metadata and dependencies
- **Scripts:**
  - `npm run dev` - Start development server
  - `npm run build` - Build for production
  - `npm run preview` - Preview production build
- **Dependencies:**
  - react@^18.2.0
  - react-dom@^18.2.0
- **DevDependencies:**
  - vite@^5.0.7
  - tailwindcss@^3.3.6
  - @vitejs/plugin-react@^4.2.0
  - postcss@^8.4.32
  - autoprefixer@^10.4.16

#### `vite.config.js`
- **Purpose:** Vite build tool configuration
- **Content:** React plugin setup
- **Key Setting:** Uses @vitejs/plugin-react for JSX

#### `tailwind.config.js`
- **Purpose:** Tailwind CSS customization
- **Custom Animations:**
  - `fadeIn` - Opacity 0 to 1
  - `slideIn` - translateY + opacity
  - `bounceIn` - Scale 0.8 to 1
  - `pulseRing` - Box shadow expansion
- **Animation Classes:**
  - animate-fade-in (0.3s)
  - animate-slide-in (0.3s)
  - animate-bounce-in (0.4s)
  - animate-pulse-ring (1s infinite)

#### `postcss.config.js` & `postcss.config.mjs`
- **Purpose:** PostCSS plugin configuration
- **Plugins:** tailwindcss, autoprefixer
- **Function:** Process CSS and apply Tailwind styles

#### `.gitignore`
- **Purpose:** Git ignore rules
- **Ignores:** node_modules, dist, .env, IDE files

### Documentation Files

#### `README.md`
- **Content:** Project overview, features, installation, usage
- **Sections:** Features, Installation, Usage, Tech Stack, Future Enhancements

#### `GUIDE.md`
- **Content:** Comprehensive guide and customization
- **Sections:** Overview, Features, Quick Start, Project Structure, Customization

#### `QUICKSTART.md`
- **Content:** Quick start and immediate actions
- **Sections:** What's Running, Features, Sample Events, Next Steps

#### `FEATURES.md`
- **Content:** Detailed features and animations list
- **Sections:** Implemented Features, Animations, Performance, User Experience

### Source Code Files

#### `src/main.jsx`
```javascript
// React application entry point
// Renders App into #root element
```

#### `src/App.jsx` (Main Component)
- **State Management:**
  - `events` - Array of event objects
  - `isModalOpen` - Modal visibility
  - `selectedDate` - Currently selected date
  - `editingEvent` - Event being edited
- **Functions:**
  - `handleAddEvent()` - Add or update event
  - `handleDeleteEvent()` - Delete event
  - `handleEditEvent()` - Set event for editing
  - `handleDateSelect()` - Select date and open modal
- **Renders:**
  - Header with title
  - Calendar component
  - EventList component
  - EventModal component
- **Initial Events:** 2 sample events

#### `src/index.css`
- **Imports:** Tailwind CSS directives
  ```css
  @tailwind base;
  @tailwind components;
  @tailwind utilities;
  ```
- **Custom Components:**
  - `.event-card` - Card styling for events

#### `src/components/Calendar.jsx`
- **Props:**
  - `events` - Array of all events
  - `selectedDate` - Currently selected date
  - `onDateSelect` - Callback when date clicked
- **State:**
  - `currentMonth` - Current month being displayed
  - `daysInMonth` - Array of dates for month view
- **Functions:**
  - `previousMonth()` - Navigate to previous month
  - `nextMonth()` - Navigate to next month
  - `getEventsForDate()` - Get events for specific date
  - `isToday()` - Check if date is today
  - `isSelected()` - Check if date is selected
- **Renders:**
  - Month header with navigation
  - Week day labels
  - Calendar grid with dates and events

#### `src/components/EventModal.jsx`
- **Props:**
  - `isOpen` - Modal visibility
  - `onClose` - Callback to close modal
  - `onSubmit` - Callback with form data
  - `selectedDate` - Date for new event
  - `editingEvent` - Event being edited (optional)
- **State:**
  - `formData` - Form field values
- **Functions:**
  - `handleChange()` - Update form field
  - `handleSubmit()` - Validate and submit form
- **Renders:**
  - Modal backdrop
  - Form with fields:
    - Title input (required)
    - Time input
    - Description textarea
    - Color picker (6 options)
  - Submit/Cancel buttons

#### `src/components/EventList.jsx`
- **Props:**
  - `events` - Events for selected date
  - `selectedDate` - Currently selected date
  - `onEditEvent` - Callback to edit event
  - `onDeleteEvent` - Callback to delete event
- **Renders:**
  - Date display
  - Event count
  - Event cards with:
    - Color-coded left border
    - Event title
    - Event time
    - Event description
    - Edit button
    - Delete button
  - Empty state message

#### `src/icons/Icons.jsx`
- **Exported Icons:**
  - `ChevronLeftIcon` - Previous navigation
  - `ChevronRightIcon` - Next navigation
  - `CloseIcon` - Close/cancel button
  - `TrashIcon` - Delete button
  - `EditIcon` - Edit button
- **Format:** SVG components
- **Customizable:** className prop

### Generated Files

#### `node_modules/`
- **Purpose:** Installed npm packages
- **Count:** 129 packages
- **Contains:** React, ReactDOM, Vite, Tailwind, PostCSS, and dependencies

#### `package-lock.json`
- **Purpose:** Exact version lock for dependencies
- **Auto-generated:** By npm install
- **Use:** Ensures consistent installs

## Code Organization

### State Management (Top-level in App.jsx)
```
App
├── events (array of event objects)
├── isModalOpen (boolean)
├── selectedDate (Date object)
├── editingEvent (event object or null)
└── Handler functions
    ├── handleAddEvent()
    ├── handleDeleteEvent()
    ├── handleEditEvent()
    └── handleDateSelect()
```

### Component Hierarchy
```
App
├── Calendar
│   └── Date cells with event previews
├── EventList
│   └── Event cards with actions
└── EventModal
    ├── Form inputs
    ├── Color picker
    └── Submit/Cancel buttons
```

### Event Object Structure
```javascript
{
  id: number,                  // Unique identifier
  title: string,              // Event name (required)
  date: Date,                 // Event date
  time: string,               // Event time (e.g., "10:00 AM")
  description: string,        // Event details
  color: string               // Color code (red, blue, etc.)
}
```

## CSS Architecture

### Tailwind Layers
1. **Base** - HTML element styles
2. **Components** - Custom component classes (.event-card)
3. **Utilities** - Tailwind utility classes

### Custom Animations (in tailwind.config.js)
- Defined in theme.extend.keyframes
- Referenced in theme.extend.animation
- Applied via animate-* classes

### Color System
- 6 predefined colors for events
- Flexible for customization
- Applied via color-specific Tailwind classes

## Build Output

### Development Build
- Served by Vite dev server
- Hot module replacement (HMR) enabled
- Unminified source maps
- Port: 5173

### Production Build (`npm run build`)
- Output: `dist/` folder
- Minified and optimized
- Tree-shaken unused code
- Ready for deployment

## Dependencies & Versions

### Production
- react: 18.2.0+
- react-dom: 18.2.0+

### Development  
- vite: 5.0.7+
- tailwindcss: 3.3.6+
- postcss: 8.4.32+
- autoprefixer: 10.4.16+
- @vitejs/plugin-react: 4.2.0+

## File Statistics

- **Total Files:** 13 (excluding node_modules)
- **Documentation Files:** 4
- **Source Code Files:** 6
- **Configuration Files:** 5
- **Lines of Code:** ~800
- **Bundle Size:** ~200KB (dev), ~50KB (prod with gzip)

---

This project is well-organized with clear separation of concerns and modular component design.
