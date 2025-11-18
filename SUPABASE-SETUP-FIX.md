# Fix Supabase Email Authentication Redirect

## Problem
When you click the confirmation link in your email, Supabase redirects to `localhost:3000` instead of your actual app URL.

## Solution
You need to configure the allowed redirect URLs in your Supabase project settings.

## Step-by-Step Fix

### 1. Go to Supabase Authentication Settings

1. Open your Supabase project: https://supabase.com/dashboard
2. Select your Freedom List App project
3. In the left sidebar, click **Authentication** (user icon)
4. Click on **URL Configuration**

### 2. Configure Site URL

Find the **Site URL** field and set it to your deployed app URL:

**For GitHub Pages:**
```
https://michaeldrevenstedt.github.io/freedom-list-app/
```

**For local development (if testing locally):**
```
http://localhost:8080
```
or
```
http://127.0.0.1:8080
```
(Use whatever port you're serving your local files on)

### 3. Configure Redirect URLs

Scroll down to **Redirect URLs** and add ALL of these URLs (one per line):

```
https://michaeldrevenstedt.github.io/freedom-list-app/
https://michaeldrevenstedt.github.io/freedom-list-app/index.html
http://localhost:8080/
http://localhost:8080/index.html
http://127.0.0.1:8080/
http://127.0.0.1:8080/index.html
http://localhost:5500/
http://localhost:5500/index.html
```

**Note:** Add different localhost ports depending on how you're running your app locally:
- Port `8080` - Common Python HTTP server
- Port `5500` - VS Code Live Server extension
- Port `3000` - Create React App, Next.js, etc.

### 4. Save Your Changes

Click **Save** at the bottom of the page.

### 5. Test Again

1. Sign up with a new email or request a password reset
2. Click the link in your email
3. You should now be redirected to your actual app URL, not localhost:3000

## Why This Happens

Supabase defaults to `localhost:3000` as a common development URL. You need to explicitly configure the allowed redirect URLs for your production deployment.

## Additional Notes

### Wildcards Are NOT Supported
You cannot use wildcards like `*.github.io` - you must list each exact URL.

### Include Both With and Without index.html
Some email clients may add or remove the `/index.html` part, so include both versions.

### HTTP vs HTTPS
- GitHub Pages uses HTTPS (secure)
- Local development usually uses HTTP
- Add both if you plan to test locally

## Still Having Issues?

### Check Email Confirmation Settings

If you want to disable email confirmation for testing (NOT recommended for production):

1. Go to **Authentication** → **Providers**
2. Click on **Email**
3. Toggle OFF **Enable email confirmations**
4. Click **Save**

**Warning:** This allows anyone to sign up without verifying their email. Only use for testing!

### Check Your Current Settings

To see what URL Supabase is using:
1. Go to **Authentication** → **URL Configuration**
2. Look at the **Site URL** - this is where users are redirected after email confirmation
3. Look at **Redirect URLs** - these are the allowed callback URLs

## Testing Locally

If you want to test the app on your local machine:

1. Use Python's built-in HTTP server:
   ```bash
   cd /Users/michaeldrevenstedt/Code/freedom-list-app
   python3 -m http.server 8080
   ```

2. Or use VS Code's Live Server extension:
   - Install "Live Server" extension
   - Right-click on `index.html`
   - Click "Open with Live Server"

3. Make sure the port matches what you added to Supabase redirect URLs!

## Summary

The fix is simple - just add your GitHub Pages URL to the Supabase redirect URLs:

**Supabase Dashboard → Authentication → URL Configuration → Add:**
```
https://michaeldrevenstedt.github.io/freedom-list-app/
```

Then click **Save** and try the email confirmation again!
