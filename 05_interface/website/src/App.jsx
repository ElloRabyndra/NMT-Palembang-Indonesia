import { Link } from "react-router-dom";
import useTranslator from "./hooks/useTranslator";
import Header from "./components/Header";
import TranslatorBox from "./components/TranslatorBox";
import { ArrowRight } from "lucide-react";

export default function App() {
  const {
    inputText,
    setInputText,
    outputText,
    isTranslating,
    models,
    selectedModel,
    setSelectedModel,
    isModelLoading,
    handleTranslate,
  } = useTranslator();

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-gray-800 font-sans selection:bg-ampera selection:text-white relative pb-32">
      <Header
        models={models}
        selectedModel={selectedModel}
        setSelectedModel={setSelectedModel}
      />

      <main className="max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 mt-4">
        <TranslatorBox
          inputText={inputText}
          setInputText={setInputText}
          outputText={outputText}
          isTranslating={isTranslating}
          isModelLoading={isModelLoading}
          handleTranslate={handleTranslate}
        />

        </main>

      <div className="absolute bottom-6 md:bottom-8 w-full flex flex-col md:flex-row items-center md:items-end justify-center text-gray-400 text-sm gap-4 md:gap-0 px-4">
        <div className="text-center">
          <p>Sistem Penerjemah Mesin Neural Bahasa Palembang - Indonesia</p>
          <p className="mt-1">2026 &copy; Ello Rabyndra</p>
        </div>
        <Link
          to="/evaluation"
          className="md:absolute md:right-8 hover:text-ampera transition-colors flex items-center gap-1.5"
        >
          <span>Evaluasi Model</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
