import { useState } from "react";
import axios from "axios";

export default function UploadForm() {
  const [file, setFile] = useState(null);
  const [quality, setQuality] = useState(75);
  const [removeExif, setRemoveExif] = useState(false);
  const [compressedUrl, setCompressedUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please select a JPEG file.");

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      const response = await axios.post(
        `http://127.0.0.1:8000/api/jpeg/compress?quality=${quality}&remove_exif=${removeExif}`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          responseType: "blob",
        }
      );

      const blob = new Blob([response.data], { type: "image/jpeg" });
      const url = URL.createObjectURL(blob);
      setCompressedUrl(url);
    } catch (err) {
      console.error(err);
      alert("Compression failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-lg">
      <form onSubmit={handleUpload} className="flex flex-col space-y-4">
        <input
          type="file"
          accept="image/jpeg"
          onChange={(e) => setFile(e.target.files[0])}
          className="border rounded p-2"
        />

        <label className="flex flex-col">
          Compression Quality ({quality})
          <input
            type="range"
            min="10"
            max="95"
            value={quality}
            onChange={(e) => setQuality(e.target.value)}
          />
        </label>

        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={removeExif}
            onChange={() => setRemoveExif(!removeExif)}
          />
          <span>Remove EXIF metadata</span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Compressing..." : "Upload & Compress"}
        </button>
      </form>

      {compressedUrl && (
        <div className="mt-6">
          <h2 className="text-lg font-semibold mb-2">Compressed Image:</h2>
          <img
            src={compressedUrl}
            alt="Compressed preview"
            className="rounded border max-h-64 mx-auto"
          />
          <a
            href={compressedUrl}
            download="compressed.jpg"
            className="block text-center bg-green-600 text-white mt-4 py-2 rounded-lg hover:bg-green-700"
          >
            Download Compressed Image
          </a>
        </div>
      )}
    </div>
  );
}
