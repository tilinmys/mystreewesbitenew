# MyStree website

Women's health clinic site for my-stree.com (Indiranagar, Bengaluru).

```
frontend/   Next.js 16 website (App Router, TypeScript, CSS Modules)
backend/    Python content API (FastAPI + SQLAlchemy): clinicians, care
            packages and FAQs, with an admin API for a dashboard
docs/       working notes and image prompts
color.md, DESIGN-SYSTEM.md   design specification and architecture reference
```

## Website

```bash
cd frontend
npm install
npm run dev          # http://localhost:3000
npm run build
```

Deployed on Vercel with **Root Directory = `frontend`**. Environment variables:
`frontend/.env.example`.

## Content API

```bash
cd backend
pip install -r requirements-dev.txt
uvicorn app.main:app --reload   # http://127.0.0.1:8000/docs
pytest
```

Full guide (database, admin endpoints, deployment): `backend/README.md`.

## How they connect

- The site reads the API when `CONTENT_API_URL` is set. Without it, or if the
  API fails, the site renders the content committed in `frontend/src/lib`, so
  pages never go blank.
- After an admin edit, the API calls the site's
  `POST /api/revalidate/{doctors|packages|faqs}` with the shared
  `REVALIDATE_SECRET`, so the change shows at once. Otherwise pages refresh
  every 5 minutes.
- Blog posts come from the existing CMS (`CMS_API_URL`). Booking slots and the
  booking roster come from my-stree.com's booking system.
