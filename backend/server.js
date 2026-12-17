import express from "express";
import cors from "cors";
import "dotenv/config";

import chatRoutes from "./routes/chatRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", chatRoutes);
app.use("/api/documents", documentRoutes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "RAG Chatbot API is running",
  });
});

// Handle Multer and other upload errors
app.use((error, req, res, next) => {
  console.error("API Error:", error.message);

  return res.status(error instanceof Error && error.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({
    success: false,
    message: error.message,
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});