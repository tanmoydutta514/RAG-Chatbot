
const OLLAMA_CHAT_URL = "http://localhost:11434/api/chat";
const CHAT_MODEL = "llama3.2:3b";

export const generateAnswer = async (question, context) => {
  try {
    const prompt = `
You are an AI assistant answering questions about an uploaded PDF.

Use the document context below to answer the user's question.

Instructions:
- Read the entire context carefully.
- Answer using information available in the context.
- You can summarize and combine information from multiple passages.
- If the document does not contain the answer, clearly say so.
- Do not invent facts.
- Keep your answer simple and informative.

DOCUMENT CONTEXT:
${context}

USER QUESTION:
${question}

ANSWER:
`;

    const response = await fetch(OLLAMA_CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: CHAT_MODEL,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        stream: false,
        options: {
          temperature: 0.1,
          num_predict: 300,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(await response.text());
    }

    const result = await response.json();

    return result.message?.content || "No answer generated.";

  } catch (error) {
    console.error("LLM Error:", error.message);
    throw error;
  }
};
