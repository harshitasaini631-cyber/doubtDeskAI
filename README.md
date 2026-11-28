DoubtDesk AI
DoubtDesk-AI/
├── backend/    Express + MongoDB API   (deploy on Render)
└── frontend/   React (Vite) app        (deploy on Vercel)
Run locally

Backend

cd backend
npm install
cp .env.example .env        # fill MONGO_URI, 2 JWT secrets, SEED_ADMIN_PASSWORD, SEED_TEACHER_PASSWORD
npm run seed                # creates admin@doubtdesk.com + teacher@doubtdesk.com (passwords from SEED_* in .env)
npm run dev                 # http://localhost:5000

Frontend (second terminal)

cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:5000/api
npm run dev                 # http://localhost:5173
Deploy (all free tiers)
MongoDB Atlas – create a free M0 cluster → Database Access: add a user → Network Access: allow 0.0.0.0/0 → Connect → Drivers → copy the connection string and put /doubtdesk before the ?.
Push to GitHub – one repo containing both folders.
Backend on Render – New → Web Service → pick repo. Root Directory backend, Build npm install, Start npm start. Environment variables: MONGO_URI, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, AI_PROVIDER, AI_API_KEY, CLIENT_URL (set later). Check https://<service>.onrender.com/api/health.
Frontend on Vercel – New Project → same repo. Root Directory frontend, framework Vite. Env var VITE_API_URL=https://<service>.onrender.com/api. Deploy.
Connect them – on Render set CLIENT_URL=https://<your-app>.vercel.app (no trailing slash) and redeploy.
Create admin/teacher in production – on your laptop put the Atlas URI in backend/.env, set SEED_ADMIN_PASSWORD and SEED_TEACHER_PASSWORD, run npm run seed.