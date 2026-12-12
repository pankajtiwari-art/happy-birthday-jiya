# 25 September — Always Remembering You, Jiya

> *"Kuch tareekhein sirf calendar par nahi likhi hoti — woh dil ke sabse kareeb, hamesha zinda rehti hain."*  
> *"Some dates are not merely printed on a calendar — they live quietly inside the heart, forever."*

---

## A Dedication for Jiya

This project was created with endless love for my sister, **Jiya**, anchored around a date that never leaves my heart: **25 September**.

Life moves forward, cities change, and busy seasons come and go — yet every time September arrives, and on countless ordinary evenings in between, I find myself missing you deeply. I wanted to build something more lasting than a text message or a greeting card: a quiet, living corner on the internet that belongs completely to you.

Whenever you open this link — on **25 September**, on a late night when home feels far away, or on any afternoon when you just want to smile — know that every flickering candle, every glowing lantern, every illustrated memory, and every hidden star in this sky was crafted thinking of you.

---

## What Lives Inside This Keepsake

1. **The Midnight Threshold (Interactive Light Switch)**  
   The journey opens in a quiet starry dark room with a vintage brass light switch. Turning on the lights plays a warm chime and lifts the midnight curtain into a sunlit archival keepsake.

2. **Live 25 September Timekeeper & Bilingual Reading (English / Hinglish)**  
   A live tabular clock counts down every day, hour, minute, and second toward the next **25 September** (and switches automatically into a birthday banner when 25 September arrives), alongside a one-click **English / Hinglish** toggle across the entire experience.

3. **Chapter 01 — The Celebration Table (Interactive Cake, 3D Gift Box & Companion Bear)**  
   - **Blowable Birthday Candles:** Tap each flickering flame on the 3-tier strawberry-gold cake to blow it out with rising smoke wisps, trigger golden confetti, or relight the candles anytime.
   - **3D Ribboned Keepsake Gift Box:** Open the gift box to lift the lid, pop up the embossed *25 September · Happy Birthday Jiya* card, and unlock **5 heartfelt keepsake surprises** saved inside.
   - **Companion Bear:** Reacts live to every celebration moment.

4. **Chapter 02 — Sealed Archival Letters**  
   Three distinct letters sealed behind a `25 · IX` wax seal:
   - *On 25 September*
   - *When You Miss Home*
   - *When You Need Strength*  
   Includes both instant reading and a gentle word-by-word reveal.

5. **Chapter 03 — Curated Memory Archive & Lightbox Gallery**  
   Bespoke watercolor and gouache editorial illustrations paired with typographic memory plates, mood filters (*All Memories*, *25 September*, *Childhood*, *Saved Favorites*), keyboard-accessible fullscreen Lightbox viewer (`←`, `→`, `Esc`), and persistent favorites.

6. **Chapter 04 — The 25 September Night Sky Observatory & Sky Lantern Sanctuary**  
   - **Jiya's 9-Star Constellation:** Tap or click all 9 luminous stars across the September autumn sky (or use the star strip below) to connect the constellation, read 9 hidden star notes, and unlock a golden meteor shower.
   - **Release a Sky Lantern:** Type a personal wish or memory and watch a glowing paper lantern physically rise into the night sky. Every released lantern is saved automatically in your browser so it greets you when you return.
   - **Tap-to-Launch Fireworks:** Click anywhere in the open night sky for gentle golden and rose fireworks.

7. **Chapter 05 — Acoustic Music Box & Downloadable 25 September Keepsake Card**  
   - **Zero-Dependency Web Audio Music Box:** Real synthesized celesta melodies (*Happy Birthday Lullaby*, *25 September Nocturne*, and *Starlight Waltz*) generated cleanly inside the browser — no broken MP3 links.
   - **Downloadable Keepsake Card:** Generates and downloads a print-ready high-resolution PNG card featuring the 25 September constellation, Jiya's name, and her latest lantern wish so she can save it on her phone forever.

---

## Publishing on GitHub Pages (Step-by-Step)

This site is built with pure, zero-build-step standard web technologies (**HTML5, CSS3, native ES Modules, HTML5 Canvas, and Web Audio API**) with all relative asset paths (`./...`). That means **it works directly on GitHub Pages with zero build configuration and zero external backend**.

Follow these simple steps to publish and share the live link with Jiya:

1. **Push this repository to GitHub**  
   Upload or push all files (`index.html`, `style.css`, `js/`, `src/assets/images/`, `README.md`) to your GitHub repository (for example, `25-september-jiya`).
2. **Enable GitHub Pages**  
   - Open your repository on GitHub.
   - Go to **Settings** → **Pages** (in the left sidebar).
   - Under **Build and deployment → Source**, choose **Deploy from a branch**.
   - Select Branch: **`main`** and Folder: **`/ (root)`**, then click **Save**.
3. **Share the Live Link**  
   - Wait 1–2 minutes for GitHub to build your site.
   - Your published URL will appear at the top of the Pages settings screen:  
     `https://<your-username>.github.io/<your-repo-name>/`
   - Open it once on your phone to test, and then send the link to Jiya!

---

## Running Locally

If you want to preview or edit locally on your computer:

```bash
npm install
npm run dev
```

Then open `http://localhost:3000` in any modern desktop or mobile browser.

To run the automated unit tests and syntax checks:

```bash
npm test
npm run build
```

---

## Project Structure

```text
.
├── index.html                 # Semantic 5-chapter archival keepsake markup
├── style.css                  # Editorial design system, animations & responsive layout
├── js/
│   ├── app.js                 # Main interactive controller & accessibility bindings
│   ├── content.js             # Bilingual (English & Hinglish) letters, memories & star notes
│   ├── dateMath.js            # Pure 25 September live countdown & elapsed-day calculations
│   ├── storage.js             # Safe localStorage persistence for favorites, stars & lanterns
│   ├── audioEngine.js         # Zero-dependency Web Audio API music box & chimes
│   ├── celebrationCanvas.js   # Idle-stopping golden confetti & rose-petal canvas overlay
│   ├── skyCanvas.js           # Interactive 25 September constellation, lanterns & fireworks
│   └── keepsakeCard.js        # High-resolution archival PNG card generator
├── src/assets/images/         # Bespoke watercolor & gouache editorial illustrations
├── tests/core.test.js         # Automated Node unit tests for date math, storage & content
├── server.js                  # Lightweight local Express static server (port 3000)
└── README.md                  # Dedication & publishing guide
```

---

## Personalizing Later

Want to add a new letter, edit a memory, or add another surprise inside the gift box before sharing?
Open `js/content.js` — every letter, gift surprise, memory card, and constellation note is neatly organized in one place in both English and Hinglish.

---

*Built with love, nostalgia, and quiet gratitude — always remembering **25 September**, always remembering **Jiya**.*
