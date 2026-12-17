
import { askQuestion } from "../services/ragService.js";
// import openai from "../config/openai.js";

// export const chatWithAI = async (req, res) => {
//   try {
//     const { question } = req.body;

//     if (!question || !question.trim()) {
//       return res.status(400).json({
//         success: false,
//         message: "Question is required",
//       });
//     }

//     console.log("Question received:", question);

//     const response = await openai.responses.create({
//       model: "gpt-4.1-mini",
//       instructions: "You are a helpful AI assistant.",
//       input: question,
//     });

//     console.log("OpenAI response received");

//     return res.status(200).json({
//       success: true,
//       answer: response.output_text,
//     });

//   } catch (error) {
//     console.error("OpenAI Error:", error);

//     return res.status(error.status || 500).json({
//       success: false,
//       message: error.message,
//       errorCode: error.code || null,
//       status: error.status || 500,
//     });
//   }
// };




// export const chatWithAI = async (req, res) => {
//   try {
//     const { question } = req.body;

//     if (!question || !question.trim()) {
//       return res.status(400).json({
//         success: false,
//         message: "Question is required",
//       });
//     }

//     // Send request to local Ollama model
//     const response = await fetch(
//       "http://localhost:11434/api/chat",
//       {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           model: "llama3.2:3b",
//           messages: [
//             {
//               role: "system",
//               content: "You are a helpful AI assistant.",
//             },
//             {
//               role: "user",
//               content: question,
//             },
//           ],
//           stream: false,
//         }),
//       }
//     );

//     if (!response.ok) {
//       throw new Error(
//         `Ollama API error: ${response.status}`
//       );
//     }

//     const result = await response.json();

//     return res.status(200).json({
//       success: true,
//       answer: result.message.content,
//     });

//   } catch (error) {
//     console.error("Ollama Error:", error.message);

//     return res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };


export const chatWithAI = async (req, res) => {
  try {
    const { question, documentId } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Question is required",
      });
    }

    if (!documentId) {
      return res.status(400).json({
        success: false,
        message: "Please upload and select a PDF first",
      });
    }

    const result = await askQuestion(question, documentId);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Chat Controller Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to generate answer",
    });
  }
};


