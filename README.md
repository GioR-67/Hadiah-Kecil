# A Month of Us — Our Little Universe

A responsive anniversary website built with plain HTML, CSS, and JavaScript. It includes a matching game, an interactive scrapbook photo viewer, a paper-letter finale, optional music, and a particle-heart animation. No framework or build step is required.

## Run it locally

From this folder, run:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000> in your browser.

## Project files

- `index.html` — page structure, editable text, scrapbook entries, and photo paths.
- `style.css` — colors, typography, responsive layout, photo viewer, paper texture, and animations.
- `script.js` — matching game, scrapbook viewer, photo zoom, swipe navigation, optional music control, and particle-heart animation.
- `assets/music.mp3` — optional audio file, if you have permission to use it.
- `assets/memories/` — add the six photographs listed below.

## Add your photographs

Place your chosen photos in `assets/memories/` with these exact names:

```text
01-first-hello.jpg
02-calls-that-lasted.jpg
03-our-little-things.jpg
04-late-night-stories.jpg
05-little-updates.jpg
06-things-ahead.jpg
```

The scrapbook loads the photos automatically. JPG, PNG, and WebP are supported; when using a different extension, update the matching `data-photo` path on the related `.photo-frame` button in `index.html`.

Each photograph is interactive:

- Tap or click a photo to open its full-size viewer.
- Use **Zoom in** to inspect the image more closely; choose **Fit to frame** to return.
- Swipe left or right on a phone, or use the arrow controls / keyboard arrow keys, to browse the memories.
- Tap the close button or press Escape to return to the scrapbook.

Until a photo is added, its designed placeholder artwork remains in place, so the page will not show broken-image icons.

Only include photos and screenshots that both of you are comfortable sharing through a public website. Avoid private chat screenshots or personal details unless you have both agreed.

## Personalize the content

Edit the titles, dates, captions, and descriptions in each `.memory-note` article in `index.html`. The text shown in the enlarged photo viewer is taken from the matching card automatically. Replace the final letter with your own words whenever you're ready.

## Optional music

Add an audio file that you have permission to use as `assets/music.mp3`. The music button will play / pause it. Browsers require a user click before audio can start. An offline Spotify download cannot be used as a normal MP3 file in this project.

## Mobile checks

The layout includes responsive adjustments for narrow phones, including the iPhone 13's 390 CSS-pixel portrait viewport. Before sharing, test at 390 × 844 CSS pixels (iPhone 13 portrait), then check narrower 320–375 px and wider 430 px phone viewports. Finally, open the deployed page in Safari on an actual iPhone and tap through the game, photo viewer, music control, and final animation; browser chrome and audio permissions can differ from desktop previews.

## Publish with GitHub Pages

1. Create a GitHub repository and upload the contents of this folder (the files inside the folder, not the parent folder).
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. Wait for GitHub Pages to publish and open the URL shown in the Pages settings.

Anyone with the public GitHub Pages URL may be able to view the site and its photos. Share thoughtfully.
