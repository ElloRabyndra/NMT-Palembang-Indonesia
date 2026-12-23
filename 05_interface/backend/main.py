import os
import gc
import torch
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from transformers import MBart50Tokenizer, MBartForConditionalGeneration
from typing import List

app = FastAPI(title="NMT Palembang-Indonesia API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global variables for Lazy Loading
current_model_id = None
tokenizer = None
model = None

# Model Configuration
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
BASE_DIR = os.path.abspath(os.path.join(CURRENT_DIR, "..", "..", "04_experiments"))

MODELS = {
    "exp02": {
        "name": "Baseline Model",
        "path": os.path.join(BASE_DIR, "exp02", "models", "best_model"),
        "max_length": 79,
        "src_lang": "id_ID"
    },
    "exp04": {
        "name": "Optimized Model",
        "path": os.path.join(BASE_DIR, "exp04", "models", "best_model"),
        "max_length": 40,
        "src_lang": "pl_PL"
    }
}

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

class TranslateRequest(BaseModel):
    text: str
    model_id: str = "exp04"

class LoadModelRequest(BaseModel):
    model_id: str

class SentencePair(BaseModel):
    source: str
    reference: str

class EvaluateRequest(BaseModel):
    sentences: List[SentencePair]
    model_id: str = "exp04"

def load_model(model_id: str):
    global current_model_id, tokenizer, model
    
    if model_id not in MODELS:
        raise HTTPException(status_code=404, detail="Model ID tidak ditemukan")
        
    # If the requested model is already loaded, do nothing
    if current_model_id == model_id:
        return
        
    print(f"[INFO] Beralih dari model '{current_model_id}' ke '{model_id}'")
    
    # 1. UNLOAD previous model to free RAM/VRAM
    if model is not None:
        del model
        del tokenizer
        model = None
        tokenizer = None
        gc.collect()
        if torch.cuda.is_available():
            torch.cuda.empty_cache()
            
    # 2. LOAD new model
    model_path = MODELS[model_id]["path"]
    if not os.path.exists(model_path):
        raise HTTPException(status_code=500, detail=f"Path model tidak ditemukan: {model_path}")
        
    print(f"[INFO] Memuat tokenizer dan model dari {model_path} ...")
    
    # Cek apakah config.json ada di folder lokal (seperti exp04). Jika tidak, gunakan base model
    has_local_config = os.path.exists(os.path.join(model_path, "config.json"))
    base_model_name = "facebook/mbart-large-50-many-to-many-mmt"
    
    if has_local_config:
        tokenizer_src = model_path
        model_kwargs = {}
    else:
        from transformers import MBartConfig, GenerationConfig
        print("[INFO] config.json tidak ditemukan di folder lokal. Menggunakan base configuration...")
        tokenizer_src = base_model_name
        model_kwargs = {
            "config": MBartConfig.from_pretrained(base_model_name),
            "generation_config": GenerationConfig.from_pretrained(base_model_name)
        }

    tokenizer = MBart50Tokenizer.from_pretrained(tokenizer_src)
    # Set src_lang sesuai konfigurasi model
    tokenizer.src_lang = MODELS[model_id]["src_lang"]
    
    print(f"[INFO] Memuat bobot model ke {device} ...")
    model = MBartForConditionalGeneration.from_pretrained(
        model_path, 
        low_cpu_mem_usage=True, 
        **model_kwargs
    )
    model.to(device)
    model.eval()
    
    current_model_id = model_id
    print(f"[INFO] Berhasil memuat model {model_id}")

@app.get("/models")
def get_models():
    """Return available models for the frontend dropdown."""
    return [{"id": k, "name": v["name"]} for k, v in MODELS.items()]

@app.post("/load")
def api_load_model(req: LoadModelRequest):
    """Endpoint untuk melakukan pre-loading model ke RAM."""
    try:
        load_model(req.model_id)
        return {"status": "success", "message": f"Model {req.model_id} berhasil dimuat."}
    except Exception as e:
        print(f"[ERROR] Gagal memuat model: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/translate")
def translate(req: TranslateRequest):
    try:
        if not req.text.strip():
            return {"translation": ""}
            
        # Ensure the correct model is loaded in memory
        load_model(req.model_id)
        
        # Prepare inputs
        max_len = MODELS[req.model_id]["max_length"]
        inputs = tokenizer(
            req.text,
            return_tensors="pt",
            padding=True,
            truncation=True,
            max_length=max_len
        )
        
        # Implementasi Pemotongan Kalimat Dinamis (Dynamic Max Length)
        # Model hanya diizinkan menebak paling banyak 10 kata lebih panjang dari kalimat aslinya
        input_length = inputs["input_ids"].shape[1]
        dynamic_max_length = min(input_length + 10, max_len)
        
        inputs = {k: v.to(device) for k, v in inputs.items()}
        
        # Generate translation
        with torch.no_grad():
            generated_ids = model.generate(
                **inputs,
                forced_bos_token_id=tokenizer.lang_code_to_id["id_ID"],
                max_length=dynamic_max_length,
                num_beams=5
            )
            
        translation = tokenizer.batch_decode(generated_ids, skip_special_tokens=True)[0]
        return {"translation": translation}
        
    except Exception as e:
        print(f"[ERROR] {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/evaluate")
def evaluate(req: EvaluateRequest):
    """Evaluate model on user-provided sentence pairs."""
    try:
        import sacrebleu
        from bert_score import score as bert_score_fn

        if not req.sentences:
            raise HTTPException(status_code=400, detail="Tidak ada kalimat untuk dievaluasi.")

        # Ensure model is loaded
        load_model(req.model_id)

        max_len = MODELS[req.model_id]["max_length"]
        sources = [s.source for s in req.sentences]
        references = [s.reference for s in req.sentences]

        print(f"[INFO] Mengevaluasi {len(sources)} kalimat dengan model {req.model_id}...")

        # Step 1: Translate all source sentences
        predictions = []
        batch_size = 8
        for i in range(0, len(sources), batch_size):
            batch = sources[i:i + batch_size]
            inputs = tokenizer(
                batch,
                return_tensors="pt",
                padding=True,
                truncation=True,
                max_length=max_len
            )
            inputs = {k: v.to(device) for k, v in inputs.items()}

            with torch.no_grad():
                generated_ids = model.generate(
                    **inputs,
                    forced_bos_token_id=tokenizer.lang_code_to_id["id_ID"],
                    max_length=max_len,
                    num_beams=5
                )
            decoded = tokenizer.batch_decode(generated_ids, skip_special_tokens=True)
            predictions.extend(decoded)
            print(f"[INFO] Batch {i // batch_size + 1} selesai ({len(predictions)}/{len(sources)})")

        # Step 2: Compute Corpus BLEU
        bleu_result = sacrebleu.corpus_bleu(
            predictions,
            [references],
            tokenize='13a'
        )
        corpus_bleu = round(bleu_result.score, 2)

        # Step 3: Compute sentence-level BLEU
        sentence_bleus = []
        for hyp, ref in zip(predictions, references):
            s_bleu = sacrebleu.sentence_bleu(hyp, [ref])
            sentence_bleus.append(round(s_bleu.score, 2))

        # Step 4: Compute BERTScore
        print("[INFO] Menghitung BERTScore...")
        P, R, F1 = bert_score_fn(
            predictions,
            references,
            lang='id',
            verbose=False,
            device=device
        )
        bert_f1_scores = [round(f.item(), 4) for f in F1]
        corpus_bertscore = round(F1.mean().item(), 4)

        # Step 5: Build response
        details = []
        for i in range(len(sources)):
            details.append({
                "source": sources[i],
                "reference": references[i],
                "prediction": predictions[i],
                "sentence_bleu": sentence_bleus[i],
                "bertscore_f1": bert_f1_scores[i]
            })

        print(f"[INFO] Evaluasi selesai. Corpus BLEU: {corpus_bleu}, BERTScore F1: {corpus_bertscore}")

        return {
            "corpus_bleu": corpus_bleu,
            "bertscore_f1": corpus_bertscore,
            "details": details
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR] Evaluasi gagal: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
