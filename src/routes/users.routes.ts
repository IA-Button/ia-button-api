import { Router, Request, Response, NextFunction } from 'express';
import { getDb } from '../db/mongo';
import { ObjectId } from 'mongodb';

const router = Router();

// Obtiene un usuario por id (datos públicos del perfil)
router.get('/users/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params as { id: string };
    if (!id || !ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID de usuario inválido' });
    }
    const db = getDb();
    const usuarios = db.collection('usuarios');
    const doc = await usuarios.findOne({ _id: new ObjectId(id) });
    if (!doc) return res.status(404).json({ message: 'Usuario no encontrado' });
    return res.json({
      _id: doc._id,
      name: doc.name,
      email: doc.email,
      plan: (doc as any).plan,
      model: (doc as any).model,
      mac: (doc as any).mac,
      createdAt: doc.createdAt,
    });
  } catch (err) {
    next(err);
  }
});

// Actualiza nombre, plan, modelo y mac de un usuario
router.put('/users/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params as { id: string };
    const { name, plan, model, mac } = req.body || {};

    if (!id || !ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID de usuario inválido' });
    }

    const updates: any = {};
    if (typeof name === 'string') updates.name = name.trim();
    if (typeof plan === 'string') updates.plan = plan.trim();
    if (typeof model === 'string') updates.model = model.trim();
    if (typeof mac === 'string') updates.mac = mac.trim();

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No hay campos para actualizar' });
    }

    const db = getDb();
    const usuarios = db.collection('usuarios');

    const result = await usuarios.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updates },
      { returnDocument: 'after' }
    );

    if (!result || !result.value) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    const u: any = result.value;
    return res.json({
      _id: u._id,
      name: u.name,
      email: u.email,
      plan: u.plan,
      model: u.model,
      mac: u.mac,
      createdAt: u.createdAt,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
