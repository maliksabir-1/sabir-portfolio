# Sabir Hussain — Full-Stack SQA Engineer Portfolio

A professional, responsive portfolio website for **Sabir Hussain (Junior SQA Engineer)** with a **zero-dependency working backend** that runs identically both **locally (`node server.js`)** and on **Vercel Serverless Functions (100% Free)**.

## What’s Included
- **Full Header Navigation**: `Home`, `About`, `Skills`, `Experience`, `Projects`, `QA Workflow`, `Contact`, `Inbox`, Theme Toggle, `Hire Me` CTA, and responsive mobile drawer.
- **Professional Multi-Column Footer**: Brand & direct contact icons, full navigation links, QA specialties quick-filter links, live backend API status indicator, `Admin Inbox`, `Print / Save CV`, API links, and `Back to Top`.
- **Full Working Backend (`/api/*` + `server.js`)**:
  - `GET /api/health` — Live backend health & configured feature status
  - `GET /api/profile` — Structured CV/profile JSON API
  - `GET /api/projects` — Projects JSON API (supports `?category=ecommerce|web|api|ios` and `?id=...`)
  - `POST /api/contact` — Server-side validated contact form (honeypot spam protection, per-IP rate limiting, persistent storage, optional email alerts via Resend)
  - `GET / PATCH / DELETE /api/messages` — Password-protected Admin Inbox API
- **Admin Inbox Console (`/admin`)**: Clean password-protected dashboard to read messages, mark them `New` / `Read` / `Replied`, reply via email, or delete them.

## Folder Structure

```
sabir-portfolio/
├── index.html          # Main portfolio website
├── admin.html          # Protected Admin Inbox dashboard
├── styles.css          # Light/Dark theme, responsive layout, footer & admin styles
├── script.js           # Frontend interactivity + API integration
├── admin.js            # Admin inbox client logic
├── server.js           # Local full-stack server (zero npm dependencies)
├── package.json        # Start / dev scripts
├── vercel.json         # Vercel headers & clean URL config
├── .env.example        # Environment variables template
├── .gitignore          # Protects .env and local message data
└── api/
    ├── _lib/           # Shared data, HTTP helpers, storage & email modules
    ├── health.js       # GET /api/health
    ├── profile.js      # GET /api/profile
    ├── projects.js     # GET /api/projects
    ├── contact.js      # POST /api/contact
    └── messages.js     # GET / PATCH / DELETE /api/messages
```

## Run Locally (Full Backend Included)
Requires **Node.js 18+** (no `npm install` needed!):

1. Copy `.env.example` to `.env` and set a strong `ADMIN_PASSWORD`.
2. Start the server inside `sabir-portfolio`:
   ```bash
   npm start
   ```
3. Open:
   - Portfolio: `http://localhost:3000`
   - Admin Inbox: `http://localhost:3000/admin`
   - Health API: `http://localhost:3000/api/health`

Messages submitted locally are saved permanently in `data/messages.json`.

## Deploy for FREE on Vercel (Frontend + Backend Together)
1. Push all files inside `sabir-portfolio/` to a **GitHub** repository.
2. Sign in to [vercel.com](https://vercel.com) with GitHub → **Add New → Project** → select your repository.
3. Under **Environment Variables**, add:
   - `ADMIN_PASSWORD` — choose a strong password for `/admin`
   - *(Optional free email notifications)* `RESEND_API_KEY` + `CONTACT_TO_EMAIL` (`msabir5245@gmail.com`) from [resend.com](https://resend.com)
   - *(Optional free permanent cloud storage)* `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` from [upstash.com](https://upstash.com)
4. Click **Deploy** (Framework Preset: **Other**).

Vercel automatically turns every file inside `api/` into a live **Serverless Function** on the same free HTTPS domain — no extra backend server needed!

> **Storage Note:** Without Upstash Redis configured on Vercel, serverless `/tmp` storage is temporary (messages reset when serverless instances recycle). Connecting free **Upstash Redis** and/or **Resend** gives you permanent message history and instant email notifications.
