import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowRight } from "lucide-react";
import Header from "../components/Header";
import EvaluationUploader from "../components/EvaluationUploader";
import EvaluationDataPreview from "../components/EvaluationDataPreview";
import EvaluationResults from "../components/EvaluationResults";
import useEvaluator from "../hooks/useEvaluator";

export default function EvaluationPage() {
  const {
    models,
    selectedModel,
    setSelectedModel,
    isModelLoading,
    csvData,
    csvError,
    selectedRows,
    isEvaluating,
    results,
    MAX_SELECTION,
    handleFileUpload,
    toggleRow,
    toggleAll,
    handleEvaluate,
    resetUpload,
  } = useEvaluator();

  const [fileName, setFileName] = useState("");

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-gray-800 font-sans selection:bg-ampera selection:text-white relative pb-32">
      <Header
        models={models}
        selectedModel={selectedModel}
        setSelectedModel={setSelectedModel}
      />

      <main className="max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 mt-4">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-gray-700">Evaluasi Model</h2>
          <p className="text-sm text-gray-400 mt-1">
            Upload file CSV data uji untuk mengevaluasi performa model terjemahan.
          </p>
        </div>

        {/* Upload Area */}
        {!csvData && (
          <EvaluationUploader
            isModelLoading={isModelLoading}
            handleFileUpload={handleFileUpload}
            setFileName={setFileName}
          />
        )}

        {/* Error */}
        {csvError && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle size={20} className="text-red-500 mt-0.5 shrink-0" />
            <p className="text-red-600 text-sm">{csvError}</p>
          </div>
        )}

        {/* Data Preview Table */}
        {csvData && !results && (
          <EvaluationDataPreview
            csvData={csvData}
            fileName={fileName}
            selectedRows={selectedRows}
            MAX_SELECTION={MAX_SELECTION}
            isModelLoading={isModelLoading}
            isEvaluating={isEvaluating}
            toggleRow={toggleRow}
            toggleAll={toggleAll}
            handleEvaluate={handleEvaluate}
            resetUpload={resetUpload}
          />
        )}

        {/* Results */}
        {results && (
          <EvaluationResults
            results={results}
            resetUpload={resetUpload}
          />
        )}

      </main>

      {/* Responsive Footer */}
      <div className="absolute bottom-6 md:bottom-8 w-full flex flex-col md:flex-row items-center md:items-end justify-center text-gray-400 text-sm gap-4 md:gap-0 px-4">
        <div className="text-center">
          <p>Sistem Penerjemah Mesin Neural Bahasa Palembang - Indonesia</p>
          <p className="mt-1">2026 &copy; Ello Rabyndra</p>
        </div>
        <Link
          to="/"
          className="md:absolute md:right-8 hover:text-ampera transition-colors flex items-center gap-1.5"
        >
          <span>Halaman Penerjemahan</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
