# FixMyArea

A civic-tech website for reporting, tracking, and resolving local neighborhood issues — potholes, garbage dumps, broken streetlights, water leakage, and unsafe public spaces.

Frontend: **HTML, CSS, and vanilla JavaScript**. Backend: **Node.js + Express + MongoDB**, with real-time notifications over **Socket.io**.

**One server, one port.** The Express backend serves the website directly — there is no separate frontend server. Just `npm start` and open your browser.

> 📄 **First time?** See [`backend/SETUP.md`](./backend/SETUP.md) — about 10 minutes.

## ✨ Features

- **Real accounts** — sign up / log in; passwords hashed with bcrypt, sessions via JWT
- **Report Issue** — title, category, area, description, severity, photo upload, duplicate detection
- **Explore Issues** — search, filter, sort, grid/list toggle, one-vote-per-user upvoting
- **Issue Details** — status timeline, comments, related nearby issues; admins can update status or delete spam/fake reports — enforced server-side, not just hidden in the UI
- **Notifications** — a 🔔 bell that updates live via Socket.io the moment a report is submitted or resolved
- **Dashboard** — KPI cards and canvas charts (category breakdown, status split, volume over time, top areas)
- **My Reports** — your own submissions, editable/deletable while still "Reported"
- **Dark / light mode**, fully responsive

## 🚀 Running it

```bash
cd backend
npm install
cp .env.example .env
npm run seed      # optional — adds sample data
npm start
```
Then open **http://localhost:5000**.

Full details in [`backend/SETUP.md`](./backend/SETUP.md).

## 🌍 Deploying

Want this live on the internet, not just your own machine? See [`backend/DEPLOY.md`](./backend/DEPLOY.md) — free hosting via Render + MongoDB Atlas, about 20 minutes.

## 📁 Project structure

```
fix-my-area/
├── home.html, report.html, explore.html, issue-details.html,
│   dashboard.html, my-reports.html, about.html, contact.html,
│   login.html, signup.html
├── css/style.css
├── js/
│   ├── api-client.js   # talks to the backend (relative paths — same origin)
│   ├── data.js           # DB — one consistent method interface
│   ├── app.js               # nav, theme, auth UI, live notifications
│   ├── report.js, explore.js, dashboard.js
├── backend/
│   ├── server.js         # Express + Socket.io + MongoDB — serves the frontend too
│   ├── seed.js, clear.js, list-issues.js, make-admin.js, fix-image-urls.js
│   ├── .env.example
│   ├── SETUP.md
│   └── src/
│       ├── models/       # User, Issue, Comment, Upvote, Notification
│       ├── routes/       # auth, issues, notifications
│       ├── middleware/   # JWT auth, photo upload
│       └── utils/        # notification helper
└── assets/
```

## 🛣️ Roadmap

- Map-based reporting (lat/lng + Leaflet)
- Email alerts (Nodemailer + SMTP)
- AI-assisted category suggestions
- Marathi, Hindi, and English language support
