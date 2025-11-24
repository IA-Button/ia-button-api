import { MongoClient, ServerApiVersion, Db } from 'mongodb';

const uri: string = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const dbName: string = process.env.MONGODB_DB_NAME || 'ia_button';

let client: MongoClient | null;
let db: Db | null;

export async function connectToMongo(): Promise<Db> {
  if (db) return db;
  client = new MongoClient(uri, {
    serverApi: {
      version: ServerApiVersion.v1,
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

export function getDb(): Db {
  if (!db) throw new Error('MongoDB not connected. Call connectToMongo() first.');
  return db;
}

export async function closeMongo(): Promise<void> {
  if (client) {
    await client.close();
  }
  client = null;
  db = null;
}
