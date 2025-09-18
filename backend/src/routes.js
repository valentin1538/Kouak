import express from 'express';
import prisma from './prisma.js';
import { authMiddleware, login, register } from './auth.js';

const router = express.Router();

// Middleware pour injecter l'instance Socket.IO dans les requêtes
router.use((req, res, next) => {
  req.io = req.app.get('io');
  next();
});

router.post('/auth/register', register);
router.post('/auth/login', login);

router.get('/me', authMiddleware, async (req, res) => {
  const me = await prisma.user.findUnique({ where: { id: req.userId }, select: { id: true, username: true, email: true } })
  res.json(me)
});

router.get('/users', authMiddleware, async (_req, res) => {
  const users = await prisma.user.findMany({ select: { id: true, username: true, email: true } });
  res.json(users);
});

router.get('/messages', authMiddleware, async (_req, res) => {
  const messages = await prisma.message.findMany({
    orderBy: { createdAt: 'asc' },
    include: { user: { select: { id: true, username: true } } }
  });
  res.json(messages.map(m => ({
    id: m.id,
    content: m.content,
    createdAt: m.createdAt,
    user: m.user
  })));
});

router.post('/messages', authMiddleware, async (req, res) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: 'Content required' });
  const created = await prisma.message.create({
    data: { content, userId: req.userId },
    include: { user: { select: { id: true, username: true } } }
  });
  res.status(201).json({
    id: created.id,
    content: created.content,
    createdAt: created.createdAt,
    user: created.user
  });
});

export default router;


