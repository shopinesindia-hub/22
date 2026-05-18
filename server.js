const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
  pingTimeout: 60000,
  pingInterval: 25000
});

// ─── Storage ──────────────────────────────────────────────────────────────────
let users = {};         // socketId → { id, name, avatar, online, lastSeen }
let messages = [];      // persisted chat history (in-memory)
const MAX_MESSAGES = 500;

// ─── Multer ───────────────────────────────────────────────────────────────────
const uploadDir = path.join(__dirname, 'public/uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    cb(null, allowed.test(file.mimetype));
  }
});

// ─── Static & Middleware ──────────────────────────────────────────────────────
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── Image Upload Route ───────────────────────────────────────────────────────
app.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  res.json({ url: `/uploads/${req.file.filename}` });
});

// ─── Socket.io ────────────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`[+] Socket connected: ${socket.id}`);

  // Send chat history on connect
  socket.emit('history', messages);

  // ── Register / Login ────────────────────────────────────────────────────────
  socket.on('register', ({ name, avatar }) => {
    const userId = uuidv4();
    users[socket.id] = {
      id: userId,
      socketId: socket.id,
      name,
      avatar: avatar || null,
      online: true,
      lastSeen: null
    };
    socket.emit('registered', users[socket.id]);
    broadcastUsers();
    console.log(`[✓] Registered: ${name}`);
  });

  // ── Send Message ─────────────────────────────────────────────────────────────
  socket.on('message', (data) => {
    const sender = users[socket.id];
    if (!sender) return;

    const msg = {
      id: uuidv4(),
      senderId: sender.id,
      senderName: sender.name,
      senderAvatar: sender.avatar,
      type: data.type || 'text',   // 'text' | 'image'
      content: data.content,
      timestamp: Date.now(),
      seen: false
    };

    messages.push(msg);
    if (messages.length > MAX_MESSAGES) messages.shift();

    io.emit('message', msg);
  });

  // ── Typing Indicator ─────────────────────────────────────────────────────────
  socket.on('typing', (isTyping) => {
    const sender = users[socket.id];
    if (!sender) return;
    socket.broadcast.emit('typing', { name: sender.name, isTyping });
  });

  // ── Seen Receipt ─────────────────────────────────────────────────────────────
  socket.on('seen', (msgId) => {
    const msg = messages.find(m => m.id === msgId);
    if (msg) {
      msg.seen = true;
      io.emit('seen', msgId);
    }
  });

  // ── Avatar Update ─────────────────────────────────────────────────────────────
  socket.on('updateAvatar', (avatarUrl) => {
    if (users[socket.id]) {
      users[socket.id].avatar = avatarUrl;
      broadcastUsers();
    }
  });

  // ── Disconnect ───────────────────────────────────────────────────────────────
  socket.on('disconnect', () => {
    if (users[socket.id]) {
      users[socket.id].online = false;
      users[socket.id].lastSeen = Date.now();
      broadcastUsers();
      console.log(`[-] Disconnected: ${users[socket.id].name}`);
    }
  });
});

function broadcastUsers() {
  const list = Object.values(users);
  io.emit('users', list);
}

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`\n🚀 Connectify running on http://localhost:${PORT}\n`);
});
