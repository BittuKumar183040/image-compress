"use client";

import { useRef, useState } from "react";
import axios from "axios";
import { Upload, Download, Image as ImageIcon, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import Image from "next/image";
import RippleButton from "@/components/RippleButton";
import JSZip from "jszip";
import { saveAs } from "file-saver";

interface ImageData {
  file: File;
  preview: string;
  downloadUrl?: string;
  loading?: boolean;
}

export default function Home() {
  const [images, setImages] = useState<ImageData[]>([]);
  const [quality, setQuality] = useState(75);
  const [removeExif, setRemoveExif] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const newFiles = Array.from(e.target.files).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...newFiles]);

    e.target.value = "";
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleCompress = async (index: number) => {
    const img = images[index];
    if (!img) return;

    setImages((prev) =>
      prev.map((item, i) => (i === index ? { ...item, loading: true } : item))
    );

    try {
      const formData = new FormData();
      formData.append("file", img.file);

      const response = await axios.post(
        `http://127.0.0.1:8000/api/jpeg/compress?quality=${quality}&remove_exif=${removeExif}`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          responseType: "blob",
        }
      );

      const url = URL.createObjectURL(new Blob([response.data]));

      setImages((prev) =>
        prev.map((item, i) =>
          i === index ? { ...item, downloadUrl: url, loading: false } : item
        )
      );
    } catch (err) {
      console.error("Compression failed", err);
      setImages((prev) =>
        prev.map((item, i) =>
          i === index ? { ...item, loading: false } : item
        )
      );
    }
  };

  const handleCompressAll = async () => {
    for (let i = 0; i < images.length; i++) {
      if (!images[i].downloadUrl) {
        await handleCompress(i);
      }
    }
  };

  const handleDownloadAll = async () => {
    const zip = new JSZip();

    for (let i = 0; i < images.length; i++) {
      if (images[i].downloadUrl) {
        const response = await fetch(images[i].downloadUrl);
        const blob = await response.blob();
        zip.file(`compressed-${i + 1}.jpg`, blob);
      }
    }

    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, "compressed-images.zip");
  };

  const handleClearAll = async () => {
    for (let i = 0; i < images.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 50));
      setImages((prev) => {
        if (prev[0]) {
          URL.revokeObjectURL(prev[0].preview);
        }
        return prev.slice(1);
      });
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <main className="min-h-dvh w-full flex flex-col">
      <Navbar />
      <div className="w-full flex-1 flex items-center py-10 justify-center bg-white dark:bg-gray-900">
        <div className="container space-y-5 md:p-0 px-2">
          <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-6">
            JPEG Compressor (Multi-Image)
          </h1>

          <div className="relative mb-6">
            <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl cursor-pointer hover:bg-gray-300 dark:hover:bg-gray-700 transition">
              <ImageIcon className="w-10 h-10 text-gray-400 dark:text-gray-500 mb-2" />
              <span className="text-gray-500 dark:text-gray-400">
                Click or drag to upload JPEG(s)
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex gap-10 items-center">
            <div className="w-1/2">
              <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                Quality ({quality})
              </label>
              <input
                type="range"
                min="10"
                max="95"
                value={quality}
                onChange={(e) => setQuality(parseInt(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>
            <div className="flex-1">
              <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                Other Settings
              </label>
              <label className="flex items-center space-x-2 text-gray-700 dark:text-gray-300">
                <input
                  type="checkbox"
                  checked={removeExif}
                  onChange={(e) => setRemoveExif(e.target.checked)}
                  className="accent-blue-600"
                />
                <span>Remove EXIF Metadata</span>
              </label>
            </div>
          </div>

          {images.length == 0 && <div className="h-48"></div>}
          {images.length > 0 && (
            <>
              <div className="h-px w-full bg-gray-300 dark:bg-gray-700"></div>

              <div className="flex justify-end mb-4">
                <RippleButton label={"Clear All"} icon={X} onClick={handleClearAll} />
              </div>

              <div className="grid gap-2 grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
                {images.map((img, index) => (
                  <div
                    key={index}
                    className="relative border border-gray-200/40 dark:border-gray-700/40 
                   rounded-2xl overflow-hidden bg-white/30 dark:bg-gray-800/30 
                   backdrop-blur-md shadow-lg hover:shadow-xl transition-shadow 
                   w-full h-52"
                  >
                    <Image
                      src={img.preview}
                      alt={`Preview ${index}`}
                      width={500}
                      height={160}
                      className="w-full h-full object-cover"
                    />

                    <button
                      onClick={() => handleRemoveImage(index)}
                      className="absolute top-2 right-2 bg-white/40 dark:bg-gray-800/40 
                     backdrop-blur-md border border-white/20 dark:border-gray-700/30 
                     hover:bg-white/60 dark:hover:bg-gray-700/60 rounded-full 
                     p-1.5 shadow-md transition"
                    >
                      <X className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                    </button>

                    <div className="absolute bottom-0 left-0 w-full p-3 flex flex-col gap-2">
                      {img.downloadUrl ? (
                        <a
                          href={img.downloadUrl}
                          download={`compressed-${index + 1}.jpg`}
                          className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl cursor-pointer
                        bg-emerald-400/30 dark:bg-emerald-500/30 text-emerald-900 dark:text-emerald-100 font-semibold text-sm
                        border border-emerald-600/30 dark:border-emerald-400/30 backdrop-blur-md
                        hover:bg-emerald-400/50 dark:hover:bg-emerald-500/50 shadow-lg
                        transition-all duration-200"
                        >
                          <Download className="w-4 h-4" />
                          Download
                        </a>
                      ) : (
                        <button
                          onClick={() => handleCompress(index)}
                          disabled={img.loading}
                          className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl cursor-pointer
                        bg-sky-400/30 dark:bg-sky-500/30 text-white dark:text-sky-100 font-semibold text-sm
                        border border-sky-600/30 dark:border-sky-400/30 backdrop-blur-md
                        hover:bg-sky-400/50 dark:hover:bg-sky-500/50 shadow-lg
                        disabled:opacity-50 disabled:cursor-not-allowed
                        transition-all duration-200"
                        >
                          <Upload className="w-4 h-4" />
                          {img.loading ? "Compressing..." : "Compress"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-center gap-20">
                {images.length > 0 && images.every((img) => img.downloadUrl) && (
                  <RippleButton
                    label="Download All"
                    icon={Download}
                    color="green"
                    onClick={handleDownloadAll}
                  />
                )}

                {images.length > 0 && (
                  <RippleButton
                    label="Compress All"
                    icon={Upload}
                    color="blue"
                    onClick={handleCompressAll}
                  />
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
