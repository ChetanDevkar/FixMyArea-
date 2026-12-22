<div align="center">

# 🏙️ FixMyArea

**Report it. Track it. Get it fixed.**

A civic-tech web app for reporting, tracking and resolving local neighborhood issues: potholes, garbage dumps, broken streetlights, water leakage and unsafe public spaces.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=flat-square&logo=socketdotio&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT%20%2B%20bcrypt-8B5CF6?style=flat-square)
![Frontend](https://img.shields.io/badge/Frontend-HTML%20%C2%B7%20CSS%20%C2%B7%20Vanilla%20JS-F7DF1E?style=flat-square&logoColor=black)

[![Live demo](https://img.shields.io/badge/Live%20demo-fixmyarea--85rw.onrender.com-22C55E?style=for-the-badge&logo=render&logoColor=white)](https://fixmyarea-85rw.onrender.com/home.html)

**[🌐 Try it live →](https://fixmyarea-85rw.onrender.com/home.html)**

<sub>Hosted on Render's free tier, so the first load after a quiet period can take up to a minute while the server wakes up.</sub>

</div>

> **One server, one port.** The Express backend serves the website directly, so there is no separate frontend server. Run `npm start` and open your browser.

## Table of contents

- [Features](#features)
- [How it works for citizens](#how-it-works-for-citizens)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Quick start](#quick-start)
- [Utility scripts](#utility-scripts)
- [Security](#security)
- [Deployment](#deployment)
- [Project structure](#project-structure)
- [Roadmap](#roadmap)
- [Author](#author)

## Features

| | |
|---|---|
| 🔐 **Real accounts** | Sign up and log in. Passwords are hashed with bcrypt and sessions use JWT. |
| 📝 **Report an issue** | Title, category, area, description, severity and photo upload, with duplicate detection. |
| 🔎 **Explore issues** | Search, filter and sort, switch between grid and list view, and upvote (one vote per user). |
| 📌 **Issue details** | Status timeline, comments and related nearby issues. Admins can update status or delete spam and fake reports. |
| 🔔 **Live notifications** | A bell icon updates in real time over Socket.io when a report is submitted or resolved. |
| 📊 **Dashboard** | KPI cards and canvas charts: category breakdown, status split, volume over time and top areas. |
| 🗂️ **My reports** | See your own submissions. Edit or delete them while they are still in "Reported". |
| 🌗 **Dark / light mode** | Fully responsive on desktop, tablet and mobile. |

## How it works for citizens

1. **Report:** submit a structured report with a title, category, location, severity and a photo in under a minute. It goes straight onto the public board.
2. **Verify:** neighbours upvote real problems and add comments, giving authorities a clear signal of what is urgent.
3. **Resolve:** follow the status from *Reported* to *In Progress* to *Resolved*, so complaints don't vanish into a void.

## Screenshots

<!-- Add screenshots to assets/ and uncomment:
![Home](assets/screenshot-home.png)
![Explore](assets/screenshot-explore.png)
![Dashboard](assets/screenshot-dashboard.png )
 -->

_Screenshots coming soon._

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, vanilla JavaScript, canvas charts |
| Backend | Node.js, Express |
| Database | MongoDB |
| Real time | Socket.io |
| Auth | JWT sessions, bcrypt password hashing |
| Uploads | Photo upload middleware |

## Architecture

```mermaid
flowchart LR
    B["Browser<br/>HTML · CSS · vanilla JS"] -- "REST /api (JWT)" --> E["Express server<br/>one port"]
    E -- "serves the website" --> B
    E <-- "Socket.io live events" --> B
    E --> M[("MongoDB")]
```

The frontend calls the API with relative paths on the same origin, so no CORS setup or second server is needed.

## Quick start

**Prerequisites:** Node.js and a MongoDB database (local or MongoDB Atlas).

```bash
cd backend
npm install
cp .env.example .env     # then open .env and fill in your MongoDB connection string and secrets
npm run seed             # optional: add sample data
npm start
```

Open **http://localhost:5000**.

New here? Follow the step-by-step guide in [`backend/SETUP.md`](./backend/SETUP.md) (about 10 minutes).

## Utility scripts

Run these from the `backend/` folder:

| Command | Purpose |
|---|---|
| `npm run seed` | Add sample data |
| `node clear.js` | Clear the data |
| `node list-issues.js` | List the issues in the database |
| `node make-admin.js` | Give a user admin rights |
| `node fix-image-urls.js` | Repair stored photo URLs click to this shit |

## Security

- Passwords are hashed with **bcrypt** and never stored in plain text.
- Sessions use **JWT**.
- Admin actions (changing status, deleting reports) are **enforced on the server**, not just hidden in the UI.
- Voting is limited to **one upvote per user per issue**.
- Users can only edit or delete their own reports, and only while the status is "Reported".

## Deployment

FixMyArea is live at **https://fixmyarea-85rw.onrender.com/home.html**. To deploy your own copy, follow [`backend/DEPLOY.md`](./backend/DEPLOY.md). It covers free hosting with **Render** and **MongoDB Atlas** and takes about 20 minutes.

## Project structure

```
fix-my-area/
├── home.html, report.html, explore.html, issue-details.html,
│   dashboard.html, my-reports.html, about.html, contact.html,
│   login.html, signup.html
├── css/
│   └── style.css
├── js/
│   ├── api-client.js      # talks to the backend (relative paths, same origin)
│   ├── data.js            # data layer with one consistent method interface
│   ├── app.js             # nav, theme, auth UI, live notifications
│   └── report.js, explore.js, dashboard.js
├── backend/
│   ├── server.js          # Express + Socket.io + MongoDB, also serves the frontend
│   ├── seed.js, clear.js, list-issues.js, make-admin.js, fix-image-urls.js
│   ├── .env.example
│   ├── SETUP.md, DEPLOY.md
│   └── src/
│       ├── models/        # User, Issue, Comment, Upvote, Notification
│       ├── routes/        # auth, issues, notifications
│       ├── middleware/    # JWT auth, photo upload
│       └── utils/         # notification helper
└── assets/
```

## Roadmap

- [ ] Map-based reporting (latitude/longitude with Leaflet)
- [ ] Email alerts (Nodemailer + SMTP)
- [ ] AI-assisted category suggestions
- [ ] Marathi, Hindi and English language support

## Author

Built by **Chetan Devkar** · [GitHub](https://github.com/ChetanDevkar) · [LinkedIn](https://www.linkedin.com/in/chetan-devkar-3a80bb287/)

If this project is useful to you, consider giving it a ⭐.
