
import React, { useRef, useState } from "react";
import "./FileUpload.css";

interface UploadedDocument {
  documentId: string;
  fileName: string;
  totalPages: number;
  totalCharacters: number;
  totalChunks?: number;
  totalEmbeddings?: number;
  vectorDimensions?: number;
  totalVectorsStored?: number;
  pages?: {
    pageNumber: number;
    preview: string;
  }[];
}

interface UploadResponse {
  success: boolean;
  message: string;
  document?: UploadedDocument;
}

interface FileUploadProps {
  onUploadSuccess: (documentId: string) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({
  onUploadSuccess
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [document, setDocument] =
    useState<UploadedDocument | null>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const selectFile = (selectedFile?: File) => {
    if (!selectedFile) return;

    setError("");
    setDocument(null);

    if (
      selectedFile.type !== "application/pdf" &&
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setFile(null);
      setError("Please select a valid PDF file.");
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file || loading) return;

    setLoading(true);
    setError("");
    setDocument(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        "http://localhost:5000/api/documents/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const result: UploadResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Upload failed");
      }

      if (!result.document) {
        throw new Error("Upload succeeded, but document details were not returned.");
      }

      // Pass uploaded PDF ID to App.tsx
      onUploadSuccess(result.document.documentId);

      setDocument(result.document);
      setFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while uploading."
      );
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <section className="upload-page">
      <div className="upload-container">
        <div className="upload-heading">
          <span className="upload-eyebrow">AI DOCUMENT ASSISTANT</span>
          <h1>Upload your PDF</h1>
          <p>
            Upload a document and let AI help you understand its
            contents. You can ask questions after processing.
          </p>
        </div>

        <div
          className={`upload-dropzone ${dragging ? "dragging" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            selectFile(e.dataTransfer.files?.[0]);
          }}
        >
          <div className="upload-icon">↑</div>

          <h3>Choose a PDF to upload</h3>

          <p>Drag and drop your PDF here, or browse files</p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            hidden
            onChange={(e) => selectFile(e.target.files?.[0])}
          />

          <button
            type="button"
            className="browse-button"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
          >
            Browse files
          </button>

          <span className="upload-hint">
            PDF documents only
          </span>
        </div>

        {file && (
          <div className="selected-file">
            <div className="pdf-file-icon">PDF</div>

            <div className="selected-file-info">
              <strong>{file.name}</strong>
              <span>{formatFileSize(file.size)}</span>
            </div>

            <button
              type="button"
              className="remove-file"
              onClick={() => {
                setFile(null);
                if (fileInputRef.current) {
                  fileInputRef.current.value = "";
                }
              }}
              disabled={loading}
              aria-label="Remove selected file"
            >
              ×
            </button>
          </div>
        )}

        {file && (
          <button
            type="button"
            className="upload-button"
            onClick={handleUpload}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner" />
                Processing your PDF...
              </>
            ) : (
              "Upload and process PDF"
            )}
          </button>
        )}

        {loading && (
          <p className="processing-message">
            Extracting text, generating embeddings and storing
            document vectors. This may take a little time.
          </p>
        )}

        {error && (
          <div className="upload-error">
            <strong>Upload failed</strong>
            <p>{error}</p>
          </div>
        )}

        {document && (
          <div className="upload-success">
            <div className="success-heading">
              <span className="success-check">✓</span>
              <div>
                <h3>Document processed successfully!</h3>
                <p>Your PDF is ready for AI-powered questions.</p>
              </div>
            </div>

            <div className="document-info">
              <div className="pdf-file-icon">PDF</div>
              <div className="selected-file-info">
                <strong>{document.fileName}</strong>
                <span>Document uploaded and indexed</span>
              </div>
            </div>

            <div className="document-stats">
              <div className="stat-card">
                <strong>{document.totalPages}</strong>
                <span>Pages</span>
              </div>

              <div className="stat-card">
                <strong>
                  {document.totalCharacters.toLocaleString()}
                </strong>
                <span>Characters</span>
              </div>

              <div className="stat-card">
                <strong>{document.totalChunks ?? "—"}</strong>
                <span>Chunks</span>
              </div>

              <div className="stat-card">
                <strong>{document.totalEmbeddings ?? "—"}</strong>
                <span>Embeddings</span>
              </div>
            </div>

            {document.vectorDimensions && (
              <p className="dimension-info">
                Vector dimensions: {document.vectorDimensions}
              </p>
            )}

            {document.pages && document.pages.length > 0 && (
              <div className="extracted-content">
                <h4>Extracted text preview</h4>

                {document.pages.map((page) => (
                  <div key={page.pageNumber} className="page-preview">
                    <strong>Page {page.pageNumber}</strong>
                    <p>{page.preview}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="ready-message">
              <span>✓</span>
              Your document has been stored and is ready for chat.
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default FileUpload;
