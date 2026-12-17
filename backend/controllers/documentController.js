
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { splitDocuments } from "../services/chunkService.js";
import { generateEmbeddings } from "../services/embeddingService.js";
import { storeVectors } from "../services/vectorService.js";


export const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF file",
      });
    }

    // STEP 1: Extract PDF text
    const loader = new PDFLoader(req.file.path);
    const documents = await loader.load();

    const extractedText = documents
      .map((doc) => doc.pageContent)
      .join("\n\n");

    if (!extractedText.trim()) {
      return res.status(422).json({
        success: false,
        message: "No readable text found in PDF",
      });
    }

    // STEP 2: Generate text chunks
    const chunks = await splitDocuments(documents);

    console.log("Total Chunks:", chunks.length);

    // STEP 3: Generate embeddings
    const texts = chunks.map((chunk) => chunk.content);

    const embeddings = await generateEmbeddings(texts);

    console.log("Total Embeddings:", embeddings.length);

    // STEP 4: Store vectors in Pinecone
    const storageResult = await storeVectors(
      chunks,
      embeddings,
      {
        documentId: req.file.filename,
        fileName: req.file.originalname,
      }
    );

    console.log("Pinecone Storage:", storageResult);

    // STEP 5: Return response
    return res.status(200).json({
      success: true,
      message: "PDF processed and stored in Pinecone successfully",

      document: {
        documentId: req.file.filename,
        fileName: req.file.originalname,
        totalPages: documents.length,
        totalCharacters: extractedText.length,
        totalChunks: chunks.length,
        totalEmbeddings: embeddings.length,
        vectorDimensions: embeddings[0]?.length || 0,
        totalVectorsStored: storageResult.totalVectors,
      },
    });

  } catch (error) {
    console.error("Document Processing Error:", error);

    return res.status(500).json({
      success: false,
      message: "PDF processing failed",
      error: error.message,
    });
  }
};

