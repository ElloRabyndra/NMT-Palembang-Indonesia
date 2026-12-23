import { useRef, useState } from "react";
import Papa from "papaparse";
import { Upload, Loader2 } from "lucide-react";

export default function EvaluationUploader({ isModelLoading, handleFileUpload, setFileName }) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".csv")) {
      handleFileUpload(null);
      return;
    }
    setFileName(file.name);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => handleFileUpload(result.data),
      error: () => handleFileUpload(null),
    });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    processFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  return (
    <div
      onDrop={!isModelLoading ? handleDrop : undefined}
      onDragOver={!isModelLoading ? handleDragOver : undefined}
      onDragLeave={!isModelLoading ? handleDragLeave : undefined}
      onClick={() => !isModelLoading && fileInputRef.current?.click()}
      className={`bg-white border-2 border-dashed rounded-2xl p-12 text-center transition-all ${
        isModelLoading
          ? "border-gray-200 bg-gray-50 opacity-75 cursor-wait"
          : isDragging
          ? "border-ampera bg-blue-50 cursor-pointer"
          : "border-gray-300 hover:border-gray-400 cursor-pointer"
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        className="hidden"
        disabled={isModelLoading}
        onChange={(e) => processFile(e.target.files[0])}
      />
      {isModelLoading ? (
        <>
          <Loader2 size={40} className="mx-auto text-ampera mb-4 animate-spin" />
          <p className="text-gray-600 font-medium">Memuat Model...</p>
          <p className="text-gray-400 text-sm mt-2">Mohon tunggu sebentar</p>
        </>
      ) : (
        <>
          <Upload size={40} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600 font-medium">
            Seret file CSV ke sini atau klik untuk memilih
          </p>
          <p className="text-gray-400 text-sm mt-2">
            File harus memiliki kolom <span className="font-mono text-gray-500">palembang</span> dan{" "}
            <span className="font-mono text-gray-500">indonesia</span>
          </p>
        </>
      )}
    </div>
  );
}
