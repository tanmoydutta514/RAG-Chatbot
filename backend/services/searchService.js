
import { Pinecone } from "@pinecone-database/pinecone";
import { generateEmbeddings } from "./embeddingService.js";
import "dotenv/config";

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

const index = pinecone.index(process.env.PINECONE_INDEX);

// export const searchSimilarChunks = async (question, topK = 3) => {
//   try {
//     if (!question || !question.trim()) {
//       throw new Error("Question is required");
//     }

//     // Step 1: Generate embedding for the user's question
//     const embeddings = await generateEmbeddings([question]);

//     const queryVector = embeddings[0];

//     if (queryVector.length !== 768) {
//       throw new Error(
//         `Invalid embedding dimension: ${queryVector.length}`
//       );
//     }

//     // Step 2: Connect to the same Pinecone namespace
//     const namespace = pineconeIndex.namespace("documents");

//     // Step 3: Search for similar vectors
//     const searchResult = await namespace.query({
//       vector: queryVector,
//       topK,
//       includeMetadata: true,
//     });

//     // Step 4: Return matching PDF chunks
//     const matches = (searchResult.matches || []).map((match) => ({
//       id: match.id,
//       score: match.score,
//       content: match.metadata?.content || "",
//       fileName: match.metadata?.fileName || "",
//       documentId: match.metadata?.documentId || "",
//       pageNumber: match.metadata?.pageNumber || null,
//     }));

//     return matches;

//   } catch (error) {
//     console.error("Semantic Search Error:", error.message);
//     throw error;
//   }
// };


export const searchSimilarChunks = async (
  question,
  topK = 3,
  documentId
) => {
  if (!documentId) {
    throw new Error("Document ID is required for searching");
  }

  const embeddings = await generateEmbeddings([question]);

  const queryResponse = await index
    .namespace("documents")
    .query({
      vector: embeddings[0],
      topK,
      includeMetadata: true,

      // Only search inside the selected PDF
      filter: {
        documentId: {
          $eq: documentId,
        },
      },
    });

  return queryResponse.matches.map((match) => ({
    id: match.id,
    score: match.score,
    content: match.metadata.content,
    fileName: match.metadata.fileName,
    documentId: match.metadata.documentId,
    pageNumber: match.metadata.pageNumber,
  }));
};