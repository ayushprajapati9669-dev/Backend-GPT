import 'dotenv/config';
const getOpenAiResponse = async (message) => {
      if (!message) {
            console.log("message is required to call open ai");
            return;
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

      try {
            let response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", options);
            let data = await response.json();
            console.log(data);

            if (!response.ok) {
                  throw new Error(data.error?.message || "Gemini API error");
            }
            return data.steps[1].content[0].text;

      } catch (err) {
            console.log("error in getOpenAiResponse() in utils=",err);
      }

}
export default getOpenAiResponse;