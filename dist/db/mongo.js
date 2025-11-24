"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectToMongo = connectToMongo;
exports.getDb = getDb;
exports.closeMongo = closeMongo;
const mongodb_1 = require("mongodb");
const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const dbName = process.env.MONGODB_DB_NAME || 'ia_button';
let client;
let db;
async function connectToMongo() {
    if (db)
        return db;
    client = new mongodb_1.MongoClient(uri, {
        serverApi: {
            version: mongodb_1.ServerApiVersion.v1,
            strict: true,
            deprecationErrors: true,
        },
    });
    await client.connect();
    db = client.db(dbName);
    await db.command({ ping: 1 });
    console.log(`MongoDB connected: ${uri}/${dbName}`);
    return db;
}
function getDb() {
    if (!db)
        throw new Error('MongoDB not connected. Call connectToMongo() first.');
    return db;
}
async function closeMongo() {
    if (client) {
        await client.close();
    }
    client = null;
    db = null;
}
