# CollabForms — Full Deployment Walkthrough
### From Local Machine → Neon DB → Render Backend → Vercel Frontend

---

## Architecture Overview

```
Browser  ──HTTPS──►  Vercel (React SPA)  ──HTTPS──►  Render (Django + ONNX)  ──SSL──►  Neon (PostgreSQL)
```

| Layer | Service | Cost | Notes |
|---|---|---|---|
| Database | Neon.tech (Serverless PostgreSQL) | Free tier | SSL required, auto-backups |
| Backend | Render Web Service (Docker) | $0–$7/mo | Docker container, env vars, health check |
| Frontend | Vercel | Free | Vite static build, instant CDN |

---

## STEP 1 — Set Up PostgreSQL on Neon

1. Go to **https://neon.tech** → Sign Up → New Project
2. Name it `collabforms-db`, select region **US East** (or nearest)
3. On the dashboard, click **Connection Details**
4. Copy the connection string. It looks like:
   ```
   postgres://collabforms_owner:XXXXXXXX@ep-cool-lake-123456.us-east-2.aws.neon.tech/collabforms?sslmode=require
   ```
5. Break it into parts for the Render env vars:
   - `DB_NAME` = `collabforms`
   - `DB_USER` = `collabforms_owner`
   - `DB_PASSWORD` = `XXXXXXXX`
   - `DB_HOST` = `ep-cool-lake-123456.us-east-2.aws.neon.tech`
   - `DB_PORT` = `5432`
   - `DB_SSLMODE` = `require`

---

## STEP 2 — Push Code to GitHub

Before deploying, push the project to GitHub. Both Render and Vercel pull directly from GitHub for continuous deployment.

```bash
# From the project root
git init
git add .
git commit -m "Initial deployment setup"
git remote add origin https://github.com/yourusername/collabforms.git
git push -u origin main
```

> **Important**: Make sure `.gitignore` excludes `.env`, `media/`, `node_modules/`, `staticfiles/`, and `__pycache__/`.

---

## STEP 3 — Deploy Backend on Render

### 3.1 — Create the Web Service

1. Go to **https://dashboard.render.com** → **New +** → **Blueprint**
2. Connect your GitHub repository
3. Render detects `FYP_code/backend/render.yaml` automatically
4. **OR** manually create a **New Web Service**:
   - **Runtime**: Docker
   - **Root Directory**: `FYP_code/backend`
   - **Dockerfile Path**: `./Dockerfile`
   - **Region**: Oregon (or nearest)
   - **Plan**: Starter ($7/mo) or Free

### 3.2 — Set Environment Variables in Render

In the Render dashboard → Environment tab, set:

| Key | Value |
|---|---|
| `DEBUG` | `False` |
| `SECRET_KEY` | *(Generate a random 50-char string)* |
| `ALLOWED_HOSTS` | `collabforms-api.onrender.com` |
| `DB_NAME` | *(From Neon)* |
| `DB_USER` | *(From Neon)* |
| `DB_PASSWORD` | *(From Neon)* |
| `DB_HOST` | *(From Neon)* |
| `DB_PORT` | `5432` |
| `DB_SSLMODE` | `require` |
| `MODEL_PATH` | `weights.onnx` |
| `CORS_ALLOWED_ORIGINS` | *(Add after Vercel deploy — e.g., `https://collabforms.vercel.app`)* |
| `COOKIE_SAMESITE` | `None` |

### 3.3 — Run Database Migrations

After Render deploys successfully, open the **Shell** tab and run:

```bash
python manage.py migrate
python manage.py createsuperuser
```

### 3.4 — Verify Backend is Live

Visit: `https://collabforms-api.onrender.com/`  
Expected: Django homepage renders without errors.

---

## STEP 4 — Deploy Frontend on Vercel

### 4.1 — Import to Vercel

1. Go to **https://vercel.com/new**
2. Import your GitHub repository
3. Set the **Root Directory** to `FYP_code/frontend`
4. Framework Preset will auto-detect as **Vite**
5. Build Command: `npm run build` (auto-detected)
6. Output Directory: `dist` (auto-detected)

### 4.2 — Set Environment Variables in Vercel

In the Vercel project → Settings → Environment Variables:

| Key | Value |
|---|---|
| `VITE_API_BASE_URL` | `https://collabforms-api.onrender.com` |

### 4.3 — Deploy

Click **Deploy**. Vercel builds the Vite bundle and deploys globally to their CDN edge network.

Your frontend will be live at:  
`https://collabforms.vercel.app`

### 4.4 — Update CORS on Render

Go back to Render → Environment Variables → Update `CORS_ALLOWED_ORIGINS`:
```
https://collabforms.vercel.app
```

Redeploy the Render service for the change to take effect.

---

## STEP 5 — End-to-End Verification Checklist

| Test | Expected Result |
|---|---|
| Visit `https://collabforms.vercel.app` | Homepage loads, no console errors |
| Click Login → enter credentials | JWT cookie is set, redirected to dashboard |
| Navigate to `/detection` → upload a form image | Backend processes the image, detections returned |
| Navigate to `/admin/workflow` | React Flow canvas loads, nodes can be added |
| Open DevTools → Application → Cookies | `auth_token` cookie present with `Secure`, `HttpOnly`, `SameSite=None` |
| Visit `https://collabforms-api.onrender.com/admin/` | Django admin login page loads |

---

## Environment Variables Summary Reference

### Backend (Render)

```env
DEBUG=False
SECRET_KEY=your-50-char-random-secret
ALLOWED_HOSTS=collabforms-api.onrender.com
DB_NAME=collabforms
DB_USER=collabforms_owner
DB_PASSWORD=your_neon_password
DB_HOST=ep-xxx.us-east-2.aws.neon.tech
DB_PORT=5432
DB_SSLMODE=require
MODEL_PATH=weights.onnx
CORS_ALLOWED_ORIGINS=https://collabforms.vercel.app
COOKIE_SAMESITE=None
```

### Frontend (Vercel)

```env
VITE_API_BASE_URL=https://collabforms-api.onrender.com
```

---

## Files Created During Deployment Setup

| File | Location | Purpose |
|---|---|---|
| `Dockerfile` | `FYP_code/backend/` | Builds the production Docker image |
| `.dockerignore` | `FYP_code/backend/` | Excludes secrets and local files from image |
| `render.yaml` | `FYP_code/backend/` | Render Blueprint auto-deploy config |
| `vercel.json` | `FYP_code/frontend/` | Vercel SPA routing + asset caching |
| `requirements.txt` | `FYP_code/` | Updated with gunicorn + whitenoise |
| `Backend/settings.py` | `FYP_code/backend/` | Production-ready settings with env flags |
| `myapp/views.py` | `FYP_code/backend/` | Dynamic cookie security from settings |
| `.env.example` | Both `backend/` & `frontend/` | Template for developers |
