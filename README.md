<div align="center">

# carAI — Snap My Car 🚗💨

### One click, one snap, sold — AI handles every detail.

**carAI** is an AI-powered car marketplace where selling your car is as easy as taking a photo.
Snap a picture, let the AI read the make, model and trim, get an instant valuation, and receive
offers from accredited dealers — with the goal of finalizing the sale in as little as 24 hours.
On the buy side it's a full marketplace: browse listings, filter by body type and category, save
searches, and chat with sellers.

<br />

![React](https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-Radix-000000?logo=radixui&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?logo=supabase&logoColor=white)
![TanStack Query](https://img.shields.io/badge/TanStack_Query-5-FF4154?logo=reactquery&logoColor=white)
![License](https://img.shields.io/badge/license-All_rights_reserved-lightgrey)

</div>

---

## 🎬 Demo

<div align="center">

![carAI demo](assets/demo.gif)

*Placeholder animation — drop in a real screen recording at `assets/demo.gif` to bring it to life.*

</div>

---

## 📸 A peek under the hood

| Landing page | Mobile |
| --- | --- |
| ![Home](docs/media/home-desktop.png) | ![Mobile](docs/media/home-mobile.png) |

| Snap-AI showcase | Search results |
| --- | --- |
| ![Snap AI](docs/media/snap-ai-desktop.png) | ![Search](docs/media/search-desktop.png) |

---

## ✨ Features

- **Snap-AI valuation** — upload a car photo and the AI identifies the vehicle and
  pulls the latest details and features.
- **Instant offers** — one-click selling flow with a guided, step-by-step loader so
  you always know what's happening.
- **Full buy-side marketplace** — search by make / model / body type, keyword search,
  category strip (Family, Green, Offroad, Performance, Prestige…), and recommended cars.
- **Save searches** — get nudged to save a search so you never lose a good filter.
- **Listings management** — add a listing, upload images to Supabase storage, and manage
  everything from a personal dashboard.
- **Buyer ↔ seller chat** — threaded messaging between interested buyers and sellers.
- **Notifications** — in-app notification dropdown backed by Supabase.
- **Admin console** — manage users, listings, packages and notifications, with charts.
- **Fully responsive** — designed mobile-first with a slide-out sidebar on small screens.

---

## 🛠️ Built with

| Layer | Technology |
| --- | --- |
| **Build** | Vite 5 + React 18 + TypeScript |
| **UI** | Tailwind CSS + shadcn/ui (Radix primitives) + lucide-react icons |
| **Backend** | Supabase — auth, Postgres, storage, edge functions |
| **Data fetching** | TanStack Query for server state |
| **Routing** | React Router with lazy-loaded, code-split routes |
| **Forms** | react-hook-form + zod validation |
| **Charts** | Recharts for the admin dashboards |

---

## 🚀 Getting started

You'll need **Node.js 18+** and **npm**. If you don't have Node yet, the friendliest way
to install it is with [nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
# 1. Clone the repo
git clone https://github.com/waleedsworld/carAI.git
cd carAI

# 2. Install dependencies
npm install

# 3. Set up your environment (see below)
cp .env.example .env

# 4. Fire up the dev server
npm run dev
```

Then open the URL Vite prints (usually http://localhost:8080) and you're off to the races.

### 🔑 Environment variables

The app talks to Supabase. Copy `.env.example` to `.env` and fill in your own project's
values (grab them from **Supabase → Project Settings → API**):

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

The anon key is a public, browser-safe key — your data is protected by Supabase Row Level
Security policies, not by hiding the key. There's a sensible fallback baked in so the app
still boots if you're just kicking the tires.

### 🗄️ Database & functions

SQL migrations live in [`supabase/migrations/`](supabase/migrations) and the edge
functions in [`supabase/functions/`](supabase/functions). If you're running your own
Supabase project, apply the migrations and deploy the functions with the
[Supabase CLI](https://supabase.com/docs/guides/cli):

```sh
supabase link --project-ref your-project-ref
supabase db push          # apply migrations
supabase functions deploy # deploy all edge functions
```

---

## 🧭 Usage tour

| Route | What you'll find |
| --- | --- |
| `/` | Landing page — hero, category strip, recommended cars, showroom, reviews |
| `/snap-ai` | Snap-AI showcase — the photo-to-valuation flow |
| `/value-my-car` | Guided valuation with a step-by-step loader |
| `/search` | Marketplace search results with filters and save-search prompts |
| `/car/:id` | Full listing detail with image gallery and seller chat |
| `/add-listing` | Create a listing and upload images to Supabase storage |
| `/dashboard` | Personal dashboard — your listings, threads and notifications |
| `/threads` | Buyer ↔ seller messaging inbox |
| `/account` | Account settings and profile |
| `/admin` | Admin console — users, listings, packages, notifications and charts |
| `/auth` | Sign in / sign up |

Routes are lazy-loaded and code-split, so the initial bundle stays lean and each page
loads only what it needs.

---

## 📦 Handy scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Production build into `dist/` |
| `npm run build:dev` | Development-mode build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Lint the codebase |

---

## 🏗️ Architecture

carAI is a single-page React app that talks directly to Supabase. The browser handles
routing and rendering; Supabase provides auth, the Postgres database, file storage and
serverless edge functions for privileged operations (admin management, joining listings
with user data).

```mermaid
flowchart LR
  U[Browser] -->|React Router| SPA[React SPA]
  SPA -->|TanStack Query| SB[(Supabase)]
  SB --> AUTH[Auth]
  SB --> DB[(Postgres + RLS)]
  SB --> ST[Storage]
  SPA -->|invoke| FN[Edge Functions]
  FN --> DB
```

### 🗂️ Project structure

```
src/
  components/    # UI: navbar, hero, search, admin, chat, dashboard, shadcn ui/
  pages/         # Route-level pages (Index, SnapAI, SearchResults, Admin, …)
  contexts/      # Auth + notifications providers
  integrations/  # Supabase client + generated types
  hooks/ lib/    # Shared hooks and helpers
  utils/ types/  # Utilities and shared TypeScript types
supabase/
  functions/     # Edge functions (admin management, listings-with-users, …)
  migrations/    # SQL schema migrations
```

---

## 🌐 Live demo

Live demo — deploying soon.

---

## 📝 License

Personal project. All rights reserved by the author.

Happy snapping — may your car sell faster than you can say "trade-in value." 🏁
