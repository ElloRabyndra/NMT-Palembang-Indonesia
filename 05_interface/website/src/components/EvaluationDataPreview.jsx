import { FileText, X, Loader2 } from "lucide-react";

export default function EvaluationDataPreview({
  csvData,
  fileName,
  selectedRows,
  MAX_SELECTION,
  isModelLoading,
  isEvaluating,
  toggleRow,
  toggleAll,
  handleEvaluate,
  resetUpload,
}) {
  return (
    <div className="mt-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <FileText size={18} className="text-gray-400" />
          <span className="text-sm text-gray-500">{fileName}</span>
          <button
            onClick={resetUpload}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            title="Hapus file"
          >
            <X size={16} />
          </button>
        </div>
        <p className="text-sm text-gray-400">
          Terpilih:{" "}
          <span className="font-semibold text-gray-600">{selectedRows.size}</span>
          /{csvData.length} (maks. {MAX_SELECTION})
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="max-h-[400px] overflow-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 sticky top-0 z-10">
              <tr className="text-left text-gray-500 uppercase text-xs tracking-wider">
                <th className="px-4 py-3 w-12 whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={selectedRows.size > 0}
                    onChange={toggleAll}
                    className="accent-ampera w-4 h-4"
                  />
                </th>
                <th className="px-4 py-3 w-12 whitespace-nowrap">No</th>
                <th className="px-4 py-3 min-w-[300px]">Palembang</th>
                <th className="px-4 py-3 min-w-[300px]">Indonesia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {csvData.map((row, i) => (
                <tr
                  key={i}
                  onClick={() => toggleRow(i)}
                  className={`cursor-pointer transition-colors ${
                    selectedRows.has(i)
                      ? "bg-blue-50 hover:bg-blue-100"
                      : "hover:bg-gray-50"
                  } ${
                    !selectedRows.has(i) && selectedRows.size >= MAX_SELECTION
                      ? "opacity-40 cursor-not-allowed"
                      : ""
                  }`}
                >
                  <td className="px-4 py-3 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedRows.has(i)}
                      readOnly
                      className="accent-ampera w-4 h-4"
                    />
                  </td>
                  <td className="px-4 py-3 text-gray-400 whitespace-nowrap">{i + 1}</td>
                  <td className="px-4 py-3 text-gray-700 leading-relaxed">{row.palembang}</td>
                  <td className="px-4 py-3 text-gray-700 leading-relaxed">{row.indonesia}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Evaluate Button */}
      <div className="mt-6 flex justify-center">
        <button
          onClick={handleEvaluate}
          disabled={selectedRows.size === 0 || isModelLoading || isEvaluating}
          className="bg-ampera hover:bg-ampera-hover text-white font-medium py-3 px-10 rounded-full shadow-md transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95"
        >
          {isModelLoading ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              <span>Memuat Model...</span>
            </>
          ) : isEvaluating ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              <span>Mengevaluasi {selectedRows.size} kalimat...</span>
            </>
          ) : (
            <span>Evaluasi Model</span>
          )}
        </button>
      </div>
    </div>
  );
}
