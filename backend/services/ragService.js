
import { searchSimilarChunks } from "./searchService.js";
import { generateAnswer } from "./llmService.js";

export const askQuestion = async (question, documentId) => {
  try {
    if (!documentId) {
      throw new Error("Document ID is required");
    }

    // Step 1: Search relevant chunks only from the selected PDF
    const searchResults = await searchSimilarChunks(
      question,
      3,
      documentId
    );

    if (!searchResults.length) {
      return {
        question,
        answer: "I couldn't find relevant information in the uploaded document.",
        sources: [],
      };
    }

    // Step 2: Prepare context for the LLM
    const context = searchResults
      .map((result, index) => `
Source ${index + 1}:
File: ${result.fileName}
Page: ${result.pageNumber}
Content:
${result.content}
`)
      .join("\n");

    // Step 3: Generate answer using Ollama
    const answer = await generateAnswer(question, context);

    // Step 4: Return answer and source information
    return {
      question,
      answer,
      sources: searchResults.map((result) => ({
        fileName: result.fileName,
        pageNumber: result.pageNumber,
        score: result.score,
      })),
    };

  } catch (error) {
    console.error("RAG Service Error:", error.message);
    throw error;
  }
};
