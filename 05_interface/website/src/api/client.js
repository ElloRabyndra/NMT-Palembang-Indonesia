const API_BASE_URL = "http://localhost:8000";

export const fetchModels = async () => {
  const res = await fetch(`${API_BASE_URL}/models`);
  if (!res.ok) throw new Error("Gagal mengambil daftar model");
  return res.json();
};

export const loadModel = async (modelId) => {
  const res = await fetch(`${API_BASE_URL}/load`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model_id: modelId }),
  });
  if (!res.ok) throw new Error("Gagal memuat model");
  return res.json();
};

export const translateText = async (text, modelId) => {
  const res = await fetch(`${API_BASE_URL}/translate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, model_id: modelId }),
  });
  if (!res.ok) throw new Error("Gagal menerjemahkan teks");
  return res.json();
};

export const evaluateModel = async (sentences, modelId) => {
  const res = await fetch(`${API_BASE_URL}/evaluate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sentences, model_id: modelId }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Gagal mengevaluasi model");
  }
  return res.json();
};
