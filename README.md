# 🎯 LeadTracker — Automated Lead Management & Email Tracking System

A full-stack app built with **React + Node.js/Express + MongoDB + Nodemailer**.

---

## ✨ Features
- **Lead Capture Form** — Name, Email, Phone, Company, Requirement
- **MongoDB Storage** — All leads stored with timestamps
- **Automated Email** — Personalized email sent via Nodemailer on form submit
- **Email Open Tracking** — Invisible 1x1 pixel in email tracks opens
- **Link Click Tracking** — Redirect URL stores click events
- **Analytics Dashboard** — Total Leads, Emails Sent, Opened, Open Rate, Clicks, Click Rate
- **Charts** — Funnel, Priority Pie, Category Bar, Daily Line chart
- **AI Lead Classification** — Auto-categorizes requirements (AI/Web/Mobile/Cloud/Data) with priority (High/Medium/Low)

---

## 🏗️ Architecture

```
lead-tracker/
├── backend/                   # Node.js + Express
│   ├── models/Lead.js         # Mongoose schema
│   ├── routes/leads.js        # All API routes
│   ├── server.js              # Entry point
│   └── .env.example           # Environment config
└── frontend/                  # React + Tailwind + Recharts
    └── src/
        ├── App.js             # Router + Navbar
        └── pages/
            ├── FormPage.js    # /form route
            └── AnalyticsPage.js # /analytics route
```

### How Tracking Works

**Email Open Tracking:**
- Each lead gets a unique UUID (`trackingId`)
- A 1×1 transparent GIF is embedded in the email: `GET /api/track/open/:trackingId`
- When the email client loads the image, the backend updates `emailOpened: true` and increments `openCount`

**Link Click Tracking:**
- The "Learn More" button in the email points to: `GET /api/track/click/:trackingId`
- When clicked, the backend updates `linkClicked: true`, increments `clickCount`, then **redirects** to the actual destination URL
- Dashboard shows total clicks and click rate

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Gmail account with App Password

### 1. Clone & Install
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Backend Environment
```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/leadtracker
# For MongoDB Atlas: mongodb+srv://user:pass@cluster.mongodb.net/leadtracker

EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_char_app_password   # See note below
BASE_URL=http://localhost:5000
FRONTEND_URL=http://localhost:3000
REDIRECT_URL=https://your-website.com  # Where trackable link redirects to
```

> **Gmail App Password:** Go to Google Account → Security → 2-Step Verification → App Passwords → Generate for "Mail"

### 3. Run the App

Terminal 1 — Backend:
```bash
cd backend
npm run dev    # or: npm start
```

Terminal 2 — Frontend:
```bash
cd frontend
npm start
```

### 4. Open in Browser
- **Form:** http://localhost:3000/form
- **Analytics:** http://localhost:3000/analytics

---

## 📡 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/leads` | Submit lead form |
| GET | `/api/leads` | Get all leads |
| GET | `/api/leads/analytics` | Get aggregated stats |
| GET | `/api/track/open/:id` | Track email open (pixel) |
| GET | `/api/track/click/:id` | Track link click + redirect |

---

## 🧪 Technologies Used
- **Frontend:** React 18, React Router v6, Recharts, Axios
- **Backend:** Node.js, Express, Mongoose, Nodemailer, UUID
- **Database:** MongoDB
- **Email:** Nodemailer with Gmail SMTP
- **Tracking:** 1x1 GIF pixel (open), redirect URL (click)

---

## 📝 AI Classification Logic
The system classifies leads into categories based on keywords in the requirement field:

| Keyword | Category | Priority |
|---------|----------|----------|
| ai, chatbot, automation, ml | AI Automation | High |
| website, web, react, ui | Web Development | Medium |
| mobile, app, android, ios | Mobile Development | High |
| cloud, aws, devops, deploy | Cloud & DevOps | Medium |
| data, analytics, dashboard | Data & Analytics | Medium |
| urgent, asap, critical | (any) | High |
| explore, interested, inquiry | (any) | Low |
