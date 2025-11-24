import { Router, Request, Response, NextFunction } from 'express';
import { getDb } from '../db/mongo';
import crypto from 'crypto';

const router = Router();

type UsuarioDoc = {
  _id?: any;
  name: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  passwordIterations: number;
  createdAt: Date;
};

function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString('hex');
  const iterations = 100000;
  const hash = crypto.pbkdf2Sync(password, salt, iterations, 64, 'sha512').toString('hex');
  return { salt, hash, iterations };
}

function verifyPassword(password: string, salt: string, iterations: number, expectedHash: string) {
  const hash = crypto.pbkdf2Sync(password, salt, iterations, 64, 'sha512').toString('hex');
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

router.post('/auth/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Nombre, correo y contraseña son requeridos' });
    }

    const db = getDb();
    const usuarios = db.collection<UsuarioDoc>('usuarios');

    const normalizedEmail = String(email).trim().toLowerCase();

    const existing = await usuarios.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'El correo ya está registrado' });
    }

    const { salt, hash, iterations } = hashPassword(String(password));

    const doc: UsuarioDoc = {
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash: hash,
      passwordSalt: salt,
      passwordIterations: iterations,
      createdAt: new Date(),
    };

    const result = await usuarios.insertOne(doc);

    return res.status(201).json({
      _id: result.insertedId,
      name: doc.name,
      email: doc.email,
      createdAt: doc.createdAt,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/auth/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'Correo y contraseña son requeridos' });
    }
    const db = getDb();
    const usuarios = db.collection<UsuarioDoc>('usuarios');
    const normalizedEmail = String(email).trim().toLowerCase();

    const user = await usuarios.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const ok = verifyPassword(String(password), user.passwordSalt, user.passwordIterations, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    return res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
