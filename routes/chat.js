import express from 'express';
const router = express.Router();
import Thread from '../model/thread.js';
import getOpenAiResponse, { AIProviderError } from '../utils/openai.js';

const logRouteError = (operation, error) => {
      console.error(`${operation} failed`, {
            name: error.name,
            code: error.code || null,
      });
};

router.post("/test", async (req, res) => {
      const thread = new Thread({
            threadId: "abcd",
            title: "new chat "
      });
      try {
            let response = await thread.save();
            return res.send(response);

      } catch (err) {
            res.status(500).json({ error: "some error occured" });
      }

})

// to get all the threads
router.get("/thread", async (req, res) => {
      try {
            const threads = await Thread.find({}).sort({ updatedAt: -1 });
            // desending order of threads on the basis of updatedAt
            return res.json(threads);
      } catch (err) {
            logRouteError('fetch threads', err);
            return res.status(500).json({ error: "failed to fetch threads" });
      }
})

// to get a specific thread messages
router.get("/thread/:threadId", async (req, res) => {
      const { threadId } = req.params;
      try {
            let thread = await Thread.findOne({ threadId });
            if (!thread) {
                  return res.status(404).json({ error: "thread not found" });
            }
            return res.json(thread.messages);
      } catch (err) {
            logRouteError('fetch thread', err);
            return res.status(500).json({ error: "failed to fetch thread" });
      }
})

// delete a specific thread
router.delete("/thread/:threadId", async (req, res) => {
      const { threadId } = req.params;
      try {
            let deletedThread = await Thread.findOneAndDelete({ threadId });
            if (!deletedThread) {
                  return res.status(404).json({ error: "thread does not exist" });
            }
            return res.status(200).json({ success: "thread deleted successfully" });
      } catch (err) {
            logRouteError('delete thread', err);
            return res.status(500).json({ error: "failed to delete thread" });
      }

})

// creating a chat
router.post("/chat", async (req, res) => {
      const { threadId, message } = req.body || {};
      if (typeof threadId !== 'string' || !threadId || typeof message !== 'string' || !message.trim()) {
            return res.status(400).json({ error: "required field is missing" });
      }
      try {
            let thread = await Thread.findOne({ threadId });
            if (!thread) {
                  thread = new Thread({
                        threadId,
                        title: message,
                        messages: [{ role: "user", content: message }]
                  });
            } else {
                  thread.messages.push({ role: "user", content: message });
            }
            let assistantReply = await getOpenAiResponse(message.trim());
            if (!assistantReply) {
                  return res.status(502).json({ error: "AI response is temporarily unavailable" });
            }
            thread.messages.push({ role: "assistant", content: assistantReply });
            thread.updatedAt = new Date();
            await thread.save();
            return res.status(200).json(
                  {
                        reply: assistantReply,
                        thread: {
                              threadId: thread.threadId,
                              title: thread.title,
                              updatedAt: thread.updatedAt
                        }
                  }

            );
      } catch (err) {
            logRouteError('create chat reply', err);
            if (err instanceof AIProviderError) {
                  return res.status(502).json({ error: err.message });
            }
            return res.status(500).json({ error: "something went wrong" });
      }
})
export default router;