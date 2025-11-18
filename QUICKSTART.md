# Quick Start Guide

Get your Freedom List App running in 5 minutes!

## 1. Create Supabase Project (2 minutes)

1. Go to [supabase.com](https://supabase.com) and sign up/sign in
2. Click "New Project"
3. Enter project details and click "Create new project"
4. Wait for setup to complete

## 2. Get Your Credentials (1 minute)

1. In Supabase dashboard: **Settings** (gear icon) → **API**
2. Copy:
   - **Project URL**
   - **anon public** key

## 3. Configure the App (30 seconds)

Open `config.js` and paste your credentials:

```javascript
const SUPABASE_CONFIG = {
    url: 'YOUR_PROJECT_URL_HERE',
    anonKey: 'YOUR_ANON_KEY_HERE'
};
```

## 4. Set Up Database (1 minute)

1. In Supabase: **SQL Editor** → **New Query**
2. Copy all SQL from `database-setup.sql`
3. Paste and click **Run**

## 5. Launch! (30 seconds)

1. Open `index.html` in your browser
2. Click "Sign Up" and create an account
3. Start creating lists!

That's it! 🎉

---

For detailed instructions and troubleshooting, see [README.md](README.md)
