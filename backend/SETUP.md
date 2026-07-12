# FixMyArea — Setup

This runs as **one server** now — the backend serves the website itself, so there's only ever one terminal window and one port to worry about.

## What you need installed

- **Node.js** (v18+) — [nodejs.org](https://nodejs.org)
- **MongoDB** running locally (or a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster)

## 1. Install MongoDB (skip if already installed)

**Windows:** download from [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community), run the installer, choose "Install as a Service" (default) so it starts automatically.

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux:** follow [MongoDB's Ubuntu install guide](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-ubuntu/), then `sudo systemctl start mongod`.

**Don't want to install it?** Use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) (free, no install) and use its connection string in step 3.

## 2. Install dependencies

```bash
cd backend
npm install
```

## 3. Configure environment

```bash
cp .env.example .env
```
The defaults work as-is for a local MongoDB install. No editing needed unless you're using Atlas or want to change the port.

## 4. Add sample data (optional)

```bash
npm run seed
```

## 5. Start everything

```bash
npm start
```

You'll see:
```
✅ Connected to MongoDB at mongodb://127.0.0.1:27017/fixmyarea
✅ FixMyArea is running — open this in your browser:
   http://localhost:5000
```

## 6. Open the site

Go to **http://localhost:5000** in your browser. That's it — one server, one port, done.

---

## Everyday use

Every time you want to run the project:
```bash
cd backend
npm start
```
Leave that terminal open, and go to `http://localhost:5000`. Press `Ctrl+C` in that terminal to stop it.

You do **not** need a second terminal, `npx serve`, Python, or anything else — the backend serves the whole website.

## Becoming an admin

```bash
node make-admin.js you@example.com
```
Then log out and back in on the site.

## Useful scripts

Run these from inside the `backend` folder:

| Command | What it does |
|---|---|
| `npm start` | Starts the whole app |
| `npm run dev` | Same, but auto-restarts when you edit backend files |
| `npm run seed` | Adds 10 sample issues (only if the database is empty) |
| `npm run clear` | Deletes all issues/comments/notifications (keeps accounts) |
| `npm run list` | Prints every issue currently in the database, with its real id |
| `node make-admin.js <email>` | Promotes an account to admin |

## Troubleshooting

- **`❌ MongoDB connection failed`** → MongoDB isn't running. Check step 1.
- **Page won't load at all** → make sure `npm start` is still running in its terminal and didn't crash. Check for red error text there.
- **Blank page or 404** → double-check the URL is `http://localhost:5000` (not 5500, not 3000 — there's only one port now).
- **Nothing happens when you click an issue** → open DevTools (F12) → Console tab, click again, and check for a red error. Since this is now one server, the old "clean URLs stripping query strings" bug from `npx serve` can't happen anymore.
