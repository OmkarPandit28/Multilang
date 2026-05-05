# InternHub — Setup & Run Guide

## Prerequisites (install these first if not already installed)
- Node.js v18+  → https://nodejs.org
- PostgreSQL 14+ → https://www.postgresql.org/download/

---

## STEP 1 — Create the database

Open your terminal and run:

```
psql -U postgres -c "CREATE DATABASE internhub;"
psql -U postgres -d internhub -f server/setup.sql
```

If your PostgreSQL username is different from `postgres`, replace it.

---

## STEP 2 — Configure environment

Open `server/.env` and update these values:

```
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/internhub
JWT_SECRET=any_long_random_string
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
```

**For Gmail App Password:**
1. Go to https://myaccount.google.com/security
2. Enable 2-Step Verification
3. Search "App passwords" → create one for "Mail"
4. Use that 16-char password as EMAIL_PASS

> If you skip email config, OTP will print to the terminal console instead of email (works fine for testing).

---

## STEP 3 — Install dependencies

```
npm install
npm run install:all
```

---

## STEP 4 — Start the app

```
npm run dev
```

This starts both servers:
- Frontend → http://localhost:5173
- Backend  → http://localhost:3001

---

## STEP 5 — Use the app

1. Open http://localhost:5173
2. Register an account
3. Use the language switcher in the navbar
4. Select French → OTP modal appears → check terminal for OTP code (or email if configured)
5. Enter the 6-digit code → French activates

---

## Project Structure

```
internhub/
├── package.json          ← root scripts
├── SETUP.md              ← this file
├── server/
│   ├── .env              ← your config (edit this)
│   ├── setup.sql         ← run once to create DB tables
│   ├── index.js          ← Express server entry
│   └── routes/
│       ├── auth.js       ← /api/auth/register, /login, /me
│       ├── language.js   ← /api/language/send-otp, /verify-otp, /save, /status
│       └── internships.js
└── client/
    ├── public/locales/   ← en/es/hi/pt/zh/fr JSON translation files
    └── src/
        ├── App.jsx
        ├── context/
        │   ├── LanguageContext.jsx  ← i18n + t() function
        │   └── AuthContext.jsx
        ├── components/
        │   ├── Navbar.jsx           ← language switcher dropdown
        │   ├── FrenchOtpModal.jsx   ← OTP popup
        │   ├── Footer.jsx
        │   └── Toast.jsx
        └── pages/
            ├── Home.jsx
            ├── Internships.jsx
            ├── Login.jsx
            ├── Register.jsx
            └── Profile.jsx
```

---

## Troubleshooting

**"psql: command not found"**
→ PostgreSQL is not in PATH. Use full path or install from postgresql.org

**"connect ECONNREFUSED 5432"**
→ PostgreSQL is not running. Start it:
- Mac: `brew services start postgresql`
- Windows: Start "PostgreSQL" from Services
- Linux: `sudo systemctl start postgresql`

**"Invalid token"**
→ Clear localStorage in browser DevTools and login again.

**OTP not arriving in email**
→ Check terminal — OTP prints there in dev mode.
→ If using Gmail, make sure you used an App Password, not your real password.
