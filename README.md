# YADAWARI

YADAWARI is a personal diary web application built for people who want a clean, focused space to write. Each entry is tied to its date, giving your writing a natural timeline that you can revisit and scroll through at any pace.

---

## What It Does

You open the app, you write. Each diary entry is presented as a dated card. When you are done writing, a single save button closes the entry and commits it. Older entries load as you scroll back, so your history is always within reach without cluttering the current view.

The writing experience is intentionally minimal. There are no feeds, no social features, no notifications. Just you and your entries.

---

## Features

**Dated entries**
Every entry is anchored to a specific date and displayed as a clearly marked card. The date is set automatically so the timeline stays accurate without any manual input.

**Load older entries**
Past entries load progressively as you go back through your timeline. You are never shown everything at once, which keeps the interface fast and uncluttered.

**Save and close**
A single save button both persists your current entry and closes it when you are done. No separate save and close actions.

**Encrypted entries at rest**
Diary entry content is encrypted in the database using Laravel's `encrypted` cast backed by `APP_KEY`.

**Export to PDF**
Your diary can be exported as a PDF at any time, giving you a portable, printable copy of everything you have written.

**Google OAuth authentication**
Sign in with your Google account. No passwords to manage or remember.

**Change your display name**
You can update the name associated with your account at any time from the sidebar.

**Dark and light mode**
Switch between dark and light themes depending on your preference or environment. The setting persists across sessions.

**Delete account**
You can permanently delete your account and all associated data directly from the sidebar.

**Sidebar**
A collapsible sidebar gives you access to all account-level controls in one place: change name, toggle theme, export PDF, sign out, and delete account.

---

## Stack

| Layer | Technology |
|---|---|
| Backend | PHP 8.3+, Laravel 13, Sanctum, Socialite |
| Frontend | React 19, Vite 8, Tailwind CSS 4, Zustand |
| Database | SQLite (local) / PostgreSQL (production) |
| PDF Export | `spatie/laravel-pdf` + Dompdf |
| Containerization | Docker (`serversideup/php:8.4-fpm-nginx`) |
| Authentication | Google OAuth 2.0 |
| Hosting | Vercel (frontend), Render (backend) |

---

## Architecture Overview

The backend is a Laravel API serving JSON to a React frontend built with Vite. Authentication is delegated entirely to Google OAuth via Laravel Socialite and Sanctum bearer tokens, meaning no passwords are stored in the application. Diary entry contents are encrypted at rest in the database. The frontend is deployed on Vercel and the backend on Render via Docker.

---

## Setup & Running Locally

### Prerequisites

- **PHP 8.3+** (with `pdo_sqlite` or `pdo_pgsql`, `mbstring`, `openssl`, `xml`, `dom`, `gd`)
- **Composer**
- **Node.js 22+** and **npm**
- A **Google Cloud** project with an OAuth 2.0 Client ID

### 1. Clone the repository

```bash
git clone https://github.com/RebwarOmer/YADAWARI.git
cd YADAWARI
```

### 2. Create Google OAuth 2.0 credentials

1. Open [Google Cloud Console](https://console.cloud.google.com/) and go to **APIs & Services → Credentials**.
2. Click **Create Credentials → OAuth client ID** and choose **Web application**.
3. Under **Authorized redirect URIs**, add:
   - Local development: `http://localhost:8000/api/auth/google/callback`
   - Production (if self-hosting): `https://<your-backend-domain>/api/auth/google/callback`
4. Copy the generated **Client ID** and **Client Secret** for the next step.

### 3. Configure and start the backend

```bash
cd backend
composer install
```

Create a `backend/.env` file:

```env
APP_NAME=YADAWARI
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost:8000

# Frontend URL where users are redirected after Google OAuth sign-in
FRONTEND_URL=http://localhost:5173

# Database (SQLite works out of the box for local development)
DB_CONNECTION=sqlite
# For PostgreSQL (e.g., Neon), replace DB_CONNECTION above with:
# DB_CONNECTION=pgsql
# DB_HOST=your-postgres-host
# DB_PORT=5432
# DB_DATABASE=yadawari
# DB_USERNAME=your-username
# DB_PASSWORD=your-password
# DB_SSLMODE=require

CACHE_STORE=database
SESSION_DRIVER=database
QUEUE_CONNECTION=sync

# Google OAuth (Laravel Socialite)
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:8000/api/auth/google/callback

# PDF export driver (Dompdf requires no headless Chromium)
LARAVEL_PDF_DRIVER=dompdf
```

Generate the application key, initialize the database, and start the API server:

```bash
php artisan key:generate
touch database/database.sqlite   # skip this line if using PostgreSQL
php artisan migrate
php artisan serve
```

> **Important:** Keep your `APP_KEY` backed up. Laravel uses `APP_KEY` to encrypt and decrypt diary entry content in the database — losing or changing it makes previously encrypted entries unreadable.

The backend API will run at `http://localhost:8000`.

### 4. Start the frontend

In a second terminal from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Vite runs at `http://localhost:5173` and automatically proxies all `/api/*` requests to `http://localhost:8000` (see `frontend/vite.config.js`), so no separate frontend `.env` file is needed locally.

Open `http://localhost:5173` in your browser and sign in with Google.

---

## Self-Hosting (Docker / Render + Vercel)

- **Backend (`backend/Dockerfile`):** Uses `serversideup/php:8.4-fpm-nginx`. Set `APP_ENV=production`, `APP_DEBUG=false`, `APP_KEY`, `APP_URL`, `FRONTEND_URL`, your PostgreSQL `DB_*` variables, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, and `LARAVEL_PDF_DRIVER=dompdf` in your hosting provider's environment settings, then run `php artisan migrate --force`.
- **Frontend (`frontend/vercel.json`):** Update the `/api/:path*` rewrite destination in `frontend/vercel.json` to point to your deployed backend URL before deploying to Vercel.

---

## Project Status

Active development.
