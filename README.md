# 📘 DoubtDesk AI

> Students post doubts and get an instant AI answer. A teacher then **verifies** it or **writes a correction**.

A full-stack MERN-style project: **Express + MongoDB** backend, **React (Vite)** frontend.

---

## ✨ Features

- **Authentication:** register and login with JWT access and refresh tokens; passwords hashed with bcrypt
- **Roles (RBAC):** student, teacher and admin, enforced by middleware on the server and by protected routes in the UI
- **Ask a doubt:** the student picks a subject, and the server calls an AI service and saves the answer
- **Teacher verification:** a teacher marks the answer verified or writes a correction
- **Teacher verified badge:** shown to students on every checked answer
- **Bookmarks and history:** save answers, and browse past doubts with a subject filter and pagination
- **Custom rate limiting:** an in-memory limiter written from scratch, with no library
- **Error handling:** AI failures are handled by central error middleware, and the doubt is kept so the student can retry
- **Admin report:** "most asked topics" built with a MongoDB aggregation, plus user and role management

## 🧰 Tech stack

| Layer | Tools |
|---|---|
| Backend | Node.js, Express, Mongoose, dotenv, bcrypt, jsonwebtoken |
| Frontend | React 18, react-router-dom, Context API, Fetch API, Vite |
| Database | MongoDB (Atlas or local) |
| AI | Google Gemini or Anthropic Claude, called from the server with Fetch (a `mock` mode needs no key) |

## 📁 Project structure

```
DoubtDesk-AI/
├── backend/     Express API        → see backend/README.md
└── frontend/    React app (Vite)
```

## 👥 User roles

| Role | Can do |
|---|---|
| **Student** | Register, post doubts, view history, retry failed AI answers, bookmark answers |
| **Teacher** | See the review queue, mark answers verified, write corrections |
| **Admin** | Everything a teacher can do, plus the topics report and changing user roles |

Public registration always creates a **student**. Teacher and admin accounts are created by the seed script, and an admin can promote users later.

---

## 🚀 Run locally

**Requirements:** Node.js 18+ and a MongoDB database (Atlas free tier or a local install).

### 1. Backend

```bash
cd backend
npm install
```

Create the env file (`copy .env.example .env` on Windows CMD, `cp .env.example .env` on Mac/Linux), fill it in (see the table below), then:

```bash
npm run seed     # creates the admin and teacher accounts
npm run dev      # http://localhost:5000
```

### 2. Frontend (a second terminal)

```bash
cd frontend
npm install
```

Create the env file the same way (`copy .env.example .env`), then:

```bash
npm run dev      # http://localhost:5173
```

Open **https://doubtdeskai.onrender.com

** and click **Register** to create a student account.

### Environment variables

**`backend/.env`**

| Variable | Description |
|---|---|
| `PORT` | Server port (default `5000`) |
| `MONGO_URI` | MongoDB connection string, ending in the database name (e.g. `.../doubtDesk`) |
| `CLIENT_URL` | Frontend URL(s) allowed by CORS, comma separated, with no trailing slash |
| `JWT_ACCESS_SECRET` | Long random string for access tokens |
| `JWT_REFRESH_SECRET` | A **different** long random string for refresh tokens |
| `JWT_ACCESS_EXPIRES` / `JWT_REFRESH_EXPIRES` | Token lifetimes (default `15m` / `7d`) |
| `AI_PROVIDER` | `mock`, `gemini` or `anthropic` |
| `AI_API_KEY` | API key for the chosen provider (not needed for `mock`) |
| `AI_MODEL` | Model name (e.g. `gemini-3.5-flash`) |
| `SEED_ADMIN_PASSWORD` | Password for the seeded admin account |
| `SEED_TEACHER_PASSWORD` | Password for the seeded teacher account |

**`frontend/.env`**

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend base URL, ending in `/api` (e.g. `http://localhost:5000/api`) |

> 🔒 `.env` files are git-ignored. Never commit real passwords, secrets or API keys.

Generate a strong secret with:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## ☁️ Deploy (free tiers)

Order: **Atlas → GitHub → Render (backend) → Vercel (frontend) → connect them.**

1. **MongoDB Atlas**
   - Create a free M0 cluster and a database user.
   - Under *Network Access*, allow `0.0.0.0/0`.
   - Copy the connection string and add your database name before the `?`.
2. **GitHub:** push this project as one repo.
3. **Render (backend)**
   - New → Web Service, and pick the repo.
   - Settings: Root Directory `backend`, Build Command `npm install`, Start Command `npm start`.
   - Add the `backend/.env` variables in *Environment*. Do not add `PORT`.
   - Check `https://<service>.onrender.com/api/health`.
4. **Vercel (frontend)**
   - New Project, and pick the same repo.
   - Settings: Root Directory `frontend`, framework Vite.
   - Add `VITE_API_URL=https://<service>.onrender.com/api`.
5. **Connect them:** set `CLIENT_URL=https://<your-app>.vercel.app` (no trailing slash) on Render and redeploy.
6. **Seed production:** put the Atlas URI and the `SEED_*` passwords in your local `backend/.env`, then run `npm run seed`.

> ⏱️ Render's free tier sleeps when idle, so the first request after a pause can take 30–60 seconds.

---

## 🛠️ Troubleshooting

| Problem | Fix |
|---|---|
| `bad auth: authentication failed` | The username or password in `MONGO_URI` is wrong. Use a password with only letters and numbers. |
| `Invalid scheme, expected connection string...` | `MONGO_URI` has quotes, spaces or a typo. It must start with `mongodb://` or `mongodb+srv://`. |
| `'vite' is not recognized` | Run `npm install` in `frontend`. |
| "Cannot reach the server" | The backend isn't running, or `VITE_API_URL` is wrong. |
| CORS error in the browser | `CLIENT_URL` on the backend doesn't match the frontend URL exactly. |
| AI answer fails | Check the backend terminal for the `[AI error]` line. Check `AI_API_KEY` and `AI_MODEL`. |
| Teacher or admin login fails | Run `npm run seed`, using the passwords from your `.env`. |

---

## 📄 License

Created as a university project (Node.js course). Free to use for learning.
