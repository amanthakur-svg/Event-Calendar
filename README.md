# Event Calendar Scheduler

A modern, dynamic, and animated event calendar scheduler built with React and Tailwind CSS.

## Features

✨ **Dynamic Calendar**
- Interactive month view with navigation
- Click any date to add/manage events
- Visual indicators for today's date
- Smooth animations and transitions

📅 **Event Management**
- Add, edit, and delete events
- Set event title, time, and description
- Choose from 6 color themes
- View all events for selected date

🎨 **Beautiful UI**
- Responsive design (mobile, tablet, desktop)
- Gradient backgrounds and modern styling
- Smooth animations and hover effects
- Dark mode ready Tailwind CSS

⚡ **Performance**
- Fast and lightweight
- Built with Vite for optimized bundling
- Smooth 60fps animations

## Installation

1. **Clone or extract the project**
   ```bash
   cd "d:\Aman Thakur\Calender"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## Usage

### Adding an Event
1. Click on any date in the calendar
2. Fill in the event details (title, time, description)
3. Choose a color for the event
4. Click "Create Event"

### Editing an Event
1. Click on an event in the events list
2. Click the edit icon (pencil)
3. Modify the details
4. Click "Update Event"

### Deleting an Event
1. Hover over an event in the list
2. Click the delete icon (trash)
3. Event will be removed immediately

### Navigation
- Use the arrow buttons to navigate between months
- Click any date to view/add events for that day

## Project Structure

```
src/
├── components/
│   ├── Calendar.jsx       # Main calendar component
│   ├── EventModal.jsx     # Add/Edit event modal
│   └── EventList.jsx      # Display events for selected date
├── icons/
│   └── Icons.jsx          # SVG icon components
├── App.jsx                # Main app component
├── index.css              # Global styles
└── main.jsx               # React entry point

```

## Technologies

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **PostCSS** - CSS processing

## Customization

### Adding More Colors
Edit `src/components/EventModal.jsx` and `src/components/EventList.jsx` to add more color options.

### Changing Animations
Animations are defined in `tailwind.config.js`. Modify the `keyframes` section to create custom animations.

### Styling
All styling is done with Tailwind CSS classes. Modify `tailwind.config.js` for theme customization.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Future Enhancements

- [ ] Local storage persistence
- [ ] Recurring events
- [ ] Event reminders/notifications
- [ ] Multiple calendar views (week, day)
- [ ] Event categories/tags
- [ ] Export to iCal format
- [ ] Dark mode toggle

## License

MIT

## Author

Created with ❤️ for event management
