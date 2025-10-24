Visiom Platform - Full project (with admin moderation)

How to run:
1. Install Node.js (v16+)
2. Copy .env.example to .env and set JWT_SECRET.
3. npm install
4. npm run migrate
5. (optional) npm run seed - creates admin@visiom.test and dev@visiom.test with password 'senha123'
6. npm start
7. Use public/ files for frontend. admin.html requires an admin JWT token (get by logging in via /api/auth/login).

Features added per your request:
- Admin-only panel (public/admin.html) to approve or ban games.
- Games created by devs are created with approved=false and must be approved by admin to appear publicly.
- Developers can set visibility: public, unlisted, private, and can lock downloads (download_locked).
- Update notes field available for developers when creating/updating games.
- Admin can ban/unban games.
- Purchase and redeem flows remain; private games accessible only to owner/admin/purchased users.
