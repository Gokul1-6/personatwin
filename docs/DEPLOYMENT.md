# Deploying PersonaTwin AI (Render + Vercel)

This guide deploys the **backend (FastAPI) on Render** and the
**frontend (React/Vite) on Vercel**, using free tiers. Push the repo to
GitHub first — both platforms deploy straight from a Git repo.

---

## 0. Push to GitHub

```bash
git init
git add .
git commit -m "PersonaTwin AI"
git branch -M main
git remote add origin https://github.com/<you>/personatwin.git
git push -u origin main
```

---

## 1. Backend on Render

**Option A — one-click via `render.yaml` (recommended)**

1. Go to https://dashboard.render.com → **New** → **Blueprint**.
2. Connect your GitHub repo. Render will detect `render.yaml` at the repo
   root and pre-fill a `personatwin-backend` web service (Docker runtime,
   builds from `backend/Dockerfile`, with a 1GB persistent disk mounted
   at `/app/data` for the SQLite DB + embedded Qdrant store).
3. Click **Apply**. On the service's **Environment** tab, optionally set:
   - `GEMINI_API_KEY` — enables real Gemini responses + Google embeddings
     (recommended — see note below).
   - `QDRANT_URL` — only if you're pointing at an external Qdrant Cloud
     instance instead of the embedded local one.
4. Wait for the first deploy to finish, then copy the service URL, e.g.
   `https://personatwin-backend.onrender.com`.
5. Check it's alive: open `https://<your-service>.onrender.com/health` —
   should return `{"status": "healthy"}`. Swagger docs are at `/docs`.

**Option B — manual web service**

New → Web Service → connect repo → set **Root Directory** to `backend`,
**Runtime** to Docker (it will pick up `backend/Dockerfile` automatically).
Add the same env vars as above, and add a **Disk** (1GB, mount path
`/app/data`) under the service's **Disks** tab so learned memories survive
restarts and redeploys.

**Important note on `GEMINI_API_KEY`:** without it, the backend falls back
to a local `sentence-transformers` model for embeddings, which pulls in
PyTorch — this is slow to cold-start and can be tight on Render's free
512MB RAM tier. Setting `GEMINI_API_KEY` (a free key from
https://aistudio.google.com/apikey) switches to Google's embeddings API
instead, which is lighter and higher quality — recommended for deployment
even though the app runs fine offline for local demos.

**Free tier note:** Render's free web services spin down after ~15 minutes
idle and take ~30-50s to wake back up on the next request — the first
load after inactivity will feel slow. Upgrade to a paid instance to avoid
this if you're demoing live to judges.

---

## 2. Frontend on Vercel

1. Go to https://vercel.com/new and import the same GitHub repo.
2. Set **Root Directory** to `frontend` (Vercel auto-detects Vite once you
   do — `frontend/vercel.json` handles the SPA rewrite for React Router).
3. Add an environment variable:
   - `VITE_API_URL` = your Render backend URL from step 1, e.g.
     `https://personatwin-backend.onrender.com` (no trailing slash).
4. Deploy. Vercel gives you a URL like `https://personatwin.vercel.app`.

---

## 3. Lock down CORS (optional but recommended)

`backend/main.py` currently allows all origins (`allow_origins=["*"]`),
which is fine for a hackathon demo. For a tidier production setup, restrict
it to your Vercel domain:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://personatwin.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## 4. Verify end to end

1. Open the Vercel URL, sign in with any name/email (mock Google OAuth).
2. Go to **Settings**, paste a few sentences to teach the twin.
3. Go to **Chat**, send a message, confirm the Confidence Score and
   "Why this response?" panel populate.
4. Check Render logs (Dashboard → your service → **Logs**) if anything
   doesn't load — most issues are a missing/incorrect `VITE_API_URL` or
   CORS origin mismatch.

That's it — backend on Render, frontend on Vercel, both auto-redeploying
on every `git push`.
