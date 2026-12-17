import React, { useState } from "react";
import FileUpload from "./components/FileUpload";
import Chat from "./components/Chat";

const App: React.FC = () => {
  const [documentId, setDocumentId] = useState<string | null>(null);

  return (
    <>
      <FileUpload onUploadSuccess={setDocumentId} />

      <Chat documentId={documentId} />
    </>
  );
};

export default App;