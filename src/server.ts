import app from './app';
import { connectToMongo } from './db/mongo';
import dotenv from 'dotenv';
import { setupChatWS } from './ws/chat';
import http from 'http';

dotenv.config();

const PORT: number = process.env.PORT ? Number(process.env.PORT) : 5000;

(async () => {
  try {
    await connectToMongo();
    const server = http.createServer(app);
    setupChatWS(server);
    server.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
})();
