# Palembang-Indonesian Translation Web Application

The application consists of a FastAPI backend that loads the fine-tuned mBART-50 models and a React frontend for translating text and evaluating the models.

## Structure

- `backend/main.py`: FastAPI server. A model is loaded the first time it is requested (lazy loading), and the previous model is released from memory when the user switches models.
- `website/`: React + Vite + Tailwind CSS interface with two pages, one for translation and one for model evaluation. The interface text is in Indonesian.

Models available in the backend:

| ID | Name in the interface | Model folder | max_length | Source language code |
| --- | --- | --- | --- | --- |
| `exp02` | Baseline Model | `04_experiments/exp02/models/best_model` | 79 | `id_ID` |
| `exp04` | Optimized Model | `04_experiments/exp04/models/best_model` | 40 | `pl_PL` |

Both model folders must contain the trained `model.safetensors` before the backend starts (see Model weights in the main README).

## Backend endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/models` | List models for the interface dropdown |
| POST | `/load` | Load a model into memory |
| POST | `/translate` | Translate one Palembang text |
| POST | `/evaluate` | Translate sentence pairs from a CSV, then compute BLEU and BERTScore |

The evaluation page accepts a CSV file and allows at most 30 selected rows per evaluation.

## Running locally

Run the backend and frontend in two separate terminals.

```bash
# Terminal 1: backend at http://localhost:8000
cd 05_interface/backend
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

```bash
# Terminal 2: frontend at http://localhost:5173
cd 05_interface/website
npm install
npm run dev
```

The backend URL is set in `website/src/api/client.js` (`http://localhost:8000`).
