# Audio Player - Simple & Elegant

A fully functional, lightweight audio player application built with vanilla HTML, CSS, and JavaScript. Perfect for personal use and easy to deploy on Netlify.

## Features

✅ **Play/Pause/Skip** - Full playback controls  
✅ **Volume Control** - Adjustable volume slider  
✅ **Progress Bar** - Seek through tracks  
✅ **Playlist Management** - Upload and manage multiple songs  
✅ **Responsive Design** - Works on desktop and mobile  
✅ **No Dependencies** - Pure vanilla JavaScript  
✅ **Local Storage** - Remembers playlist metadata  
✅ **Beautiful UI** - Modern gradient design  

## How to Use

### Locally

1. Clone or download this repository
2. Open `index.html` in your web browser
3. Click "📁 Add Songs" to upload audio files from your device
4. Select one or multiple audio files (MP3, WAV, OGG, M4A, FLAC)
5. Use the player controls to play, pause, skip, and adjust volume

### Upload to Netlify

1. **Via Git (Recommended)**
   - Push this repository to GitHub
   - Go to [netlify.com](https://netlify.com)
   - Click "New site from Git"
   - Connect your GitHub account and select this repository
   - Netlify will auto-detect the `netlify.toml` configuration
   - Deploy!

2. **Via Netlify Drop** (No Git required)
   - Drag and drop the entire folder to netlify.com/drop
   - Your site will be deployed instantly

3. **Via CLI**
   ```bash
   npm install -g netlify-cli
   netlify deploy --prod
   ```

## Folder Structure

```
.
├── index.html          # Main HTML file
├── style.css           # All styling
├── script.js           # Player functionality
├── netlify.toml        # Netlify configuration
├── package.json        # Project metadata
├── .gitignore          # Git ignore rules
└── README.md           # This file
```

## Supported Audio Formats

- MP3 (.mp3)
- WAV (.wav)
- OGG Vorbis (.ogg)
- MPEG-4 Audio (.m4a)
- FLAC (.flac)

## How to Add Songs

### Method 1: Browser Upload (Easiest)
1. Click "📁 Add Songs" button
2. Select audio files from your device
3. Files are loaded into the player's playlist

### Method 2: Drag & Drop (Future Enhancement)
Support for drag-and-drop functionality can be added

## Technical Details

- **No Backend Required** - Everything runs in the browser
- **No Installation** - Just open `index.html`
- **Mobile Friendly** - Responsive design works on all devices
- **Fast Loading** - Minimal CSS and JS, optimized for performance
- **Browser Compatibility** - Works on all modern browsers

## Browser Support

- Chrome/Chromium (Latest)
- Firefox (Latest)
- Safari (Latest)
- Edge (Latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Known Limitations

1. Songs are stored in browser memory only
2. Playlist doesn't persist across browser restarts (by design for privacy)
3. File size depends on browser memory limits (typically 500MB-2GB)
4. Some browsers may have CORS restrictions when loading local files

## Customization

### Change Colors
Edit the gradient colors in `style.css`:
```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

### Modify Layout
All styling is in `style.css` - easy to customize!

### Add Features
Extend `script.js` to add:
- Shuffle/Repeat modes
- Equalizer
- Visualizer
- Lyrics display
- Download functionality

## License

MIT License - Free to use and modify

## Support

For issues or suggestions, please create an issue in the repository.

---

**Happy Listening! 🎵**
