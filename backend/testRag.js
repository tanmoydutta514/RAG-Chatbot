
import { askQuestion } from "./services/ragService.js";

const testRag = async () => {
  try {
    const question = "What is this PDF document about?";

    console.log("Question:", question);
    console.log("\nGenerating answer...\n");

    const result = await askQuestion(question);

    console.log("AI Answer:");
    console.log(result.answer);

    console.log("\nSources:");

    result.sources.forEach((source, index) => {
      console.log(`\nSource ${index + 1}`);
      console.log("File:", source.fileName);
      console.log("Page:", source.pageNumber);
      console.log("Score:", source.score);
    });

  } catch (error) {
    console.error("RAG Test Failed:", error.message);
  }
};

testRag();
