# Freedom List App

A modern, flexible list-making application with drag-and-drop functionality and multiple lists support. It runs entirely in your browser — no backend, no account, no configuration. Your data is stored privately in your browser's localStorage.

## Features

- **No Setup Required**: Open the page and start making lists — no sign-up, no server
- **Intuitive Interface**: Clean, modern design with smooth animations
- **Smart Input Fields**: Automatically creates new fields as you type, removes empty ones
- **Drag & Drop**: Easily reorder items by dragging them
- **Multiple Lists**: Create, switch between, rename, and delete multiple lists
- **Auto-Save**: Changes are automatically saved as you type
- **Backup & Restore**: Export all your lists to a JSON file and import them on any device
- **Private by Default**: Your data never leaves your browser
- **Responsive Design**: Works beautifully on desktop, tablet, and mobile

## Project Structure

```
freedom-list-app/
├── index.html          # Main HTML structure
├── styles.css          # All styling and responsive design
├── script.js           # App logic, localStorage persistence, drag-and-drop
├── images/
│   └── header-bg.jpg   # Header background image (replace with your own)
├── .github/
│   └── workflows/
│       └── deploy-pages.yml  # Automatic deployment to GitHub Pages
└── README.md           # This file
```

## Running Locally

Just open `index.html` in a web browser. That's it — there is nothing to install or configure.

## Deploying to GitHub Pages

This repository includes a GitHub Actions workflow that automatically publishes the app to GitHub Pages every time you push to `main`.

One-time setup:

1. On GitHub, go to your repository's **Settings → Pages**
2. Under **Build and deployment → Source**, select **GitHub Actions**
3. Push to `main` (or run the "Deploy to GitHub Pages" workflow manually from the Actions tab)

Your app will be available at `https://yourusername.github.io/repository-name/`.

## How to Use

### Creating Lists

1. Click the **"+ New List"** button
2. Enter a name for your list
3. The list will be created and automatically selected

### Managing Lists

- **Switch Lists**: Use the dropdown menu to select different lists
- **Rename**: Click the ✏️ icon and enter a new name
- **Delete**: Click the 🗑️ icon (will ask for confirmation)

### Adding Items

- Simply start typing in the bottom-most input field
- A new empty field will automatically appear below
- No need to click "Add" - items save automatically as you type!

### Reordering Items

- Click and hold the ☰ drag handle on the left of any item
- Drag it to a new position
- Release to drop it in place
- Changes save automatically

### Editing Items

- Click into any field and start typing
- Changes auto-save after you stop typing (500ms delay)

### Deleting Items

- Click the ✕ button that appears when you hover over an item
- Or simply clear all text from the field (except the bottom-most field)

### Backing Up and Moving Your Data

Your lists live in the browser you created them in. To back them up or move them to another device or browser:

1. Click the ⬇️ button to download all your lists as `freedom-list-backup.json`
2. On the other device/browser, click the ⬆️ button and select the backup file
3. **Note**: Importing replaces all existing lists in that browser

## How Data Storage Works

All lists and items are saved in your browser's **localStorage** under the key `freedomListData`. This means:

- Your data is private — it never leaves your device
- No internet connection is needed after the page loads
- Data persists between visits in the same browser
- Data does **not** sync automatically between devices or browsers — use export/import for that
- Clearing your browser's site data will erase your lists, so export a backup now and then

## Troubleshooting

### My lists disappeared
- Make sure you're using the same browser (and not a private/incognito window)
- Check that you haven't cleared the site's browsing data
- If you have a backup file, use the ⬆️ import button to restore it

### Drag and drop not working
- Make sure you're clicking and holding the ☰ drag handle
- Try on a different browser to rule out browser-specific issues

### Items not saving
- Check your browser console for errors (F12 → Console tab)
- Private/incognito windows may discard localStorage when closed

## Technologies Used

- **HTML5**: Semantic markup and drag-and-drop API
- **CSS3**: Modern styling with flexbox, animations, and responsive design
- **Vanilla JavaScript**: No frameworks - pure, clean JavaScript
- **localStorage**: Browser-native persistence, no backend required
- **GitHub Pages**: Free static hosting, deployed automatically via GitHub Actions

## Future Enhancements

Potential features you could add:

- Markdown support in items
- Item checkboxes for todo-list functionality
- List templates
- Search and filter items
- Export lists to PDF/CSV
- Dark mode
- Keyboard shortcuts
- Undo/redo functionality
- Item due dates and reminders

## License

This project is free to use and modify for personal and commercial purposes.

Enjoy organizing your thoughts with Freedom List App!
