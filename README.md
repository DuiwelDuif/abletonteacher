# AMP Teacher - Ableton Music Production Teaching Tracker

A modern, ADHD/Autism-friendly web app for managing music production students, lesson plans, and teaching topics. Built specifically for Ableton Live instruction with neurodivergent-friendly design principles.

## ✨ Key Features

### For Teaching
- **Student Management**: Track multiple students with individual progress
- **Topic Organization**: Organize teaching content by 4 subjects (Tech, Listening, Performance, Artist)
- **Lesson Planning**: Create lessons with planned and covered topics
- **Student Notes**: Per-student notes and skill levels (1-5) for each subject
- **Teacher Reflection**: Track intentions, reflections, energy levels, and adjustments

### ADHD/Autism-Friendly Design
- **Clear Visual Hierarchy**: Distinct sections with clear boundaries
- **Reduced Cognitive Load**: Simplified interfaces, no overwhelming options
- **Persistent State**: All data saved locally, nothing lost between sessions
- **Export/Import**: Back up your data anytime
- **Print-Friendly**: Generate printable lesson summaries
- **Warm Color Palette**: Avoiding clinical blues, using organic earth tones

### Technical Features
- **Offline-First**: Works without internet connection
- **Local Storage**: All data stays on your device
- **No Backend Required**: Pure client-side React application
- **Netlify-Ready**: Deploy in minutes for free

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed on your computer
- A text editor (VS Code recommended)
- A Netlify account (free tier works great)

### Local Development

1. **Extract or clone this project**

2. **Install dependencies**
```bash
npm install
```

3. **Start development server**
```bash
npm run dev
```

4. **Open in browser**
   - Navigate to `http://localhost:5173`
   - The app will hot-reload as you make changes

### Building for Production

```bash
npm run build
```

This creates a `dist` folder with optimized production files.

## 📦 Deploy to Netlify

### Option 1: Drag & Drop (Easiest)

1. Run `npm run build` locally
2. Go to [Netlify Drop](https://app.netlify.com/drop)
3. Drag the `dist` folder onto the page
4. Done! Your site is live

### Option 2: GitHub Integration (Recommended)

1. Push your code to GitHub
2. Go to [Netlify](https://app.netlify.com)
3. Click "Add new site" → "Import an existing project"
4. Connect to GitHub and select your repository
5. Build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
6. Click "Deploy site"

Netlify will automatically rebuild when you push to GitHub!

### Option 3: Netlify CLI

```bash
# Install Netlify CLI globally
npm install -g netlify-cli

# Login to Netlify
netlify login

# Initialize site
netlify init

# Deploy
netlify deploy --prod
```

## 📖 How to Use

### First Time Setup

1. **Add Topics** (optional)
   - Go to Topics page
   - Click "Load Demo Topics" for starter content
   - Or add your own custom topics

2. **Add Students**
   - Go to Students page
   - Add each student's name
   - Students can be archived/restored later

3. **Create Your First Lesson**
   - From Home, click "New Lesson"
   - Or go to Lessons page and add one
   - Give it a title and date

### During a Lesson

1. **Open the lesson** from Lessons page or Home
2. **Record student progress**:
   - Select skill level (1-5) for each subject
   - Add notes about what they learned/struggled with
3. **Check off topics** you covered
4. **Add reflection notes**:
   - Intentions: What you planned to teach
   - Reflection: What went well/didn't
   - Energy: Rate the session's energy (1-5)
   - Next time: Adjustments for future

5. **Save** - All changes auto-save to your browser

### After Teaching

- **View student history**: Click any student to see their progress over time
- **Print lessons**: Open a lesson and click Print for a PDF-ready summary
- **Group lessons**: View by week/month/year to track patterns
- **Export data**: Download a backup JSON file from the header

## 🎨 Design Philosophy

This app was designed with neurodivergent users in mind:

- **Warm, Organic Colors**: Earth tones instead of harsh blues
- **Clear Typography**: Display serif for headings, clean sans-serif for body
- **Generous Spacing**: Reduced visual clutter
- **Strong Focus States**: Clear indication of where you are
- **Predictable Layouts**: Consistent patterns throughout
- **No Overwhelming Choices**: Limited options at each step

## 🔧 Customization

### Changing Colors

Edit `src/index.css` and modify the CSS variables:

```css
:root {
  --accent-primary: #d97941;  /* Main orange accent */
  --text-primary: #2d1810;    /* Dark brown text */
  --bg-primary: #fef9f3;      /* Warm off-white background */
  /* ... etc */
}
```

### Adding/Removing Subjects

Edit `src/utils/storage.js`:

```javascript
export const SUBJECTS = ['Tech', 'Listening', 'Performance', 'Artist'];
```

### Modifying Components

All components are in `src/components/`. Each has its own `.jsx` and `.css` file for easy customization.

## 📊 Data Management

### Where is data stored?

All data is stored in your browser's `localStorage`. It persists between sessions but is tied to:
- The specific browser you're using
- The specific domain/URL

### Backing Up Data

1. Click the download icon in the header
2. Saves a JSON file with all your data
3. Store it somewhere safe (cloud storage, external drive)

### Restoring Data

1. Click the upload icon in the header
2. Select your backup JSON file
3. Data is immediately restored

### Important Notes

- **Clearing browser data will delete everything**
- **Export regularly** if you're doing important work
- Different browsers = different data stores
- Consider syncing exports to cloud storage

## 🐛 Troubleshooting

### Data isn't saving
- Check if your browser allows localStorage
- Try a different browser
- Make sure you're not in Private/Incognito mode

### Netlify deployment fails
- Ensure `package.json` is valid JSON
- Check that all dependencies are listed
- Verify Node version is 18+

### Print view looks wrong
- Try Print Preview first
- Adjust margins in print dialog
- Use "Save as PDF" for best results

## 🎯 Roadmap / Future Ideas

Potential enhancements:
- CSV export for student progress data
- Calendar view of lessons
- Goal tracking per student
- Audio/video attachment support
- Multi-teacher support with sync
- Mobile app version

## 💝 Credits

Built with:
- React 18
- Vite
- Lucide Icons
- Love for teaching and neurodivergent-friendly design

Fonts:
- DM Serif Display (headings)
- Instrument Sans (body)

## 📄 License

This is a personal teaching tool. Feel free to fork, modify, and use for your own teaching needs.

## 🤝 Support

Having issues? Want to suggest features? 

- Check the Troubleshooting section above
- Review the code comments
- Modify the app to suit your needs - it's designed to be hackable!

---

**Happy Teaching! 🎵🎹**
