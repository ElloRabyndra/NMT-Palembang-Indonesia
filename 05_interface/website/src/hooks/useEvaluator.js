import { useState, useEffect, useCallback } from "react";
import { fetchModels, loadModel, evaluateModel } from "../api/client";

export default function useEvaluator() {
  const [models, setModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState("exp04");
  const [isModelLoading, setIsModelLoading] = useState(false);

  const [csvData, setCsvData] = useState(null);
  const [csvError, setCsvError] = useState("");
  const [selectedRows, setSelectedRows] = useState(new Set());

  const [isEvaluating, setIsEvaluating] = useState(false);
  const [results, setResults] = useState(null);

  const MAX_SELECTION = 30;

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

  const handleFileUpload = useCallback((parsedData) => {
    setCsvError("");
    setResults(null);

    if (!parsedData || parsedData.length === 0) {
      setCsvError("File CSV kosong.");
      setCsvData(null);
      return;
    }

    const columns = Object.keys(parsedData[0]).map((c) => c.toLowerCase().trim());
    const hasPalembang = columns.includes("palembang");
    const hasIndonesia = columns.includes("indonesia");

    if (!hasPalembang || !hasIndonesia) {
      const missing = [];
      if (!hasPalembang) missing.push("\"palembang\"");
      if (!hasIndonesia) missing.push("\"indonesia\"");
      setCsvError(
        `File CSV harus memiliki kolom ${missing.join(" dan ")}. Kolom yang ditemukan: ${columns.join(", ")}`
      );
      setCsvData(null);
      return;
    }

    const normalized = parsedData.map((row) => {
      const normalized = {};
      Object.keys(row).forEach((key) => {
        normalized[key.toLowerCase().trim()] = row[key];
      });
      return normalized;
    }).filter((row) => row.palembang && row.indonesia);

    if (normalized.length === 0) {
      setCsvError("Tidak ada baris data yang valid dalam file CSV.");
      setCsvData(null);
      return;
    }

    setCsvData(normalized);
    const defaultCount = Math.min(MAX_SELECTION, normalized.length);
    const defaultSelected = new Set(
      Array.from({ length: defaultCount }, (_, i) => i)
    );
    setSelectedRows(defaultSelected);
  }, []);

  const toggleRow = useCallback((index) => {
    setSelectedRows((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        if (next.size >= MAX_SELECTION) return prev;
        next.add(index);
      }
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    if (!csvData) return;
    setSelectedRows((prev) => {
      if (prev.size > 0) {
        return new Set();
      } else {
        const count = Math.min(MAX_SELECTION, csvData.length);
        return new Set(Array.from({ length: count }, (_, i) => i));
      }
    });
  }, [csvData]);

  const handleEvaluate = useCallback(async () => {
    if (!csvData || selectedRows.size === 0) return;

    const sentences = Array.from(selectedRows)
      .sort((a, b) => a - b)
      .map((i) => ({
        source: csvData[i].palembang,
        reference: csvData[i].indonesia,
      }));

    setIsEvaluating(true);
    setResults(null);
    try {
      const data = await evaluateModel(sentences, selectedModel);
      setResults(data);
    } catch (err) {
      console.error(err);
      setCsvError(`Evaluasi gagal: ${err.message}`);
    } finally {
      setIsEvaluating(false);
    }
  }, [csvData, selectedRows, selectedModel]);

  const resetUpload = useCallback(() => {
    setCsvData(null);
    setCsvError("");
    setSelectedRows(new Set());
    setResults(null);
  }, []);

  return {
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
  };
}
