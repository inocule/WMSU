# Western Mindanao State University (WMSU) Website Redesign

An editorial, responsive, accessible static web experience for **Western Mindanao State University** (Zamboanga City, Philippines), inspired by the institutional architecture of Columbia University, Brown University, and De La Salle University while preserving WMSU crimson identity and verified public university content.

## Architecture

- `index.html`: Semantic multi-view university site (Homepage, About, Admissions, Academics, College Detail, Research, Campus Life, Administration, Good Governance, Newsroom, Article Detail, Online Services, Events, Careers, Contact & Directory).
- `styles/tokens.css`: Institutional design tokens (WMSU Crimson, Warm Stone, Editorial Ink, Cormorant Garamond + Source Serif 4 + IBM Plex Sans, crisp geometry, motion timing).
- `styles/main.css`: Responsive editorial layouts, transparent-to-solid dual-tier header, edge-to-edge feature strip, asymmetric newsroom, searchable 17-college grid, dark research split, and `prefers-reduced-motion` support.
- `scripts/data.js`: Verified WMSU institutional data (17 colleges, news stories, BAC notices, governance disclosures, portals, Zamboanga City contact directory).
- `scripts/app.js`: Hash-aware client-side navigation, gentle hero parallax, IntersectionObserver editorial reveals, search modal, college/news filtering, and accessible keyboard handling.
- `assets/images/`: Local campus photography (see `ASSETS.md` for official photo replacement guide).
- `vercel.json`: Vercel static site configuration with security headers and SPA fallback routing.

## Local Preview

Serve the folder with any static file server (for example):

```powershell
cd d:\Programming\WMSU
python -m http.server 8080
```

Then open `http://localhost:8080/`.

## Deploying to Vercel

1. Push `d:\Programming\WMSU` to your GitHub repository (`inocule/WMSU`).
2. Go to [vercel.com/new](https://vercel.com/new) and import **inocule/WMSU**.
3. Keep the default static settings:
   - **Framework Preset:** `Other`
   - **Build Command:** *(leave empty)*
   - **Output Directory:** `.`
4. Click **Deploy**. Vercel will automatically pick up `vercel.json`.
