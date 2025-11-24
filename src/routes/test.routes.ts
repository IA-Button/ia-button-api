import { Router, Request, Response, NextFunction } from 'express';
import { getDb } from '../db/mongo';

const router = Router();

router.get('/test', (_req: Request, res: Response) => {
  res.json({ resp: 'Server running...' });
});

router.get('/db/ping', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const db = getDb();
    await db.command({ ping: 1 });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
