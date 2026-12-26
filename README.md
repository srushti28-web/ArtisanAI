# ArtisanAI

> **Bridging traditional craftsmanship with year-round digital commerce—without losing handmade authenticity.**

**Traditional artisans often rely on seasonal fairs like Surajkund Mela, Dilli Haat, and Shilp Samagam—leaving them without a steady online presence due to poor product photography, copywriting hurdles, uncertain pricing, and complex listing tools. ArtisanAI (Problem Statement P9) acts as a virtual business manager that helps marginalized artisans digitize, enhance, price, and catalogue their handmade goods so they can sell year-round on channels they already use (WhatsApp, Instagram, Facebook, GeM, Amazon) while keeping their craft authentic.**

## Contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Architecture](#architecture)
- [API & Tech Stack](#api--tech-stack)
- [Scope & Future Features](#scope--future-features)

---

## Screenshots

| Home Dashboard | Products & Inventory | AI Image Studio | MitraAI Assistant |
| :---: | :---: | :---: | :---: |
| ![ArtisanAI Home Dashboard](./docs/screenshots/Screenshot_20261225_203227_Expo%20Go.jpg) | ![ArtisanAI Products Grid](./docs/screenshots/Screenshot_20261225_205127_Expo%20Go.jpg) | ![ArtisanAI Image Studio](./docs/screenshots/Screenshot_20261225_205103_Expo%20Go.jpg) | ![MitraAI Chat](./docs/screenshots/Screenshot_20261225_205407_Expo%20Go.jpg) |

---

## Features

| Feature | What It Does |
| :--- | :--- |
| **Authentication & Dashboard** | Artisan ID + password sign-in with SecureStore session persistence and quick actions for products, catalogues, and the studio. |
| **Product Management & Inventory** | Full product CRUD records with built-in finished-unit tracking directly on each product (e.g., *12 units*, *4 units*). |
| **Image Enhancement & AI Image Studio** | Cleans backgrounds and enhances lighting, contrast, and sharpness via Pillow while preserving craft details; 3-step studio UI with Qwen-powered AI editing in exploration. |
| **MitraAI Assistant** | Bilingual (English & Hindi) chat interface for craft business guidance—UI complete, ready to plug in the Gemini API. |
| **Smart & PDF Catalogue** | Combines product descriptions, social copy, and shareable PDF catalogue generation—UI implemented. |
| **Smart Pricing** | Calculates fair selling prices mathematically from material and labor inputs, with live market-trend lookup planned next. |
| **Multilingual UI** | Interface available in English and Hindi, reducing language barriers for artisans. |

---

## Architecture

```text
Artisan (Mobile App)
  │  React Native + Expo (TypeScript, Expo Router, SecureStore)
  ▼  HTTPS / REST
FastAPI Backend (Python 3.12)
  ├── Auth & Profiles ────── /api/v1/auth/* (pwdlib + token auth)
  ├── Products & Inventory ─ /api/v1/products/* (CRUD + unit counts)
  ├── Gatekeeper & Image ─── Sharpness/blur check + Pillow (cleanup & edits) + Qwen (in exploration)
  ├── MitraAI ────────────── Bilingual chat backend → Gemini API (integration pending)
  └── Pricing & Catalogue ── Math cost estimator (+ market trends & GeM/Amazon rules) & catalogue export
  │
  ▼
Supabase (PostgreSQL + Auth + Object Storage)
  Migrations: b6fccefcc747 → 0064ba1b4193
```

- **Craft-first guardrails:** Pillow preserves motifs, dimensions, and transparency; AI copy/pricing stays editable so artisans keep control.
- **Honest scope:** Experimental Qwen inference and unverified AI modules are isolated from core auth/CRUD flows.
- **Media & Export Pipeline:** Adds camera-capture sharpness/blur gatekeeper checks (with retake prompts), Supabase Auth + Object Storage for original/enhanced media, and WhatsApp-ready shareable catalog export.

---

## API & Tech Stack

- **Mobile:** React Native, Expo, TypeScript, Expo Router, Expo SecureStore (`EXPO_PUBLIC_API_URL`)
- **Backend & AI:** Python 3.12, FastAPI, SQLAlchemy, Alembic, `pwdlib`, Pillow, Gemini API (for MitraAI), Qwen Image Edit (Hugging Face Spaces, in exploration)
- **Database & Storage:** Supabase (PostgreSQL, Auth, Object Storage)
- **Core Endpoints:** `GET /health` · `POST /api/v1/auth/register` · `POST /api/v1/auth/login` · `GET /api/v1/auth/me` · `/api/v1/products` (`GET`, `POST`, `GET /{id}`, `PATCH /{id}`, `DELETE /{id}`)
- **Extended Integrations:** Pluggable LLM/Vision APIs for listing copy, plus marketplace compliance checks (GeM/Amazon rules) alongside the core REST API.

---

## Scope & Future Features

- **Order & Payment Tracking:** Manual order logs and payment status tracking.
- **Web Studio:** Dedicated browser workspace for advanced AI image editing and content creation.
- **Tip Camera:** Guided camera capture with framing and blur checks.
- **Action-Oriented AI Assistant:** Smart in-app assistant that navigates screens and completes tasks on the artisan's behalf.
- **Voice-to-Voice Multi-Agent System:** Hands-free multilingual voice workflows for zero-friction listing and management.
- **Government Portal Onboarding & Tutorials:** Step-by-step guides and tutorial videos to help artisans register and list their products on online government marketplaces and portals (such as GeM).
- **Planned Ecosystem Expansions:** Live AR-style framing guides, offline-first draft saving/sync for low-connectivity craft clusters, broader regional Indian languages, shareable artisan storefronts, and ONDC-compatible catalog export.

---

*Built by **Team GritQuad** (Leader: Dhyanvi Bipin Kumar Makwana) · Hack-A-Throne · The Maharaja Sayajirao University of Baroda, CSE Department (`github.com/srushti28-web/ArtisanAl`).*