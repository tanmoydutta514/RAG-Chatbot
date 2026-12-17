
import { pineconeIndex } from "../config/pinecone.js";

export const storeVectors = async (
  chunks,
  embeddings,
  documentInfo
) => {
  try {
    if (!chunks.length || chunks.length !== embeddings.length) {
      throw new Error("Chunks and embeddings count mismatch");
    }

    const namespace = pineconeIndex.namespace("documents");

    const vectors = chunks.map((chunk, index) => ({
      id: `${documentInfo.documentId}-${chunk.metadata?.loc?.pageNumber || 1}-${index}`,
      values: embeddings[index],
      metadata: {
        documentId: documentInfo.documentId,
        fileName: documentInfo.fileName,
        chunkId: index,
        pageNumber: Number(chunk.metadata?.loc?.pageNumber || 1),
        content: chunk.pageContent || chunk.content,
      },
    }));

    await namespace.upsert({ records: vectors });

    return {
      totalVectorsStored: vectors.length,
    };
  } catch (error) {
    console.error("Pinecone storage error:", error);
    throw error;
  }
};
