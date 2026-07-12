# Deploying FixMyArea

This guide gets your site live on the internet, free, using:
- **MongoDB Atlas** — free cloud database (replaces your local MongoDB)
- **Render** — free hosting for the Node.js server (which also serves your frontend, since it's one app now)

Takes about 20 minutes.

---

## 1. Push your code to GitHub

If you haven't already:
1. Create a new repository on [github.com](https://github.com/new) (e.g. `fix-my-area`)
2. In your project folder:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/fix-my-area.git
   git push -u origin main
   ```

The `.gitignore` already included makes sure `node_modules`, your `.env`, and uploaded photos don't get committed.

---

## 2. Set up MongoDB Atlas (free cloud database)

Your local MongoDB only exists on your own computer — Render can't reach it. Atlas gives you a MongoDB database that lives on the internet instead.

1. Go to [mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register) and sign up (free)
2. Create a new **free (M0) cluster** — any provider/region is fine
3. **Database Access** (left sidebar) → Add New Database User → set a username and password (save these)
4. **Network Access** (left sidebar) → Add IP Address → **Allow Access from Anywhere** (`0.0.0.0/0`) — needed since Render's servers don't have a fixed IP
5. Go back to your cluster → **Connect** → **Drivers** → copy the connection string. It looks like:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. Replace `<username>` and `<password>` with the real values, and add your database name before the `?`:
   ```
   mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/fixmyarea?retryWrites=true&w=majority
   ```
   Save this full string — you'll paste it into Render in step 4.

---

## 3. Create a Web Service on Render

1. Go to [render.com](https://render.com) and sign up (free — you can sign up with GitHub directly)
2. **New** → **Web Service**
3. Connect your GitHub account and select your `fix-my-area` repository
4. Fill in these settings:
   | Setting | Value |
   |---|---|
   | **Name** | `fix-my-area` (or anything you like) |
   | **Root Directory** | `backend` |
   | **Build Command** | `npm install` |
   | **Start Command** | `npm start` |
   | **Instance Type** | Free |

---

## 4. Add environment variables

Still on Render, scroll to **Environment Variables** and add:

| Key | Value |
|---|---|
| `MONGODB_URI` | your full Atlas connection string from step 2 |
| `JWT_SECRET` | any long random string (don't reuse your local dev one) |

You don't need to set `PORT` — Render sets that automatically and your `server.js` already reads `process.env.PORT`.

---

## 5. Deploy

Click **Create Web Service**. Render will install dependencies and start your server. Watch the logs — you should eventually see:
```
✅ Connected to MongoDB at mongodb+srv://...
✅ FixMyArea is running...
```

Render gives you a live URL like `https://fix-my-area.onrender.com` — that's your deployed site.

---

## 6. Seed data / make yourself admin (optional)

Render's free tier doesn't give you an interactive terminal the way your local machine does, but you can run one-off commands from the **Shell** tab on your service's Render dashboard:
```bash
npm run seed
node make-admin.js you@example.com
```

---

## ⚠️ Important limitation: uploaded photos

Render's **free tier** uses ephemeral storage — meaning anything saved to `backend/uploads/` gets **wiped every time the service restarts or redeploys** (free services also spin down after inactivity and restart on the next visit). This means:
- New issue reports and accounts (stored in MongoDB Atlas) are safe and permanent
- But **uploaded photos will disappear** after a restart

This is fine for a portfolio demo, but if you want photos to persist reliably, the real fix is switching image storage to a cloud provider instead of local disk — e.g. **Cloudinary** (has a generous free tier and is a small code change: swap the `multer.diskStorage` in `backend/src/middleware/upload.js` for `multer-storage-cloudinary`). Happy to help you wire that up if you want photos to actually stick around long-term.

---

## Updating your live site later

Whenever you make changes locally:
```bash
git add .
git commit -m "describe your change"
git push
```
Render automatically redeploys on every push to `main` — no extra steps needed.
