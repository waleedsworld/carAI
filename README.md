# Snap My Car (Car Swift Offer) 🚗💨

> One click, one snap, sold — AI handles every detail.

**Snap My Car** is an AI-powered car marketplace where selling your car is as easy as
taking a photo. Snap a picture, let the AI read the make, model and trim, get an instant
valuation, and receive offers from accredited dealers — with the goal of finalizing the
sale in as little as 24 hours. On the buy side it's a full marketplace: browse listings,
filter by body type and category, save searches, and chat with sellers.

It's a single-page React app backed by Supabase (auth, database, storage and edge
functions), styled with Tailwind and shadcn/ui.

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

- **Vite** + **React 18** + **TypeScript**
- **Tailwind CSS** + **shadcn/ui** (Radix primitives)
- **Supabase** — auth, Postgres, storage, edge functions
- **TanStack Query** for server state
- **React Router** for routing (with lazy-loaded, code-split routes)
- **Recharts** for the admin dashboards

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
[Supabase CLI](https://supabase.com/docs/guides/cli).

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

## 🗂️ Project structure

```
src/
  components/    # UI: navbar, hero, search, admin, chat, dashboard, shadcn ui/
  pages/         # Route-level pages (Index, SnapAI, SearchResults, Admin, …)
  contexts/      # Auth + notifications providers
  integrations/  # Supabase client + generated types
  hooks/ lib/    # Shared hooks and helpers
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
