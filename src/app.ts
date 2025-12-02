import express, { Express, Request, Response, NextFunction } from 'express';
import testRoutes from './routes/test.routes';
import authRoutes from './routes/auth.routes';
import usersRoutes from './routes/users.routes';
import chatRoutes from './routes/chat.routes';
import transcribeRoutes from './routes/transcribe.routes';

const app: Express = express();

// Middlewares base
app.use(express.json());

// CORS básico (sin dependencia externa)
app.use((req: Request, res: Response, next: NextFunction) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Rutas
app.use(testRoutes);
app.use(authRoutes);
app.use(usersRoutes);
app.use(chatRoutes);
app.use(transcribeRoutes);

export default app;
