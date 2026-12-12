<div align="center">

# Pratik Ghosh — Creative Developer Portfolio

**Building Digital Experiences, One Idea at a Time.**

*Personal portfolio website for Pratik Ghosh — B.Tech CSE (AI & ML) undergraduate at JIS University, Kolkata, showcasing shipped full-stack web products, technical skills, interactive hobbies, and a live PDF resume viewer.*

<p>
  <img src="https://img.shields.io/badge/React-19-6455E8?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-D6336C?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-059669?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Vite-8-D97706?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/GSAP-ScrollTrigger-171626?style=for-the-badge&logo=greensock&logoColor=white" alt="GSAP" />
  <img src="https://img.shields.io/badge/Express-API-5F5D73?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
</p>

[Explore Projects](#featured-projects) · [Tech Stack](#tech-stack) · [Getting Started](#getting-started) · [Connect](#connect-with-me)

</div>

---

## Highlights & Features

- **Editorial Studio Visual System** — Light gallery canvas (`#F8F7FA`) accented with warm indigo (`#6455E8`), coral rose (`#D6336C`), amber (`#D97706`), and emerald (`#059669`), paired with **Fraunces Soft** display typography, **Dancing Script** cursive accents, and **Bricolage Grotesque** UI copy.
- **Interactive Hero Stage** — Split-column hero with staggered text reveals, a rotating role subtitle, cursor-responsive desktop lighting, rotating orbital rings, and a framed portrait tailored independently for desktop and mobile viewports.
- **Pinned Horizontal Projects Showcase** — Unified GSAP `ScrollTrigger` horizontal scroll gallery across desktop, tablet, and mobile with category filtering (`All`, `SaaS`, `Web Experience`, `Productivity`), live GitHub repository enrichment, progress controls, and an accessible detail lightbox modal.
- **Alternating Skills Marquee** — Filterable technology lanes grouped by *Programming*, *Frontend*, *Backend & Database*, *Development Tools*, and *Additional Interests* with familiarity tiers and automatic off-screen animation pausing.
- **Education & Journey Timeline** — Chronological breakdown covering JIS University CSE (AI & ML) studies, Smart India Hackathon participation, independent product launches, and open-source GitHub work.
- **Beyond the Code (Interactive Hobbies)** — Two-column click-to-reveal showcase with bespoke animated SVG scenes for *Football*, *Cricket*, *Formula 1*, *Technology & AI*, *Music*, and *Anime* — complete with one-click replay.
- **Built-In PDF Resume Preview & Download** — Clicking **Download Resume** opens an interactive high-DPI PDF viewer powered by `pdfjs-dist` with zoom controls, full-tab view, and direct `.pdf` download.
- **Upgraded Contact Hub** — Quick-access application cards for **Gmail** (with one-click copy), **LinkedIn**, **GitHub**, and **Instagram**, enhanced with smooth floating and hover pulse animations.
- **60fps Scroll Performance** — Passive RAF scroll progress indicator, GPU-composited CSS animations, automatic off-screen loop pausing, and full `prefers-reduced-motion` support.

---

## Featured Projects

| # | Project | Category | Highlights | Live Preview |
| :-: | :--- | :--- | :--- | :---: |
| **01** | **Subpilot** | SaaS / Subscription Management | Recurring subscription tracker, renewal alerts, and spend analytics dashboard | [Live Demo](https://subpilot-navy.vercel.app/) |
| **02** | **CafeOS** | Restaurant Management System | Dual customer & kitchen portals with real-time Supabase & PostgreSQL workflows | [Live Demo](https://cafe-os-cyan-iota.vercel.app/) |
| **03** | **QuantumHost** | Cloud Hosting Platform Concept | Drag-and-drop project upload flow, deployment previews, and health insights | [Live Demo](https://quantumhost.vercel.app) |
| **04** | **Mivo** | Productivity Application | Voice-first speech-to-text note capture backed by Supabase authentication | [Live Demo](https://mivo-voice.vercel.app) |
| **05** | **Digital Diya** | Creative Web Experience | Interactive festive greeting studio with glowing diyas, rangoli motifs, and cards | [Live Demo](https://diwali-greeting-website-5f35.vercel.app) |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Tailwind CSS v4, Vite 8 |
| **Motion & Scroll** | GSAP (`ScrollTrigger`), Motion (`motion/react`), GPU-composited CSS Keyframes |
| **Icons & Media** | `lucide-react`, `simple-icons`, `pdfjs-dist` |
| **Backend & API** | Node.js, Express, GitHub REST/GraphQL caching proxy, Resume status endpoint |
| **Typography** | Fraunces Soft, Dancing Script, Bricolage Grotesque (Google Fonts) |

---

## Project Structure

```text
pratik-ghosh-portfolio/
├── index.html                    # Document head, SEO metadata, OpenGraph & Google Fonts
├── server.ts                     # Express server + Vite dev middleware + /api/* routes
├── public/
│   ├── favicon.svg               # Monogram favicon
│   └── assets/                   # Portrait photo & downloadable PDF resume
└── src/
    ├── App.tsx                   # Root layout, section ordering & resume modal state
    ├── index.css                 # Design tokens, typography rules & GPU animations
    ├── data/
    │   ├── portfolioData.ts      # Personal info, skills, projects & timeline data
    │   └── hobbiesData.ts        # Interactive hobbies catalog
    ├── hooks/
    │   ├── useActiveSection.ts   # Active navigation section tracking
    │   └── useGitHubData.ts      # Live GitHub repository & profile enrichment hook
    ├── types/
    │   └── portfolio.ts          # Shared TypeScript interfaces
    └── components/
        ├── navigation/           # Sticky header, mobile drawer & scroll progress bar
        ├── hero/                 # Hero section & interactive framed portrait
        ├── about/                # Editorial bio & profile summary ledger
        ├── skills/               # Filterable dual-direction marquee lanes & brand logos
        ├── projects/             # Pinned horizontal scroll showcase & detail modal
        ├── experience/           # Sticky education & hackathon timeline
        ├── hobbies/              # Beyond the Code interactive scenes
        ├── contact/              # Social & contact application cards
        └── ui/                   # Resume PDF modal, animated text, background & error boundary
```

---

## API Endpoints

The Express backend (`server.ts`) serves the frontend and exposes lightweight endpoints:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/github` | Returns cached GitHub profile, non-fork repositories, language breakdown, and contribution activity (supports `?refresh=1`). |
| `GET` | `/api/resume/status` | Verifies resume PDF availability and returns its public asset path and download filename. |

---

## Getting Started

### Prerequisites

- **Node.js** `v20+`
- **npm** (or `bun`)

### 1. Clone the repository

```bash
git clone https://github.com/Pratik-dotcom-11/pratik-ghosh-portfolio.git
cd pratik-ghosh-portfolio
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables (optional)

Copy `.env.example` to `.env` and customize any optional settings:

```bash
cp .env.example .env
```

```env
GITHUB_USERNAME=Pratik-dotcom-11
GITHUB_TOKEN=          # Optional: raises GitHub API rate limits & enables GraphQL contributions
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Action |
| :--- | :--- |
| `npm run dev` | Starts the Express + Vite development server on port `3000` |
| `npm run build` | Builds the production frontend bundle into `dist/` |
| `npm run start` | Runs the production Express server (`server.ts`) |
| `npm run lint` | Runs strict TypeScript type-checking (`tsc --noEmit`) |
| `npm run clean` | Cleans build output artifacts |

---

## Connect With Me

<p align="left">
  <a href="mailto:pratikghosh161@gmail.com">
    <img src="https://img.shields.io/badge/Gmail-pratikghosh161@gmail.com-EA4335?style=for-the-badge&logo=gmail&logoColor=white" alt="Email" />
  </a>
  <a href="https://www.linkedin.com/in/pratik-ghosh-255b0a32b/" target="_blank">
    <img src="https://img.shields.io/badge/LinkedIn-Pratik_Ghosh-6455E8?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" />
  </a>
  <a href="https://github.com/Pratik-dotcom-11" target="_blank">
    <img src="https://img.shields.io/badge/GitHub-Pratik--dotcom--11-171626?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" />
  </a>
  <a href="https://www.instagram.com/_prytk__?avpt=emVlZnFtMmRibms3" target="_blank">
    <img src="https://img.shields.io/badge/Instagram-@__prytk____-E1306C?style=for-the-badge&logo=instagram&logoColor=white" alt="Instagram" />
  </a>
</p>

---

<div align="center">
  <sub>Designed and built by <strong>Pratik Ghosh</strong> · Kolkata, West Bengal, India</sub>
</div>
