# Nithish S Gowda — 3D Dark-Emerald Glass Portfolio

Interactive portrait-first editorial portfolio built with a glossy dark-emerald glass aesthetic, 8-card circular radial navigation, 3D extruded typography with pointer parallax, branching skill sub-cards, full-screen in-place views, and a hidden Admin Console.

## Project Structure

```text
portfolio/
├── index.html              # Single-screen 3D radial studio (8 circular cards)
├── about.html              # Standalone About Me page
├── projects.html           # Standalone Projects page
├── academics.html          # Standalone Academics & SGPA chart page
├── skills.html             # Standalone Skills page
├── certifications.html     # Standalone Events & Certificates page
├── contact.html            # Standalone Contact page
├── css/
│   └── style.css           # Unified dark-emerald glass theme & 3D animations
├── js/
│   ├── data.js             # Single source of truth for portfolio content
│   └── app.js              # Radial menus, 3D transitions, modals, charts & Admin Console
├── assets/
│   ├── portrait.png        # Beige blazer transparent cutout (watermark removed)
│   ├── favicon.svg
│   ├── hackfinity-certificate.pdf
│   └── *.png               # Project screenshots & event photos
├── backend/                # Express + Mongoose API connected to MongoDB Atlas (portfolidb)
│   ├── .env                # Local environment config (gitignored)
│   ├── server.js           # API server + automatic admin init & initial seeding
│   ├── initialData.js      # Default database seed records
│   ├── testMongoConn.js    # MongoDB Atlas connection diagnostic script
│   ├── middleware/         # JWT auth middleware
│   ├── models/             # User, Project, Education, Skill, Certification, Event, Blog
│   └── routes/             # REST API routes
├── blog-assets/            # Original Hashnode markdown blog post & CSS source
└── frontend/               # Legacy React + Vite frontend (retained for archival reference)
```

## Running Locally

### Frontend (3D Static Portfolio — No Backend Required)
Open `index.html` with any static server, e.g.:
```powershell
python -m http.server 4173
```
Then visit `http://localhost:4173`.

### Hidden Admin Console
Open with **`Ctrl + Shift + A`**, **`Ctrl + Shift + N`** (if not intercepted by your browser for Incognito), **`?admin=1`**, or **triple-clicking the `Click Portrait` cue pill**.
- Full **Edit / Add / Delete** for `Profile & About`, `Projects`, `Skills`, `Academics`, `Events`, `Papers`, `Blogs`, and `Inbox`.
- Saves immediately to `localStorage` and includes **`Export data.js ↓`** to commit updates straight to GitHub Pages.

### Backend (Express + MongoDB Atlas)
```powershell
cd backend
npm install
node testMongoConn.js   # Verify MongoDB Atlas connectivity
node server.js          # Start API server on port 5000
```

## Deployment (GitHub Pages)
All asset and script paths use relative `./` URLs, so the root folder deploys directly to GitHub Pages (`/portfolio/` or custom domain) with no build step.

## Author
**Nithish S Gowda** — B.E. CSE (IoT, Cybersecurity & Blockchain Technology), MIT Mysore (`USN: 4MH23IC031`)
