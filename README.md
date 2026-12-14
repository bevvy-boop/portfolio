# Beverly Nicole Siton | JSON-Driven Portfolio

**Author:** Beverly Nicole S. Siton
**Course:** IT 110 Final Project, Caraga State University

## Description
A personal portfolio website where every piece of content (profile, skills, projects, education, contact links) lives in one file, `data/portfolio.json`. JavaScript fetches that file and builds the page, so changing the JSON changes the site without editing any HTML.

## Technologies
HTML5, CSS3 (Flexbox, Grid, media queries), vanilla JavaScript, static JSON, GitHub Pages. No frameworks or libraries. Fonts (Playfair Display and Inter) load from Google Fonts with system fallbacks.

## Features
- Content loaded with `fetch()`, checked with `response.ok`, parsed with `response.json()`
- Loading message while data is retrieved and a visible error message with a retry button if it fails
- Skills, projects, education, social links, and navigation all rendered from arrays
- Dark and light mode, remembered between visits
- Project filter built from the status values in the data
- Mobile menu, active-section highlighting in the nav, and a back-to-top button
- Responsive layout, keyboard focus styles, and descriptive alt text

## Folder structure
```text
Siton_Beverly_Section/
├── index.html          page structure and section placeholders
├── README.md
├── data/portfolio.json all portfolio content
├── css/style.css       theme, layout, responsive rules
├── js/script.js        fetch, rendering, interactions
└── images/             profile.jpg and the project images
```

## JSON data explanation
`data/portfolio.json` has these top-level properties:
- `personalInfo`: name, title, tagline, profile image, about text, email, and button links
- `socialLinks`: array of `{ name, url, handle }`
- `skills`: array of `{ category, items[] }`
- `education`: array of `{ institution, program, period, description }`
- `projects`: array of `{ title, status, featured, description, image, imageAlt, technologies[], link, extraLinks[] (optional) }`
- `navigation`, `sections`, `footer`, `siteTitle`: menu items, section headings, and footer text

## How to run locally
`fetch()` does not work when a page is opened with `file://`. Use a local server:
```
python -m http.server 8000
```
then open http://localhost:8000. In VS Code, the Live Server extension also works.

## Edit the content
Open `data/portfolio.json`. To add a project, copy an object inside `projects`, change its values, and save. Refresh the page and it appears.

## Links
- Repository: ADD YOUR REPOSITORY URL
- Live site: ADD YOUR GITHUB PAGES URL

## Screenshots
Add a desktop and a mobile screenshot taken from the deployed site, then link them here.
