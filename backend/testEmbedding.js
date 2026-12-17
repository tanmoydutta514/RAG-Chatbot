
import {
  generateEmbeddings
} from "./services/embeddingService.js";

const test = async () => {
  const texts = [
    "React is a JavaScript library.",
    "React uses reusable components.",
    "Node.js is a JavaScript runtime."
  ];

  const embeddings = await generateEmbeddings(texts);

  console.log("Total embeddings:", embeddings.length);

  console.log(
    "Vector dimensions:",
    embeddings[0].length
  );

  console.log(
    "First vector preview:",
    embeddings[0].slice(0, 5)
  );
};

test().catch(console.error);
