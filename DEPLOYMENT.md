# 🚀 Deployment Guide: AMP Teacher to Netlify

## Prerequisites

✅ Node.js 18+ installed  
✅ A Netlify account (free at netlify.com)  
✅ This project folder on your computer

## Method 1: Netlify Drop (5 minutes, easiest)

Perfect for: Quick testing, sharing with one person, or if you're not familiar with Git.

### Steps:

1. **Build the project locally**
   ```bash
   cd amp-teacher
   npm install
   npm run build
   ```
   This creates a `dist` folder.

2. **Go to Netlify Drop**
   - Visit: https://app.netlify.com/drop
   - Log in if needed

3. **Drag and drop**
   - Drag the entire `dist` folder onto the page
   - Wait ~30 seconds

4. **Done!**
   - Netlify gives you a URL like `https://random-name-123456.netlify.app`
   - Share this URL with anyone
   - They can use the app immediately

### Pros:
- Super fast
- No Git required
- Works immediately

### Cons:
- Manual rebuild needed for updates
- Random URL each time (unless you configure it)

---

## Method 2: GitHub + Netlify (15 minutes, recommended)

Perfect for: Long-term use, automatic updates, professional deployment.

### Steps:

1. **Create a GitHub repository**
   - Go to github.com
   - Click "New repository"
   - Name it `amp-teacher` (or anything)
   - Make it Private if you want
   - Click "Create repository"

2. **Push your code to GitHub**
   ```bash
   cd amp-teacher
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/amp-teacher.git
   git push -u origin main
   ```

3. **Connect Netlify to GitHub**
   - Go to https://app.netlify.com
   - Click "Add new site" → "Import an existing project"
   - Click "GitHub"
   - Authorize Netlify if needed
   - Select your `amp-teacher` repository

4. **Configure build settings**
   Netlify should auto-detect these, but verify:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **Node version**: 18 or higher

5. **Deploy!**
   - Click "Deploy site"
   - Wait ~2 minutes
   - Your site is live!

6. **Customize your URL** (optional)
   - Click "Site settings"
   - Under "Site information", click "Change site name"
   - Pick a name like `my-amp-teacher`
   - Your URL becomes `https://my-amp-teacher.netlify.app`

### Pros:
- Automatic deployments when you push to GitHub
- Version control / history
- Easy rollback if something breaks
- Professional workflow
- Custom domain support (if you buy one)

### Cons:
- Requires Git knowledge
- Slightly longer initial setup

---

## Method 3: Netlify CLI (10 minutes, for developers)

Perfect for: Command-line lovers, automated deployments.

### Steps:

1. **Install Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify**
   ```bash
   netlify login
   ```
   This opens a browser to authorize.

3. **Initialize the site**
   ```bash
   cd amp-teacher
   netlify init
   ```
   - Choose "Create & configure a new site"
   - Pick your team
   - Give it a name
   - Build command: `npm run build`
   - Publish directory: `dist`

4. **Deploy**
   ```bash
   netlify deploy --prod
   ```

5. **Done!**
   - CLI shows you the live URL
   - Future deploys: just run `netlify deploy --prod` again

### Pros:
- Command-line workflow
- Great for automation/scripts
- Deploy from anywhere

### Cons:
- Requires CLI comfort
- Manual deploys (unless you set up CI/CD)

---

## After Deployment: Important Notes

### Data Storage

⚠️ **Important**: Each user's data is stored in their own browser's localStorage. This means:

- **You** visiting the site will have YOUR data
- **Student A** visiting the site will have THEIR data
- They don't share data automatically

This is actually perfect for:
- Personal use
- Each teacher has their own instance
- Multiple teachers can use the same URL independently

If you want to share data between devices:
1. Export from Device A (download JSON)
2. Import on Device B (upload JSON)

### Security

Since everything is client-side:
- ✅ No server to maintain
- ✅ No database to secure
- ✅ Data never leaves the user's browser
- ✅ Free hosting forever
- ⚠️ But also means no automatic backups

**Recommendation**: Export your data regularly!

### Custom Domain (Optional)

Want `ampteacher.com` instead of `something.netlify.app`?

1. Buy a domain (Namecheap, Google Domains, etc)
2. In Netlify: Site settings → Domain management → Add custom domain
3. Follow Netlify's DNS instructions
4. Done! Usually takes ~1 hour for DNS to propagate

---

## Updating Your Deployed Site

### If you used Method 1 (Drag & Drop):
```bash
npm run build
```
Then drag the `dist` folder to https://app.netlify.com/drop again.

### If you used Method 2 (GitHub):
```bash
git add .
git commit -m "Updated feature X"
git push
```
Netlify automatically rebuilds! Check the "Deploys" tab to watch progress.

### If you used Method 3 (CLI):
```bash
netlify deploy --prod
```

---

## Troubleshooting Common Issues

### "Build failed" on Netlify

**Check**:
1. Is your `package.json` valid JSON?
2. Run `npm run build` locally - does it work?
3. Check Netlify build logs for specific error

**Fix**:
- Ensure all dependencies are in `package.json`
- Make sure Node version is set (add this to `netlify.toml` if needed):
  ```toml
  [build.environment]
    NODE_VERSION = "18"
  ```

### "Page not found" when refreshing

This is normal for single-page apps. The `netlify.toml` file (already included) fixes this by redirecting all routes to `index.html`.

If it's not working:
1. Check `netlify.toml` exists in your project root
2. Verify the `redirects` section is present
3. Redeploy

### Data disappeared

Users' data is in their browser's localStorage:
- Clearing browser data = loses everything
- Using a different browser = different data
- Private/Incognito mode = temporary data

**Solution**: Export data regularly using the download button!

### SSL/HTTPS warnings

Netlify provides free SSL automatically. If you see warnings:
1. Wait 24 hours after deployment (SSL provisioning)
2. Check Netlify dashboard under "HTTPS"
3. Click "Verify DNS configuration" if using custom domain

---

## Performance Tips

Your app should be blazing fast because:
- ✅ Static files (no server processing)
- ✅ Vite's optimized build
- ✅ Netlify's global CDN

But if you want it even faster:
1. Enable Netlify's Asset Optimization (in Site settings)
2. Use Netlify's "Prerendering" for better SEO
3. Consider adding Service Workers for offline support

---

## Cost

💰 **$0**

Netlify's free tier includes:
- 100 GB bandwidth/month
- 300 build minutes/month
- Unlimited sites
- HTTPS automatically
- Deploy previews

More than enough for a personal teaching tool!

---

## Questions?

- **Netlify Docs**: https://docs.netlify.com
- **Vite Docs**: https://vitejs.dev
- **React Docs**: https://react.dev

---

**You're ready to deploy! Pick your method above and go for it! 🚀**
