// const express = require('express');
// const http = require('http');
// const cors = require('cors');
// const path = require('path');
// const { Server } = require('socket.io');
// require('dotenv').config();

// const connectDB = require('./config/db');
// const authRoutes = require('./routes/authRoutes');
// const issueRoutes = require('./routes/issueRoutes');
// const { initSocket } = require('./socket/socketHandler');
// const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// connectDB();

// const app = express();
// const server = http.createServer(app);

// const io = new Server(server, {
//   cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173' },
// });

// app.set('io', io);
// initSocket(io);

// app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
// app.use(express.json());
// app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// app.get('/api/health', (req, res) => res.json({ status: 'OK' }));
// app.use('/api/auth', authRoutes);
// app.use('/api/issues', issueRoutes);

// app.use(notFound);
// app.use(errorHandler);

// const PORT = process.env.PORT || 5000;
// server.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const issueRoutes = require('./routes/issueRoutes');
const { initSocket } = require('./socket/socketHandler');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173' },
});

app.set('io', io);
initSocket(io);

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (req, res) => res.json({ status: 'OK' }));
app.use('/api/auth', authRoutes);
app.use('/api/issues', issueRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
});