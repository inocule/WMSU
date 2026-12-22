# Western Mindanao State University (WMSU) Website Redesign

A polished, editorial, responsive, and accessible static web experience for **Western Mindanao State University** (Normal Road, Baliwasan, Zamboanga City, Philippines), inspired by the institutional architecture of Columbia University, Brown University, and De La Salle University while preserving WMSU official crimson branding and verified public university content from `wmsu.edu.ph`.

---

## Summary of Changes & Additions

### 1. Editorial Redesign & Visual System
- Replaced the single-file Tailwind CDN prototype (`WMSU-Redesigned.html`, now redirected to `index.html`) with a modular, zero-build-dependency static architecture (`index.html`, `styles/tokens.css`, `styles/main.css`, `scripts/data.js`, `scripts/app.js`).
- Established reusable institutional design tokens in `styles/tokens.css` around official WMSU Crimson (`#8C001A` / `#640012`), Warm Stone (`#F6F4EF`), Editorial Ink (`#121316`), and Accent Gold (`#A97B23`), paired with **Cormorant Garamond**, **Source Serif 4**, and **IBM Plex Sans**.
- Removed prototype toolbars, heavy gradients, glassmorphism, and repetitive icon cards in favor of sharp institutional geometry (`0px` to `2px` corners), hairline rules, and balanced 100%-zoom spacing (`1120px` max container width, `14.5px` base scale on laptop viewports, `16px` on `1536px+` displays).
- Verified zero emdashes across all HTML, CSS, JavaScript, JSON, and Markdown files.

### 2. Navigation, Dropdowns & Persistent Portals
- **Dual-Tier Institutional Header:** Deep crimson utility bar (`Campus Life`, `Academic Calendar`, `Degree Finder`, `Transparency Seal`, `MyWMSU`, `Careers`, `Directory`, `Apply Now`) above a transparent-over-hero primary nav that transitions to a crisp white sticky bar on scroll.
- **Header Dropdown Menus:** Hover/click/keyboard-accessible dropdowns for **Academics**, **Admissions**, **Research**, **Governance**, and **About**, plus a full-screen institutional menu overlay and global search modal.
- **Homepage Dropdown Controls:**
  - Hero **Quick Gateway** dropdown (`I am looking for...`) for one-click navigation.
  - **Official Notices Filter** dropdown (`All Official Notices`, `BAC Procurement Only`, `University Advisories Only`).
  - **Colleges & Degree Programs** toolbar with **Discipline Cluster** dropdown, **Direct College Jump** dropdown (all 17 colleges), and live keyword filter.
- **Persistent Portals Strip:** Moved the 6-column Institutional Services & Portals Strip (`MyWMSU Portal`, `Freshman Pre-Admission`, `Graduate Pre-Admission`, `Online Registration`, `Online Advising`, `Online Enlistment`) globally above the footer so it remains accessible across every page and subpage with an active highlight indicator.

### 3. Official WMSU Imagery & Assets
- Replaced all procedural canvas/AI-generated imagery with real-world, locally stored photography and official WMSU assets (see `ASSETS.md`):
  - **Official WMSU Seal (`assets/images/wmsu-seal.jpg`):** Circularly cropped official university seal used across the header, navigation overlay, About page, and footer.
  - **Real Campus & University Photography:** Actual WMSU College of Teacher Education building on Normal Road, Baliwasan (`hero-campus.jpg`), real university study hall (`campus-students.jpg`), campus quad (`campus-courtyard.jpg`), library reading room (`campus-library.jpg`), microbiology laboratory (`campus-research.jpg`), and academic workshop (`news-seminar.jpg`).
  - **12 Cropped Board of Regents Portraits (`assets/images/bor/`):** Individually cropped portraits of all 12 WMSU Board of Regents members rendered in a responsive 4-column gallery on the Administration page.
  - **Official Accreditations & Internationalization Strip (`assets/images/wmsu-accreditations.png`):** Showcasing Certification International ISO 9001:2015 (PAB), GCED Cooperation Centre Philippines, WURI World's Universities with Real Impact, and QS Stars 3-Star Rating System.
  - **President's Corner Banner (`assets/images/presidents-corner-banner.jpg`):** Integrated into the Homepage leadership feature, report thumbnails, and the interactive quarterly report viewer.

### 4. Verified Institutional Subpages & Interactive Content
- **6 Distinct Online Service Portal Views (`#services`):** Each portal tile displays its own 4-step workflow, capabilities checklist, target audience, support office contact (TEC, Registrar, Admission Office), and launch link to `https://wmsu.edu.ph/`.
- **University Administration (`#administration`):** Full 12-member Board of Regents portrait gallery, real University Officials directory (CHED Chair-Designate Hon. Myrna Q. Mallari, President Dr. Ma. Carla A. Ochotorena, Board Secretary Dr. Al-Ghani D. Mohammad, and Vice Presidents Dr. Berhana I. Flores, Dr. Teresita A. Narvaez, Dr. Joselito D. Madroñal, Dr. Joel G. Fernando, and Dr. Fredelino M. San Juan), plus interactive **Quarterly Progress Reports** (4th, 3rd, 2nd, 1st Quarter 2025, and 1st Quarter 2024).
- **About (`#about`), Admissions (`#admissions`), Academics (`#academics`, `#college`), Research (`#research`), Campus Life (`#student-life`), Governance (`#governance`), Newsroom (`#news`, `#article`), Events (`#events`), Careers (`#careers`), and Contact (`#contact`):** Populated with verified WMSU data including all 17 colleges, CET/enrollment workflows, RA 10931 & STFAP scholarships, ISLA Project Basilan news, THE Impact Rankings 2026 & QS Stars, statutory governance disclosures (Transparency Seal, ARTA Citizen's Charter, RA 12009 BAC, FOI/DPO), CSC career requirements, and Zamboanga City trunklines/extensions.

### 5. Motion, Accessibility & Deployment
- Gentle scroll-linked hero parallax and IntersectionObserver editorial reveals that fully respect `prefers-reduced-motion`.
- Semantic landmarks, skip-to-content link, `aria-expanded` / `aria-modal` attributes, keyboard `Escape` support, and WCAG 2.1 AA contrast.
- Configured `vercel.json` with security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`), `cleanUrls`, and SPA fallback rewrites.

---

## Project Structure

```text
WMSU/
├── index.html                   # Main entry point (15 client-side views + persistent portals strip)
├── WMSU-Redesigned.html         # Redirect to index.html for backward compatibility
├── vercel.json                  # Vercel static hosting config, security headers & rewrites
├── styles/
│   ├── tokens.css               # Institutional colors, typography, spacing & motion tokens
│   └── main.css                 # Responsive editorial layouts, dropdowns, BOR gallery & animations
├── scripts/
│   ├── data.js                  # Verified WMSU colleges, news, portals, governance, reports & BOR data
│   └── app.js                   # Hash routing, parallax, reveals, dropdowns, search & renderers
├── assets/
│   └── images/
│       ├── wmsu-seal.jpg
│       ├── wmsu-accreditations.png
│       ├── presidents-corner-banner.jpg
│       ├── president-ochotorena.jpg
│       ├── hero-campus.jpg
│       ├── campus-courtyard.jpg
│       ├── campus-library.jpg
│       ├── campus-research.jpg
│       ├── campus-students.jpg
│       ├── news-seminar.jpg
│       └── bor/                 # 12 cropped Board of Regents portraits
├── ASSETS.md                    # Photography attribution and replacement guide
└── README.md
```

---

## Local Preview

```powershell
cd d:\Programming\WMSU
python -m http.server 8080
```

Open `http://localhost:8080/` in your browser.

---

## Deploying to Vercel

1. Push `d:\Programming\WMSU` to GitHub (`inocule/WMSU`).
2. Visit [vercel.com/new](https://vercel.com/new) and import **`inocule/WMSU`**.
3. Use the default static settings:
   - **Framework Preset:** `Other`
   - **Build Command:** *(leave empty)*
   - **Output Directory:** `.`
4. Click **Deploy**. Vercel automatically applies `vercel.json` and redeploys on every push to `main`.
