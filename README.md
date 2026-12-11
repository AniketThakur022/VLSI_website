# Spectrum VLSI Pvt Ltd — website

A static marketing + course-catalog website for Spectrum VLSI, a VLSI training company, with an animated
"live silicon" background (logic gates, flip-flops, MOSFETs, SRAM macros and QFP chips connected by
routed traces carrying glowing signal pulses) and a 3D isometric chip in the hero section.
Dark and light themes, switchable from the header (the visitor's choice is remembered; dark is the default).

**Live site:** <https://aniketthakur022.github.io/VLSI_website/> (GitHub Pages, redeployed automatically
on every push to the `claude/happy-pascal-xve8zc` branch).

No build step, no frameworks, no external requests: plain HTML, CSS and JavaScript with
self-hosted fonts.

---

## Pages

| File | What it is |
|---|---|
| `index.html` | Home: hero with 3D chip, skills marquee, chip-design-flow map (which role/course fits each stage), program tabs, "how you'll learn" with an animated timing diagram, learning path, professionals & teams, FAQ, enquiry form |
| `courses.html` | Full catalog with search and filters (type, audience, domain). Filters are kept in the URL, e.g. `courses.html?type=masterclass` or `courses.html?audience=students` |
| `course.html?c=<slug>` | Course detail page generated from the catalog data (overview, outcomes, curriculum, projects, skills, roles, program facts, "Save syllabus as PDF") |
| `404.html` | Not-found page (used automatically by GitHub Pages) |

## Preview it locally

From the project folder run a tiny static server and open the URL it prints:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>. (Double-clicking `index.html` also works, but browsers apply
stricter rules to `file://` pages — e.g. Chrome refuses the font *preload* hints there — so a local
server gives the exact result.)

## Customize

### 1. Brand
The company name is written directly into the HTML, so a rename is a find-and-replace of
`Spectrum VLSI` across all files. It appears in:
- every page `<title>`, `og:title` / `og:site_name` tags and the logo link's `aria-label`
  (`index.html`, `courses.html`, `course.html`, `404.html`);
- the header and footer wordmark `Spectrum <span>VLSI</span>` with the `Pvt Ltd` tag line
  (`index.html`, `courses.html`, `course.html` — the 404 page has no header or footer);
- the registered name `Spectrum VLSI Pvt Ltd`: footer copyright (3 pages), the form's consent sentence and
  meta description (`index.html`), the organisation data in `index.html` and the last line of `404.html`.

`brandName` and `legalName` in `assets/js/site-config.js` only affect course pages (their `<title>` and
their structured data). The logo mark (a chip with spectrum bars) is an inline SVG in each page
header/footer and in `assets/img/favicon.svg`.

### 2. Contact details and the enquiry form — `assets/js/site-config.js`
Everything left empty is **hidden** (no fake numbers or addresses are shown).

| Setting | Effect |
|---|---|
| `contactEmail` | Shows an email card; also used by the form if no endpoint is set |
| `phone` | Shows a "Call" card |
| `whatsappNumber` | Digits with country code (e.g. `91XXXXXXXXXX`). Adds WhatsApp links and a floating WhatsApp button |
| `address` | Shows a "Visit" card |
| `formEndpoint` | URL that accepts a POST of form data (a form-backend service or your own API). The success message is shown **only** if that server returns a 2xx status |
| `social.*` | LinkedIn / YouTube / Instagram icons in the footer |

**The form is not connected by default.** If neither `formEndpoint` nor `contactEmail` is set, the
form tells the visitor their enquiry was *not* sent. With only `contactEmail`, it opens the visitor's
email app with the enquiry pre-filled (the visitor still has to press Send).

### 3. Courses — `assets/js/data/courses.js`
One file drives the home-page tabs, the catalog, every course page and the form's course dropdown.
Each course has a title, type (`career` / `masterclass` / `project`), domains, level, audience,
icon, tagline, summary, outcomes, modules, projects, skills, roles and prerequisites.

Business facts are deliberately `null` and therefore hidden until you fill them in:
`format`, `duration`, `nextBatch`, `fee` (e.g. `fee: '₹35,000 (incl. GST)'` — shown exactly as written).

### 4. Look & feel
- Colours, fonts, radii: CSS variables at the top of `assets/css/styles.css` (`:root`, dark theme) and
  in section *23a. Light theme* (`[data-theme='light']`). Phone-specific rules are in section *23b*.
- Background animation: constants at the top of `assets/js/circuit-bg.js` (grid size `CELL`, the
  `THEMES` palettes for dark and light, and `FADE`, which calms the centre column behind text).
- The theme toggle is wired in `assets/js/main.js` (`setupTheme`); each page applies the saved theme
  before first paint with a one-line script in its `<head>`.
- Hero chip, timing diagram, marquee: `assets/js/effects.js`.

## Before you launch — content checklist

The technical curriculum is a draft of standard industry topics; everything below is a
business claim or placeholder that **you** must confirm, edit or remove:

- [ ] Contact details and form delivery in `site-config.js` (form is not connected by default).
- [ ] Fees, duration, format and batch dates per course (currently hidden).
- [ ] Curriculum, projects, prerequisites and skills per course — review with your instructors.
- [ ] Offer-related copy — keep only what you actually provide: "free counselling call",
      mentor support, mock interviews / resume reviews, career guidance, "hands-on labs" and
      portfolio projects in every program, corporate training (custom curriculum, onboarding
      bootcamps, assessments & progress reports).
- [ ] FAQ answers (`index.html`, section `#faq`).
- [ ] Privacy note under the form: "Your details are used only to respond to this enquiry."
- [ ] Legal pages (privacy policy, terms, refund policy) are **not included**. You will likely need
      them before collecting personal data or taking payments — check with your payment provider.

Intentionally **not** included because they cannot be made up: testimonials, placement/alumni
statistics, hiring-partner logos, instructor bios and student counts. Add sections for these only
with real, verifiable information.

Also not included: online payments / student login and a social-share (Open Graph) image.

`sitemap.xml` lists the home page, the catalog and all 16 course pages. If you add or rename courses,
add their `course.html?c=<slug>` URLs there too. You can submit it in Google Search Console.

## Deploy

It is a static site — any static host works.

- **GitHub Pages (current):** *Settings → Pages → Build and deployment → Deploy from a branch*, branch
  `claude/happy-pascal-xve8zc`, folder `/ (root)`. Every push to that branch redeploys in about a minute.
  A `.nojekyll` file is included so files are served as-is.
- **Netlify / Vercel / Cloudflare Pages:** no build command; publish directory is the repository root.

All page links are relative, so the site works from the `/VLSI_website/` sub-path.

**Moving to a custom domain** (e.g. `www.yourcompany.in`)? Update the live address in:
`siteUrl` in `assets/js/site-config.js`; the `canonical`, `og:url` and organisation `url`/`logo` in
`index.html`; the `canonical` and `og:url` in `courses.html`; every URL in `sitemap.xml`; and, if the site
is served from the domain root, the two `/VLSI_website/` no-JavaScript fallback links in `404.html`
(its JavaScript path detection adapts by itself).

## Accessibility & performance notes

- Respects `prefers-reduced-motion`: the background becomes a still frame and other animations stop.
- Keyboard: skip link, visible focus styles, accessible tabs (arrow keys), labelled form fields with
  inline error messages, menu closes with Escape.
- The background canvas pre-renders its static layers once per resize, only draws the pulses each
  frame, caps pixel density, runs at about 30 fps on small/low-core devices and pauses when the tab is hidden.
- Uses modern CSS (`color-mix()`, `:has()`, `@property`). It was tested in Chromium (desktop, tablet
  and phone sizes); other browsers were not tested yet.

## Project structure

```
index.html  courses.html  course.html  404.html  sitemap.xml
assets/
  css/styles.css          design system + all page styles (incl. print styles for syllabi)
  js/site-config.js       contact details, form endpoint, social links, live URL
  js/data/courses.js      course catalog (single source of truth)
  js/icons.js             inline SVG icon set
  js/circuit-bg.js        animated VLSI circuit background (canvas)
  js/effects.js           hero 3D chip, timing diagram, marquee, roadmap progress
  js/main.js              theme toggle, header/nav, reveal-on-scroll, contact rendering, enquiry form
  js/catalog.js           course cards, catalog filters, course detail pages
  fonts/                  Inter, Space Grotesk, JetBrains Mono (SIL Open Font License 1.1)
  img/favicon.svg
```

## Credits

Fonts: [Inter](https://github.com/rsms/inter), [Space Grotesk](https://github.com/floriankarsten/space-grotesk)
and [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono), each under the SIL Open Font License 1.1
(license texts in `assets/fonts/`).
