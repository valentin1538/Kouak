import express from 'express';
import http from 'http';
import cors from 'cors';
import { createSocketServer } from './socket.js';
import dotenv from 'dotenv';
import router from './routes.js';
import prisma from './prisma.js';

dotenv.config();

const app = express();
app.use(express.json());

const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
app.use(cors({ origin: clientUrl, credentials: true }));
app.use('/api', router);

const server = http.createServer(app);
const io = createSocketServer(server, clientUrl);

// Rendre l'instance Socket.IO accessible aux routes
app.set('io', io);

// socket handlers moved to socket.js

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`API + Socket.io running on http://localhost:${PORT}`);
});


