
import { searchSimilarChunks } from "./services/searchService.js";

const testSearch = async () => {
  try {
    const question = "What is this PDF document about?";

    console.log("Searching for:", question);

    const results = await searchSimilarChunks(question, 3);

    console.log("\nSearch Results:");

    results.forEach((result, index) => {
      console.log(`\nResult ${index + 1}`);
      console.log("Score:", result.score);
      console.log("File:", result.fileName);
      console.log("Page:", result.pageNumber);
      console.log("Content:", result.content);
    });

  } catch (error) {
    console.error("Test failed:", error.message);
  }
};

testSearch();
