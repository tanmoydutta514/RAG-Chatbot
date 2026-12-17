
import React, { useEffect, useRef, useState } from "react";
import "./Chat.css";

interface ChatSource {
  fileName: string;
  pageNumber: number | null;
  score: number;
}

interface ChatResponse {
  success: boolean;
  data?: {
    question: string;
    answer: string;
    sources: ChatSource[];
  };
  message?: string;
}

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  sources?: ChatSource[];
}

interface ChatProps {
  documentId: string | null;
}

const suggestedQuestions = [
  "What is this PDF about?",
  "Summarize the document.",
  "How many pages does this PDF contain?",
  "What are the main points?",
];

const AIIcon = () => (
  <svg
    width="28"
    height="28"
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect
      x="3"
      y="4"
      width="26"
      height="21"
      rx="7"
      stroke="currentColor"
      strokeWidth="2"
    />
    <path
      d="M10 25L8 29L15 25"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M11 14H21M16 10V18"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <circle cx="11" cy="14" r="2" fill="currentColor" />
    <circle cx="21" cy="14" r="2" fill="currentColor" />
    <circle cx="16" cy="10" r="2" fill="currentColor" />
    <circle cx="16" cy="18" r="2" fill="currentColor" />
  </svg>
);

const Chat: React.FC<ChatProps> = ({ documentId }) => {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const handleSend = async (text?: string) => {
    const userQuestion = (text ?? question).trim();

    if (!userQuestion || loading) return;

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content: userQuestion,
    };

    setMessages((prev) => [...prev, userMessage]);
    setQuestion("");
    setError("");
    setLoading(true);

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    if (!documentId) {
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/chat",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question: userQuestion,
            documentId: documentId,
          }),
        }
      );


      const result: ChatResponse = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Unable to generate an answer."
        );
      }

      const assistantMessage: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: result.data.answer,
        sources: result.data.sources || [],
      };

      setMessages((prev) => [...prev, assistantMessage]);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    setError("");
    setQuestion("");
  };

  return (
    <section className="chat-page">
      <div className="chat-container">

        {/* Header */}
        <header className="chat-header">
          <div className="chat-brand">
            <div className="chat-brand-icon">
              <span><AIIcon /></span>
            </div>

            <div>
              <h2>AI PDF Assistant</h2>
              <p>
                <span className="online-dot" />
                Powered by local AI
              </p>
            </div>
          </div>

          <button
            type="button"
            className="clear-chat-button"
            onClick={handleClearChat}
            disabled={messages.length === 0 || loading}
          >
            <span>↻</span> New chat
          </button>
        </header>

        {/* Chat body */}
        <div className="chat-body">

          {messages.length === 0 ? (
            <div className="chat-welcome">
              <div className="welcome-icon">✦</div>

              <h1>What would you like to know?</h1>

              <p>
                Ask questions about your uploaded PDF.
                I'll find relevant information and provide
                answers with document references.
              </p>

              <div className="suggestion-grid">
                {suggestedQuestions.map((item) => (
                  <button
                    type="button"
                    key={item}
                    className="suggestion-card"
                    onClick={() => handleSend(item)}
                    disabled={loading}
                  >
                    <span><AIIcon /></span>
                    {item}
                    <span className="suggestion-arrow">↗</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="messages-list">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`message-row ${message.role}`}
                >
                  {message.role === "assistant" && (
                    <div className="message-avatar ai-avatar">
                      <AIIcon />
                    </div>
                  )}

                  <div className="message-content">
                    <div className="message-author">
                      {message.role === "user"
                        ? "You"
                        : "AI Assistant"}
                    </div>

                    <div className="message-bubble">
                      {message.content}
                    </div>

                    {message.role === "assistant" &&
                      message.sources &&
                      message.sources.length > 0 && (
                        <details className="source-details">
                          <summary>
                            <span>▤</span>
                            Sources ({message.sources.length})
                          </summary>

                          <div className="source-list">
                            {message.sources.map((source, index) => (
                              <div
                                className="source-card"
                                key={`${source.fileName}-${source.pageNumber}-${index}`}
                              >
                                <div className="source-file-icon">
                                  PDF
                                </div>

                                <div className="source-info">
                                  <strong>{source.fileName}</strong>
                                  <span>
                                    Page {source.pageNumber ?? "Unknown"}
                                  </span>
                                </div>

                                <span className="source-score">
                                  {(source.score * 100).toFixed(0)}%
                                </span>
                              </div>
                            ))}
                          </div>
                          <p className="source-note">
                            Similarity scores indicate retrieval relevance,
                            not answer confidence.
                          </p>
                        </details>
                      )}
                  </div>

                  {message.role === "user" && (
                    <div className="message-avatar user-avatar">
                      You
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="message-row assistant">
                  <div className="message-avatar ai-avatar">
                    <AIIcon />
                  </div>

                  <div className="message-content">
                    <div className="message-author">
                      AI Assistant
                    </div>

                    <div className="typing-bubble">
                      <span />
                      <span />
                      <span />
                      <small>Thinking...</small>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="chat-error">
            <span>!</span>
            {error}
            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {/* Input area */}
        <div className="chat-footer">
          <div className="chat-input-wrapper">
            <textarea
              ref={textareaRef}
              value={question}
              placeholder="Ask anything about your PDF..."
              rows={1}
              disabled={loading}
              onChange={(e) => {
                setQuestion(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height =
                  `${Math.min(e.target.scrollHeight, 120)}px`;
              }}
              onKeyDown={handleKeyDown}
            />

            <button
              type="button"
              className="send-button"
              onClick={() => handleSend()}
              disabled={!question.trim() || loading}
              aria-label="Send message"
            >
              ↑
            </button>
          </div>

          <div className="chat-footer-note">
            <span><AIIcon /></span>
            AI can make mistakes. Verify important information
            with your original document.
            <span className="keyboard-hint">
              Enter to send · Shift + Enter for new line
            </span>
          </div>
        </div>

      </div>
    </section>
  );
};

export default Chat;
