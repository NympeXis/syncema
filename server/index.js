const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const roomPages = new Map();
const roomLikes = new Map(); // Store likes per room: { roomCode: { movieId: count } }
const roomUsers = {}; // { roomCode: Set(socket.id) }

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Watch Party / Swipe Odasına Katılma
  socket.on('join_room', (roomCode) => {
    socket.join(roomCode);
    console.log(`User ${socket.id} joined room ${roomCode}`);
    
    if (!roomPages[roomCode]) {
      roomPages[roomCode] = Math.floor(Math.random() * 3) + 1;
    }
    
    if (!roomUsers[roomCode]) {
      roomUsers[roomCode] = new Set();
    }
    roomUsers[roomCode].add(socket.id);
    
    socket.emit('room_settings', { page: roomPages[roomCode] });
    
    // Broadcast user count and new user join
    io.to(roomCode).emit('user_joined', { userId: socket.id, message: 'Bir kullanıcı odaya katıldı!' });
    io.to(roomCode).emit('room_info', { userCount: roomUsers[roomCode].size });
  });

  // Film Kaydırma (Swipe) İşlemi
  socket.on('swipe_movie', (data) => {
    if (data.liked) {
      if (!roomLikes[data.roomCode]) roomLikes[data.roomCode] = {};
      if (!roomLikes[data.roomCode][data.movieId]) roomLikes[data.roomCode][data.movieId] = new Set();
      
      roomLikes[data.roomCode][data.movieId].add(socket.id);
      
      // Çoğunluk Kuralı (Yarısından 1 fazlası beğenirse eşleşir)
      const totalUsersInRoom = roomUsers[data.roomCode] ? roomUsers[data.roomCode].size : 1;
      const neededMatches = Math.floor(totalUsersInRoom / 2) + 1;
      
      if (roomLikes[data.roomCode][data.movieId].size >= neededMatches) {
         io.to(data.roomCode).emit('match_notification', { movieTitle: data.movieTitle });
      }
    }
    socket.to(data.roomCode).emit('peer_swiped', data);
  });

  // Canlı Sohbet Mesajı Gönderme
  socket.on('send_message', (data) => {
    io.to(data.roomCode).emit('receive_message', data);
  });

  // WebRTC Signaling
  socket.on('webrtc_ready', (data) => {
    socket.to(data.roomCode).emit('webrtc_ready', { senderId: socket.id });
  });

  socket.on('webrtc_offer', (data) => {
    socket.to(data.roomCode).emit('webrtc_offer', {
      sdp: data.sdp,
      senderId: socket.id,
      targetId: data.targetId
    });
  });

  socket.on('webrtc_answer', (data) => {
    socket.to(data.roomCode).emit('webrtc_answer', {
      sdp: data.sdp,
      senderId: socket.id,
      targetId: data.targetId
    });
  });

  socket.on('webrtc_ice_candidate', (data) => {
    socket.to(data.roomCode).emit('webrtc_ice_candidate', {
      candidate: data.candidate,
      senderId: socket.id,
      targetId: data.targetId
    });
  });

  socket.on('like_movie', (data) => {
    const { roomCode, movieId } = data;
    if (!roomLikes.has(roomCode)) {
      roomLikes.set(roomCode, new Map());
    }
    const likesMap = roomLikes.get(roomCode);
    const currentLikes = (likesMap.get(movieId) || 0) + 1;
    likesMap.set(movieId, currentLikes);

    const room = io.sockets.adapter.rooms.get(roomCode);
    const usersInRoom = room ? room.size : 1;

    // Match if everyone in the room (and >1 person) liked it
    if (currentLikes >= usersInRoom && usersInRoom > 1) {
      io.to(roomCode).emit('match_found', { movieId });
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    // Cleanup users from rooms if necessary
    for (const roomCode in roomUsers) {
      if (roomUsers[roomCode].has(socket.id)) {
        roomUsers[roomCode].delete(socket.id);
        io.to(roomCode).emit('room_info', { userCount: roomUsers[roomCode].size });
      }
    }
  });
});

// Auth Routes
app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashedPassword]);
    res.json({ success: true, message: 'User registered' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'Bu kullanıcı adı zaten alınmış.' });
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
    if (rows.length === 0) return res.status(400).json({ error: 'Hatalı kullanıcı adı veya şifre.' });
    
    const valid = await bcrypt.compare(password, rows[0].password);
    if (!valid) return res.status(400).json({ error: 'Hatalı kullanıcı adı veya şifre.' });
    
    const token = jwt.sign({ id: rows[0].id, username: rows[0].username }, 'super_secret_key', { expiresIn: '24h' });
    res.json({ success: true, token, username: rows[0].username });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/score', async (req, res) => {
  const { username, score, category } = req.body;
  try {
    const [userRows] = await pool.query('SELECT id FROM users WHERE username = ?', [username]);
    if (userRows.length === 0) return res.status(400).json({ error: 'Kullanıcı bulunamadı.' });
    
    await pool.query('INSERT INTO scores (user_id, score, category) VALUES (?, ?, ?)', [userRows[0].id, score, category]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/leaderboard', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT users.username, SUM(scores.score) as score, scores.category 
      FROM scores 
      JOIN users ON scores.user_id = users.id 
      GROUP BY users.id, users.username, scores.category
      ORDER BY score DESC 
      LIMIT 10
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get User Total Score
app.get('/user/score/:username', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT SUM(scores.score) as totalScore 
      FROM scores 
      JOIN users ON scores.user_id = users.id 
      WHERE users.username = ?
    `, [req.params.username]);
    res.json({ score: rows[0].totalScore || 0 });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Toggle Watchlist/History
app.post('/watchlist', async (req, res) => {
  const { username, movieId, title, posterPath, type } = req.body; // type: 'watchlater' or 'history'
  try {
    const [users] = await pool.query('SELECT id FROM users WHERE username = ?', [username]);
    if (users.length === 0) return res.status(404).json({ error: 'User not found' });
    const userId = users[0].id;

    const [existing] = await pool.query('SELECT * FROM watchlist WHERE user_id = ? AND movie_id = ? AND type = ?', [userId, movieId, type]);
    
    if (existing.length > 0) {
      await pool.query('DELETE FROM watchlist WHERE id = ?', [existing[0].id]);
      res.json({ message: 'Removed', action: 'removed' });
    } else {
      await pool.query('INSERT INTO watchlist (user_id, movie_id, title, poster_path, type) VALUES (?, ?, ?, ?, ?)', [userId, movieId, title, posterPath, type]);
      res.json({ message: 'Added', action: 'added' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get Watchlist
app.get('/watchlist/:username', async (req, res) => {
  try {
    const [users] = await pool.query('SELECT id FROM users WHERE username = ?', [req.params.username]);
    if (users.length === 0) return res.status(404).json({ error: 'User not found' });
    
    const [list] = await pool.query('SELECT * FROM watchlist WHERE user_id = ? ORDER BY created_at DESC', [users[0].id]);
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
