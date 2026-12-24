import express, { json } from 'express';
import 'dotenv/config';
import cors from 'cors';
import mongoose from 'mongoose';
import chatRouters from './routes/chat.js';
const PORT = 3000;
const app = express();
app.use(express.json());
app.use(cors());
const connectDB = async () => {
      try {
            await mongoose.connect(process.env.MONGODB_URI);
            console.log("database connected successfully");
      } catch (err) {
            console.log("db not connect some error occurs ", err);
      }
}
app.use("/api", chatRouters);

app.get("/health", (req, res) => {
      try {
            return res.status(200).json({ status: "ok server is running and healthy and final updated" });
      } catch (err) {
            return res.status(500).json({ status: "error", message: err.message });
      }
});

app.listen(PORT, async () => {
      console.log(` server is listening on port ${PORT}`);
      await connectDB();
})