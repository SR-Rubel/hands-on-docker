import { useState } from "react";

export default function TextUpload() {
  const [text, setText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [responseText, setResponseText] = useState("");

  const handleUpload = async () => {
    if (!text) return;
    setUploading(true);
    setResponseText("");

    const url = `http://app.localhost/upload?text=${encodeURIComponent(text)}`;
    
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Accept": "application/json",
      },
    });

    if (!response.body) {
      setResponseText("No response body received.");
      setUploading(false);
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      setResponseText((prev) => prev + decoder.decode(value));
    }

    setUploading(false);
  };

  return (
    <div className="p-4 border rounded-lg max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">Text Upload with Streaming</h2>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="mb-2 w-full p-2 border rounded"
        placeholder="Enter text here..."
      />
      <button
        onClick={handleUpload}
        disabled={!text || uploading}
        className="bg-blue-500 text-white px-4 py-2 rounded disabled:bg-gray-400"
      >
        {uploading ? "Uploading..." : "Submit Text"}
      </button>
      <pre className="mt-4 p-2 bg-gray-100 border rounded text-sm">
        {responseText || "Response will appear here..."}
      </pre>
    </div>
  );
}
