import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { devUserMiddleware } from './middleware/devUser';
import { errorHandler, notFound } from './middleware/errorHandler';
import expenseRoutes from './routes/expense.routes';
import budgetRoutes from './routes/budget.routes';
import chatRoutes from './routes/chat.routes';

const app = express();

// ─── Global Middleware ─────────────────────────────────────────────────────────

app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Health Check ──────────────────────────────────────────────────────────────

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    model: env.AI_MODEL,
  });
});

// ─── Dev User Middleware (Phase 1 — no real auth) ─────────────────────────────

app.use('/api', devUserMiddleware);

// ─── API Routes ────────────────────────────────────────────────────────────────

app.use('/api/expenses', expenseRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/chat', chatRoutes);

// ─── 404 & Error Handling ─────────────────────────────────────────────────────

app.use(notFound);
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────────────────────────

app.listen(env.PORT, () => {
  console.log(`\n🚀 Personal Finance Assistant API`);
  console.log(`   Running at: http://localhost:${env.PORT}`);
  console.log(`   Health:     http://localhost:${env.PORT}/health`);
  console.log(`   Model:      ${env.AI_MODEL}`);
  console.log(`   Env:        ${env.NODE_ENV}\n`);
});

export default app;
