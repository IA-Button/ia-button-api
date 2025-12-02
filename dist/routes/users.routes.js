"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mongo_1 = require("../db/mongo");
const mongodb_1 = require("mongodb");
const router = (0, express_1.Router)();
// Obtiene un usuario por id (datos públicos del perfil)
router.get('/users/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!id || !mongodb_1.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'ID de usuario inválido' });
        }
        const db = (0, mongo_1.getDb)();
        const usuarios = db.collection('usuarios');
        const doc = await usuarios.findOne({ _id: new mongodb_1.ObjectId(id) });
        if (!doc)
            return res.status(404).json({ message: 'Usuario no encontrado' });
        return res.json({
            _id: doc._id,
            name: doc.name,
            email: doc.email,
            plan: doc.plan,
            model: doc.model,
            mac: doc.mac,
            createdAt: doc.createdAt,
        });
    }
    catch (err) {
        next(err);
    }
});
// Actualiza nombre, plan, modelo y mac de un usuario
router.put('/users/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, plan, model, mac } = req.body || {};
        if (!id || !mongodb_1.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'ID de usuario inválido' });
        }
        const updates = {};
        if (typeof name === 'string')
            updates.name = name.trim();
        if (typeof plan === 'string')
            updates.plan = plan.trim();
        if (typeof model === 'string')
            updates.model = model.trim();
        if (typeof mac === 'string')
            updates.mac = mac.trim();
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ message: 'No hay campos para actualizar' });
        }
        const db = (0, mongo_1.getDb)();
        const usuarios = db.collection('usuarios');
        const result = await usuarios.findOneAndUpdate({ _id: new mongodb_1.ObjectId(id) }, { $set: updates }, { returnDocument: 'after' });
        if (!result || !result.value) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        }
        const u = result.value;
        return res.json({
            _id: u._id,
            name: u.name,
            email: u.email,
            plan: u.plan,
            model: u.model,
            mac: u.mac,
            createdAt: u.createdAt,
        });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
