# Freedom List App

A modern, flexible list-making application with drag-and-drop functionality, multiple lists support, and real-time cloud synchronization powered by Supabase.

## Features

- **Intuitive Interface**: Clean, modern design with smooth animations
- **Smart Input Fields**: Automatically creates new fields as you type, removes empty ones
- **Drag & Drop**: Easily reorder items by dragging them
- **Multiple Lists**: Create, switch between, rename, and delete multiple lists
- **Cloud Sync**: All data syncs to Supabase in real-time across all your devices
- **User Authentication**: Secure email/password authentication with Supabase
- **Auto-Save**: Changes are automatically saved as you type
- **Responsive Design**: Works beautifully on desktop, tablet, and mobile
- **Private Data**: Row Level Security ensures users only see their own data

## Project Structure

```
freedom-list-app/
├── index.html          # Main HTML structure
├── styles.css          # All styling and responsive design
├── script.js           # App logic, Supabase integration, drag-and-drop
├── config.js           # Supabase configuration (you'll add your keys here)
├── images/
│   └── header-bg.jpg   # Header background image (replace with your own)
└── README.md           # This file
```

## Setup Instructions

### Step 1: Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Click "Start your project" and sign up/sign in
3. Click "New Project"
4. Fill in:
   - **Project Name**: "Freedom List App" (or any name you like)
   - **Database Password**: Create a strong password (save it somewhere safe)
   - **Region**: Choose the closest to your location
5. Click "Create new project" and wait for it to finish setting up (1-2 minutes)

### Step 2: Get Your Supabase Credentials

1. In your Supabase project dashboard, click on the **Settings** icon (gear icon) in the left sidebar
2. Click on **API** in the settings menu
3. You'll see two important values:
   - **Project URL** (looks like: `https://xxxxxxxxxxxxx.supabase.co`)
   - **anon public** key (a long string of characters)
4. Copy these values - you'll need them in the next step

### Step 3: Configure the App

1. Open the `config.js` file in your project
2. Replace the placeholder values with your actual credentials:

```javascript
const SUPABASE_CONFIG = {
    url: 'https://your-project-id.supabase.co',  // Replace with your Project URL
    anonKey: 'your-anon-public-key-here'         // Replace with your anon public key
};
```

**IMPORTANT**: Only use the **anon/public** key, NOT the service_role key!

### Step 4: Create Database Tables

1. In your Supabase dashboard, click on the **SQL Editor** icon in the left sidebar
2. Click **New Query**
3. Copy and paste the following SQL code:

```sql
-- Create the lists table
CREATE TABLE lists (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create the items table
CREATE TABLE items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    list_id UUID REFERENCES lists(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    text TEXT NOT NULL,
    position INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_lists_user_id ON lists(user_id);
CREATE INDEX idx_items_list_id ON items(list_id);
CREATE INDEX idx_items_user_id ON items(user_id);
CREATE INDEX idx_items_position ON items(position);
```

4. Click **Run** to execute the SQL

### Step 5: Set Up Row Level Security (RLS)

This ensures users can only see and modify their own data.

1. In the SQL Editor, create a **New Query**
2. Copy and paste the following SQL code:

```sql
-- Enable Row Level Security on both tables
ALTER TABLE lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;

-- Policy for lists table: users can only see their own lists
CREATE POLICY "Users can view their own lists"
    ON lists FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own lists"
    ON lists FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own lists"
    ON lists FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own lists"
    ON lists FOR DELETE
    USING (auth.uid() = user_id);

-- Policy for items table: users can only see their own items
CREATE POLICY "Users can view their own items"
    ON items FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own items"
    ON items FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own items"
    ON items FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own items"
    ON items FOR DELETE
    USING (auth.uid() = user_id);
```

3. Click **Run** to execute the SQL

### Step 6: Enable Email Authentication

1. In your Supabase dashboard, go to **Authentication** (user icon in left sidebar)
2. Click on **Providers**
3. Make sure **Email** is enabled (it should be by default)
4. **Optional**: You can disable email confirmation for testing:
   - Go to **Authentication** → **Settings**
   - Under "Email Auth", toggle off "Enable email confirmations"
   - This allows instant sign-up during development (re-enable for production!)

### Step 7: Replace the Header Image (Optional)

1. Find an image you like for the header background
2. Save it as `header-bg.jpg` in the `images/` folder
3. The current placeholder is an SVG that you can replace with any JPG, PNG, or other image format

### Step 8: Test the App

1. Open `index.html` in a web browser
2. You should see the login screen
3. Click "Sign Up" and create an account with your email and password
4. If email confirmation is enabled, check your email and click the confirmation link
5. Sign in and start creating lists!

## Deployment

You can deploy this app to any static hosting service:

### Deploy to Netlify

1. Install the Netlify CLI: `npm install -g netlify-cli`
2. In the project folder, run: `netlify deploy`
3. Follow the prompts to create a new site
4. For production deployment: `netlify deploy --prod`

### Deploy to Vercel

1. Install Vercel CLI: `npm install -g vercel`
2. In the project folder, run: `vercel`
3. Follow the prompts to deploy

### Deploy to GitHub Pages

1. Create a new repository on GitHub
2. Push your code to the repository
3. Go to repository Settings → Pages
4. Select the branch to deploy from (usually `main`)
5. Your site will be available at `https://yourusername.github.io/repository-name`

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

## Troubleshooting

### "Please configure your Supabase credentials" error
- Make sure you've updated `config.js` with your actual Supabase URL and anon key
- Check that there are no typos in the credentials

### "Failed to sign in" error
- Check that your email and password are correct
- If you just signed up, check your email for a confirmation link (if confirmations are enabled)

### Items not saving
- Check your browser console for errors (F12 → Console tab)
- Verify that RLS policies are set up correctly in Supabase
- Make sure you're signed in

### Drag and drop not working
- Make sure you're clicking and holding the ☰ drag handle
- Try on a different browser to rule out browser-specific issues

### Can't see my data on another device
- Make sure you're signed in with the same account
- Check your internet connection
- Try refreshing the page

## Database Schema

### `lists` Table
- `id` (UUID): Unique identifier
- `user_id` (UUID): Reference to the user who owns this list
- `name` (TEXT): Name of the list
- `created_at` (TIMESTAMP): When the list was created

### `items` Table
- `id` (UUID): Unique identifier
- `list_id` (UUID): Reference to the parent list
- `user_id` (UUID): Reference to the user who owns this item
- `text` (TEXT): The item's content
- `position` (INTEGER): Order of the item in the list
- `created_at` (TIMESTAMP): When the item was created

## Technologies Used

- **HTML5**: Semantic markup and drag-and-drop API
- **CSS3**: Modern styling with flexbox, animations, and responsive design
- **Vanilla JavaScript**: No frameworks - pure, clean JavaScript
- **Supabase**: Backend-as-a-Service for authentication, database, and real-time sync
- **PostgreSQL**: Database (provided by Supabase)

## Security

- All authentication handled securely by Supabase
- Row Level Security (RLS) ensures data privacy
- Only the public anon key is exposed in the frontend
- All database operations are validated server-side by Supabase

## Future Enhancements

Potential features you could add:

- Markdown support in items
- Item checkboxes for todo-list functionality
- List sharing/collaboration
- List templates
- Search and filter items
- Export lists to PDF/CSV
- Dark mode
- Keyboard shortcuts
- Undo/redo functionality
- Item due dates and reminders

## License

This project is free to use and modify for personal and commercial purposes.

## Support

If you encounter any issues:

1. Check the Troubleshooting section above
2. Review the browser console for error messages
3. Verify your Supabase setup in the Supabase dashboard
4. Check that all SQL scripts ran successfully

Enjoy organizing your thoughts with Freedom List App!
