export class AIProviderError extends Error {
      constructor() {
            super('AI response is temporarily unavailable');
            this.name = 'AIProviderError';
      }
}

const getOpenAiResponse = async (message) => {
      if (typeof message !== 'string' || !message.trim()) {
            throw new Error('message is required to call AI');
      }
      if (!process.env.GEMINI_API_KEY) {
            throw new AIProviderError();
      }
      const options = {
            method: "POST",
            headers: {
                  "x-goog-api-key": process.env.GEMINI_API_KEY,
                  "Content-Type": "application/json"
            },
            body: JSON.stringify({
                  model: "gemini-3.5-flash-lite",
                  input: message,
            })
      };

      let response;
      try {
            response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", options);
      } catch {
            throw new AIProviderError();
      }
      if (!response.ok) {
            throw new AIProviderError();
      }
      let data;
      try {
            data = await response.json();
      } catch {
            throw new AIProviderError();
      }
      const reply = data.steps?.[1]?.content?.[0]?.text;
      if (typeof reply !== 'string' || !reply.trim()) {
            throw new AIProviderError();
      }
      return reply;
}
export default getOpenAiResponse;