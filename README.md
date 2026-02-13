## Valentine Web App 💌

A tiny, cutesy web app just for your girlfriend — with a playful "Be my Valentine?" landing page and a special countdown page for your **monthsary (Feb 13)** and **Valentine’s Day (Feb 14)**.

### Files

- `index.html` — Landing page that asks her to be my Valentine.
- `landing.js` — Logic for the buttons (the “No” turns into another “Yes” and both go to the next page).
- `memories.html` — The countdown + blurred memories overview.
- `data.js` — All the content you customize (titles, images, letters).
- `memories.js` — Countdown logic + making each blurred card clickable.
- `letter.html` — The clear, full love-letter page for a single memory.
- `letter.js` — Picks the right letter based on which card was clicked.
- `styles.css` — Shared cute, soft design for all pages.

### How the flow works

1. Open `index.html` in a browser.
2. When she clicks **Yes** (or even tries to click **No**), she’s taken to `memories.html`.
3. `memories.html` shows two countdowns:
   - One for **February 13** (your monthsary)
   - One for **February 14** (Valentine’s Day)
   The countdown uses her current local time (browser time zone).
4. Under each countdown are multiple **entries** (photo + title + letter) that you can customize.

### Customizing the letters and images

Open `data.js` and look for:

```js
const entriesConfig = {
  feb13: [
    {
      title: "The day we began ♡",
      image: "https://your-image-url-here",
      text: "Your custom message here...",
    },
    // add more objects for more entries
  ],
  feb14: [
    {
      title: "My Valentine, always",
      image: "https://your-image-url-here",
      text: "Another custom message here...",
    },
  ],
};
```

- **To change an entry**: edit `title`, `image`, and `text`.
- **To add more entries**: add more objects to the `feb13` or `feb14` arrays.
- **Images**: you can use links from anywhere (e.g. uploaded to Google Drive with direct links, Imgur, or any image host).

### Running with a local server (optional)

You can just double-click `index.html` and open it in a browser.  
If you prefer a local server:

```bash
cd d:\Valen
npm install serve --save-dev
npm run start
```

Then open the shown `http://localhost:...` URL in your browser.

