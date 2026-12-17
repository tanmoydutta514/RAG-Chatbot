import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1000,
  chunkOverlap: 200,
});

export const splitDocuments = async (documents) => {
  const chunks = await splitter.splitDocuments(documents);

  return chunks.map((chunk, index) => ({
    chunkId: index + 1,
    content: chunk.pageContent,
    metadata: chunk.metadata,
  }));
};