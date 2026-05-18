# 💬 Connectify — Premium Realtime Chat App

A full-stack realtime messaging app built with Node.js, Express, Socket.io and vanilla HTML/CSS/JS.

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
cd connectify
npm install
```

### 2. Start the server
```bash
npm start
```

### 3. Open in browser
```
http://localhost:3000
```

---

## 📁 Project Structure

```
connectify/
├── server.js          # Express + Socket.io backend
├── package.json       # Dependencies
├── public/
│   ├── index.html     # Main app HTML
│   ├── style.css      # Full premium CSS
│   ├── app.js         # Frontend JS logic
│   ├── manifest.json  # PWA manifest
│   ├── uploads/       # User-uploaded images (auto-created)
│   ├── icons/         # App icons (add icon-192.png, icon-512.png)
│   └── sounds/        # Optional notification sounds
└── README.md
```

---

## 📱 Features

- **Realtime messaging** via Socket.io WebSockets
- **Image sending** with Multer upload
- **Typing indicator** with animated dots
- **Seen ticks** (WhatsApp-style double tick)
- **Online / Offline status** with last seen
- **Emoji picker** (75+ emojis)
- **Dark / Light mode** toggle with persistence
- **Splash screen** animation
- **Profile name + avatar** on login
- **Auto-scroll** to latest message
- **Chat bubbles** (green for sent, dark for received)
- **Notification sound** on incoming messages
- **Mobile-first** responsive design
- **PWA installable** (manifest.json included)
- **Keyboard avoidance** on mobile

---

## 🌐 Deploy to Internet (for 2 phones)

### Option A: Railway (free)
1. Push to GitHub
2. Connect repo at railway.app
3. Set start command: `node server.js`
4. Open the URL on both phones

### Option B: Render (free)
1. Push to GitHub
2. New Web Service at render.com
3. Build: `npm install`, Start: `node server.js`

### Option C: Local Network
Both phones on same WiFi:
```
http://YOUR_PC_IP:3000
```

---

## 📲 AppsGeyser Upload

1. Start your server (Railway/Render/VPS)
2. Go to appsgeyser.com
3. Create a **Website** app
4. Enter your server URL
5. Build → Download APK → Install on Android

---

## ⚙️ Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT`   | `3000`  | Server port |

---

## 📦 Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| express | ^4.18   | HTTP server |
| socket.io | ^4.7  | Realtime WebSockets |
| multer  | ^1.4.5  | File/image uploads |
| uuid    | ^9.0    | Unique message IDs |

---

Built with ❤️ — Connectify
