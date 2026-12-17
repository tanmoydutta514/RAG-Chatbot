
const OLLAMA_URL = "http://localhost:11434/api/embed";
const EMBEDDING_MODEL = "nomic-embed-text";

export const generateEmbeddings = async (texts) => {
  try {
    const response = await fetch(OLLAMA_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: EMBEDDING_MODEL,
        input: texts,
      }),
    });

    if (!response.ok) {
      throw new Error(await response.text());
    }

    const result = await response.json();

    if (
      !result.embeddings ||
      result.embeddings.length !== texts.length
    ) {
      throw new Error("Invalid embedding response");
    }

    return result.embeddings;

  } catch (error) {
    console.error("Embedding Error:", error.message);
    throw error;
  }
};
