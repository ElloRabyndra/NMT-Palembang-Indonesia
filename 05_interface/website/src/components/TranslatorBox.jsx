import { useState } from "react";
import { Copy, X, Loader2, Check, ArrowRightLeft } from "lucide-react";

export default function TranslatorBox({
  inputText,
  setInputText,
  outputText,
  isTranslating,
  isModelLoading,
  handleTranslate,
}) {
  const [copiedSource, setCopiedSource] = useState(false);
  const [copiedTarget, setCopiedTarget] = useState(false);

  const handleCopySource = () => {
    if (inputText) {
      navigator.clipboard.writeText(inputText);
      setCopiedSource(true);
      setTimeout(() => setCopiedSource(false), 2000);
    }
  };

  const handleCopyTarget = () => {
    if (outputText) {
      navigator.clipboard.writeText(outputText);
      setCopiedTarget(true);
      setTimeout(() => setCopiedTarget(false), 2000);
    }
  };

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col md:flex-row">
        {/* Source Box */}
        <div className="flex-1 flex flex-col border-b md:border-b-0 md:border-r border-gray-200 min-h-[300px]">
          <div className="px-6 py-4 border-b border-gray-100 bg-white flex justify-between items-center">
            <span className="text-ampera font-medium uppercase text-sm tracking-wider">
              Palembang
            </span>
            {inputText && (
              <button
                onClick={handleCopySource}
                className="text-gray-400 hover:text-gray-600 transition-colors flex items-center gap-1 text-sm"
                title="Salin teks sumber"
              >
                {copiedSource ? (
                  <Check size={16} className="text-green-500" />
                ) : (
                  <Copy size={16} />
                )}
                <span className="hidden sm:inline">
                  {copiedSource ? "Tersalin!" : "Salin"}
                </span>
              </button>
            )}
          </div>
          <div className="relative flex-1 p-6">
            <textarea
              className="w-full h-full resize-none outline-none text-2xl text-gray-800 placeholder-gray-400 bg-transparent leading-relaxed pr-12"
              placeholder="Ketik teks bahasa Palembang di sini..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
            {inputText && (
              <button
                onClick={() => setInputText("")}
                className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors"
                title="Hapus teks"
              >
                <X size={20} />
              </button>
            )}
          </div>
        </div>

        {/* Target Box */}
        <div className="flex-1 flex flex-col min-h-[300px] bg-[#F8F9FA]">
          <div className="px-6 py-4 border-b border-gray-100 bg-white flex justify-between items-center">
            <span className="text-gray-500 font-medium uppercase text-sm tracking-wider">
              Indonesia
            </span>
            {outputText && (
              <button
                onClick={handleCopyTarget}
                className="text-gray-400 hover:text-gray-600 transition-colors flex items-center gap-1 text-sm"
                title="Salin hasil"
              >
                {copiedTarget ? (
                  <Check size={16} className="text-green-500" />
                ) : (
                  <Copy size={16} />
                )}
                <span className="hidden sm:inline">
                  {copiedTarget ? "Tersalin!" : "Salin"}
                </span>
              </button>
            )}
          </div>
          <div className="p-6 flex-1">
            {isTranslating ? (
              <div className="flex items-center gap-3 text-gray-400 mt-2">
                <Loader2 className="animate-spin" size={24} />
                <span className="text-lg">Menerjemahkan...</span>
              </div>
            ) : (
              <p
                className={`text-2xl leading-relaxed ${
                  outputText ? "text-gray-800" : "text-gray-400"
                }`}
              >
                {outputText || "Terjemahan akan muncul di sini."}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="mt-6 flex justify-center relative z-0">
        <button
          onClick={handleTranslate}
          disabled={!inputText.trim() || isTranslating || isModelLoading}
          className="bg-ampera hover:bg-ampera-hover text-white font-medium py-3 px-10 rounded-full shadow-md transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95"
        >
          {isModelLoading ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              <span>Memuat Model...</span>
            </>
          ) : (
            <>
              <span>Terjemahkan</span>
              <ArrowRightLeft size={18} />
            </>
          )}
        </button>
      </div>
    </>
  );
}
