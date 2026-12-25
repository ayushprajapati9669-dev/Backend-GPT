import express from 'express';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import mongoose from 'mongoose';
import chatRouters from './routes/chat.js';

dotenv.config({ path: fileURLToPath(new URL('.env', import.meta.url)) });

const PORT = Number(process.env.PORT) || 3000;
const app = express();
app.use(express.json());
app.use(cors());

const connectDB = async () => {
      if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI is required');
      }
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('database connected successfully');
};

app.use('/api', (req, res, next) => {
      if (mongoose.connection.readyState !== 1) {
            return res.status(503).json({ error: 'database unavailable' });
      }
      next();
}, chatRouters);

app.get('/health', (req, res) => {
      return res.status(200).json({ status: 'final test' });
});

const startServer = async () => {
      try {
            await connectDB();
            app.listen(PORT, () => {
                  console.log(`server is listening on port ${PORT}`);
            });
      } catch (error) {
            console.error('server startup failed', {
                  name: error.name,
                  code: error.code || null,
            });
            process.exitCode = 1;
      }
};

await startServer();