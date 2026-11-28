DoubtDesk AI - Backend
npm install
cp .env.example .env and edit secrets (keep AI_PROVIDER=mock to test without a key)
Start MongoDB, then npm run seed (admin + teacher), then npm run dev
Test with api-tests.http (VS Code REST Client) or Postman.

Seeded accounts: admin@doubtdesk.com and teacher@doubtdesk.com. Their passwords are the SEED_ADMIN_PASSWORD / SEED_TEACHER_PASSWORD values you put in .env.