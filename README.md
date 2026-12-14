# Solène — AI-Inspired Skin Analysis & Beauty Recommendation Platform

A modern, lightweight, responsive B2C beauty and skincare consultation website built with **Vanilla JavaScript (ES6+), HTML5, and CSS3 only** — zero frameworks, zero npm dependencies, and zero build step.

> **Important Non-Medical & Simulation Notice:** Solène provides a clearly labeled **simulated skin analysis demonstration** for educational and beauty-discovery purposes only. It does **not** use a clinical AI diagnostic model, does **not** diagnose skin diseases, and does **not** offer medical prescriptions.

---

## Project Structure

```text
beauty-skin-analysis/
├── index.html                    # Public landing page (Hero, About, How It Works, Features, Preview, Catalog, Testimonials, Microblog, Footer)
├── analysis.html                 # Interactive facial photo upload/camera capture & simulated Skin Analysis dashboard
├── admin.html                    # Demonstration Admin Studio (Login, KPIs & Stats, Product CRUD, Categories, Microblog CRUD)
├── vercel.json                   # Zero-build static deployment config for Vercel (cleanUrls enabled)
├── netlify.toml                  # Zero-build static deployment config + security headers for Netlify
├── .nojekyll                     # Disables Jekyll processing on GitHub Pages
├── README.md                     # Documentation & deployment guide
├── css/
│   ├── style.css                 # Shared design system, bento grid, modals, toasts, responsive rules & reduced-motion support
│   ├── analysis.css              # Skin Analysis workspace, photo preview, score ring & report dashboard styles
│   └── admin.css                 # Admin Login, KPI grid, tables & CRUD modal styles
├── js/
│   ├── data.js                   # Seed dataset (12 products across 9 categories, 6 articles, categories & demo stats)
│   ├── storage.js                # Browser localStorage persistence layer, CRUD operations, JSON export & demo reset
│   ├── recommendation.js         # Dynamic scoring engine matching live catalog items to skin type, concerns, tone & finish
│   ├── analysis-engine.js        # Separated modular facial analysis engine (simulated mode + future AI API integration hook)
│   ├── motion.js                 # Lightweight scroll-responsive Three.js motion (WebGPU check + WebGL + 2D fallback)
│   ├── main.js                   # Public page interactivity (nav drawer, dynamic product filters, modals, blog reader)
│   ├── analysis.js               # Image validation, camera capture, loading flow, report renderer & saved history
│   └── admin.js                  # Demo login/logout, analytics charts, Product/Category/Blog CRUD & reset flow
└── assets/
    └── images/                   # Editorial SVG visuals for hero, demo portrait, 12 products & 5 blog covers
```

---

## Running Locally

No `npm install` or build command is required.

### Option A: Open Directly in Browser
1. Extract `beauty-skin-analysis.zip`.
2. Double-click `index.html` to open it in any modern browser.
   *(Note: Live device camera access via `getUserMedia` requires `http://localhost` or `https://` in most browsers. Photo file upload and the Demo Portrait work on `file://` as well.)*

### Option B: Run Any Lightweight Static Server (Recommended for Camera Testing)
- **Python 3:**
  ```bash
  python3 -m http.server 8080
  ```
  Then visit `http://localhost:8080`.
- **VS Code Live Server:** Right-click `index.html` → **Open with Live Server**.

---

## Testing the Skin Analysis Demonstration

1. Open `analysis.html` (or click **Analyze My Skin** from the header).
2. Add a facial photo using any of three methods:
   - **Browse / Drag & Drop** a `JPG`, `JPEG`, or `PNG` image (max 5 MB; invalid types and oversized files show clear error states).
   - **Use Camera** to capture a live frame locally (requires `localhost` or HTTPS and browser camera permission).
   - **Use Demo Portrait** to test immediately with the bundled studio portrait illustration.
3. Optionally refine your **Skin Type**, **Visible Skin Concerns**, **Skin Tone**, **Undertone**, **Makeup Finish**, and **Budget** preferences.
4. Click **Run Simulated Skin Analysis** to view:
   - Skin type classification & radial balance score.
   - Seven visible concern focus indicators.
   - Personalized AM & PM skincare routine.
   - Dynamically scored **Skincare** and **Makeup** recommendations pulled from `localStorage`.
5. Click **Save Analysis Summary** to store a privacy-safe text/metric summary locally (your facial image is **not** permanently stored).

---

## Demonstration Admin Login Credentials

Open `admin.html` (or click **Admin Studio (Demo)** in the footer):

- **Email:** `admin@soleneskin.demo`
- **Password:** `SoleneDemo2026!`

*(An **Autofill Demo Credentials** button is also included on the login card for quick evaluation.)*

> **Security Note:** This login uses browser `sessionStorage` strictly for client-side demonstration purposes. Do **not** use client-side password checks as production authentication.

---

## Resetting Demonstration Data

Because all products, categories, articles, saved summaries, and statistics persist in your browser's `localStorage`:

1. Sign in to `admin.html`.
2. Click **Reset Demo Data** in the top-right action bar and confirm.
3. All default products, categories, beauty tips, and sample statistics are immediately restored.

*(Alternatively, clear site data in your browser's DevTools → Application → Local Storage.)*

---

## Deploying Out of the Box

All asset links use relative paths (`./css/...`, `./js/...`, `./assets/...`), so the project deploys cleanly with **zero code changes**.

### 1. Vercel
- **Included config:** `vercel.json` (`cleanUrls: true`, no build command).
- **Steps:**
  1. Push this folder to a Git repository (or install Vercel CLI and run `vercel`).
  2. In Vercel Dashboard, click **Add New → Project** and import your repo.
  3. Leave **Framework Preset** as `Other` and **Build Command** empty.
  4. Click **Deploy**.

### 2. Netlify
- **Included config:** `netlify.toml` (publishes `.` with `X-Frame-Options`, `X-Content-Type-Options`, and `Referrer-Policy` headers).
- **Steps:**
  1. Drag and drop the extracted project folder directly onto [app.netlify.com/drop](https://app.netlify.com/drop), **or** connect your GitHub repository.
  2. Netlify automatically reads `netlify.toml` — no build command needed.

### 3. GitHub Pages
- **Included config:** `.nojekyll` and relative asset paths for project sites (`https://<username>.github.io/<repo>/`).
- **Steps:**
  1. Create a new GitHub repository and upload all extracted files (ensuring `index.html` and `.nojekyll` sit in the repository root).
  2. Go to **Settings → Pages**.
  3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
  4. Select your branch (e.g., `main`) and folder `/ (root)`, then click **Save**.
  5. Your live site will publish at `https://<username>.github.io/<repo>/`.

---

## Limitations of Simulated Skin Analysis & Privacy Architecture

- **Simulated Analysis Engine (`js/analysis-engine.js`):** The current engine runs entirely in the browser using lightweight local lighting/tone sampling (HTML5 Canvas) combined with user-selected skin characteristics. It is designed as an interactive beauty consultation demonstration and **does not** perform medical-grade computer vision or dermatological diagnosis.
- **Future AI API Integration:** Facial analysis logic is cleanly decoupled inside `js/analysis-engine.js` (`window.SoleneAnalysisEngine.analyzeFace`). A real server-side vision API can be connected there in the future, protected by an explicit `consentForExternalApi` guard so facial photos are never transmitted externally without user permission.
- **Privacy by Default:** Uploaded or camera-captured facial images remain only in active browser memory and are automatically discarded when you remove the photo or close the tab.
