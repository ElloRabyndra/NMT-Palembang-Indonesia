import { useState, useEffect, useCallback } from "react";
import { fetchModels, loadModel, translateText } from "../api/client";

export default function useTranslator() {
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [models, setModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState("exp04");
  const [isModelLoading, setIsModelLoading] = useState(false);

  useEffect(() => {
    fetchModels()
      .then((data) => setModels(data))
      .catch((err) => console.error("Failed to load models:", err));
  }, []);

  useEffect(() => {
    if (!selectedModel || models.length === 0) return;
    setIsModelLoading(true);
    loadModel(selectedModel)
      .then(() => setIsModelLoading(false))
      .catch((err) => {
        console.error("Failed to pre-load model:", err);
        setIsModelLoading(false);
      });
  }, [selectedModel, models.length]);

  const handleTranslate = useCallback(async () => {
    if (!inputText.trim()) return;

    setIsTranslating(true);
    try {
      const data = await translateText(inputText, selectedModel);
      setOutputText(data.translation);
    } catch (err) {
      console.error(err);
      setOutputText(
        "Terjadi kesalahan. Pastikan backend FastAPI sedang berjalan di http://localhost:8000"
      );
    } finally {
      setIsTranslating(false);
    }
  }, [inputText, selectedModel]);

  return {
    inputText,
    setInputText,
    outputText,
    setOutputText,
    isTranslating,
    models,
    selectedModel,
    setSelectedModel,
    isModelLoading,
    handleTranslate,
  };
}
