"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mongo_1 = require("../db/mongo");
const router = (0, express_1.Router)();
router.get('/test', (_req, res) => {
    res.json({ resp: 'Server running...' });
});
router.get('/db/ping', async (_req, res, next) => {
    try {
        const db = (0, mongo_1.getDb)();
        await db.command({ ping: 1 });
        res.json({ ok: true });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
