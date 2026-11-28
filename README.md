# DoubtDesk AI

```
DoubtDesk-AI/
├── backend/    Express + MongoDB API   (deploy on Render)
└── frontend/   React (Vite) app        (deploy on Vercel)
```

## Run locally
**Backend**
```
cd backend
npm install
cp .env.example .env        # fill MONGO_URI + 2 JWT secrets (AI_PROVIDER=mock works with no key)
npm run seed                # admin@doubtdesk.com / Admin@123, teacher@doubtdesk.com / Teacher@123
npm run dev                 # http://localhost:5000
```
**Frontend** (second terminal)
```
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:5000/api
npm run dev                 # http://localhost:5173
```

## Deploy (all free tiers)
1. **MongoDB Atlas** – create a free M0 cluster → Database Access: add a user → Network Access: allow `0.0.0.0/0` → Connect → Drivers → copy the connection string and put `/doubtdesk` before the `?`.
2. **Push to GitHub** – one repo containing both folders.
3. **Backend on Render** – New → Web Service → pick repo. Root Directory `backend`, Build `npm install`, Start `npm start`. Environment variables: `MONGO_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `AI_PROVIDER`, `AI_API_KEY`, `CLIENT_URL` (set later). Check `https://<service>.onrender.com/api/health`.
4. **Frontend on Vercel** – New Project → same repo. Root Directory `frontend`, framework Vite. Env var `VITE_API_URL=https://<service>.onrender.com/api`. Deploy.
5. **Connect them** – on Render set `CLIENT_URL=https://<your-app>.vercel.app` (no trailing slash) and redeploy.
6. **Create admin/teacher in production** – on your laptop put the Atlas URI in `backend/.env`, set `SEED_ADMIN_PASSWORD` and `SEED_TEACHER_PASSWORD`, run `npm run seed`.
