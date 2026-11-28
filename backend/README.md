# DoubtDesk AI - Backend

1. `npm install`
2. `cp .env.example .env` and edit secrets (keep AI_PROVIDER=mock to test without a key)
3. Start MongoDB, then `npm run seed` (admin + teacher), then `npm run dev`
4. Test with `api-tests.http` (VS Code REST Client) or Postman.

Seeded logins: admin@doubtdesk.com / Admin@123, teacher@doubtdesk.com / Teacher@123
