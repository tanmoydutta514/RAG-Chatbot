
import dotenv from "dotenv";
import { Pinecone } from "@pinecone-database/pinecone";

dotenv.config();

const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

async function createVectorIndex() {
  try {
    console.log("Creating Ollama vector index...");

    const index = await pc.indexes.create({
      name: "rag-chatbot-vectors",

      schema: {
        fields: {
          _values: {
            type: "dense_vector",
            dimension: 768,
            metric: "cosine",
          },
        },
      },

      deployment: {
        deploymentType: "managed",
        cloud: "aws",
        region: "us-east-1",
      },

      waitUntilReady: true,
      timeout: 180000,
    });

    console.log("Index created successfully!");
    console.log("Index Name:", index.name);
    console.log("Index Host:", index.host);
  } catch (error) {
    console.error("Index creation failed:", error);
  }
}

createVectorIndex();
