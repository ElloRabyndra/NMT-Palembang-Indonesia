# Palembang-Indonesian Neural Machine Translation Based on mBART-50

This repository contains the source code and data for an undergraduate thesis in Informatics Engineering, Faculty of Computer Science, Universitas Sriwijaya (2026), by M. Rabyndra Janitra Binello. The research builds a Palembang-Indonesian parallel corpus from an official dictionary and fine-tunes mBART-50 in four experiment configurations. The models are evaluated with BLEU, BERTScore, and human evaluation, and served through a web-based translation application.

The repository covers the core of the research: the corpus, experiment notebooks, experiment results, human evaluation data, and the web application. Thesis writing documents are not included.

## Results

All four experiments were tested on the same 640 test sentence pairs.

| Experiment | Configuration | Corpus BLEU | BERTScore F1 | Best validation loss |
| --- | --- | --- | --- | --- |
| Exp01 From Scratch | Random weights, original corpus, max_length 79 | 11.762 | 0.805 | 3.652 |
| Exp02 Pretrained Baseline | Pretrained mBART-50 weights, original corpus, max_length 79 | **36.398** | **0.887** | 1.596 |
| Exp03 Data Augmentation | Pretrained, augmented corpus, max_length 40 | 33.568 | 0.881 | 1.589 |
| Exp04 Optimized Hybrid | Exp03 + Differential Learning Rate (encoder 5e-5, decoder 1e-6) + `pl_PL` language code | 34.335 | 0.885 | 1.559 |

Exp02 was selected as the final model because it achieved the highest automatic scores. A blind-test human evaluation of 100 Exp02 outputs gave a mean Adequacy of 4.34 and a mean Fluency of 4.89 on a 5-point scale. The human references scored 4.99 on both aspects.

## Research workflow

```text
Palembang-Indonesian Dictionary (PDF, Balai Bahasa Sumsel, 2021)
  │
  │  text extraction
  ▼
Raw corpus                 6,451 pairs
  │
  │  headword reconstruction, cleaning, non-ASCII fixes
  ▼
Clean corpus               6,400 pairs
  │
  │  synonym augmentation with Llama 3.3 70B + automatic filter
  ▼
Augmented corpus          10,603 pairs
  │
  │  native speaker review of 100 samples: 95 accepted, 3 revised, 2 rejected
  │  80/10/10 split, seed 42; val and test: 640 original pairs each
  ▼
┌────────────────┬────────────────┬────────────────┬────────────────┐
│ Exp01          │ Exp02          │ Exp03          │ Exp04          │
│ random weights │ pretrained     │ pretrained     │ Exp03 + DLR    │
│                │ mBART-50       │ + augmentation │ + pl_PL        │
│ 5,120 train    │ 5,120 train    │ 8,479 train    │ 8,479 train    │
└────────────────┴────────────────┴────────────────┴────────────────┘
  │
  │  Corpus BLEU, Sentence BLEU, BERTScore on the same 640 test pairs
  ▼
Exp02 selected            BLEU 36.398, BERTScore F1 0.887
  │
  │  blind-test human evaluation of 100 outputs
  ▼
Human evaluation          Adequacy 4.34, Fluency 4.89
  │
  ▼
Web application           translation and CSV evaluation with Exp02 and Exp04
```

1. Extract the text of the Palembang-Indonesian Dictionary (Balai Bahasa Provinsi Sumatera Selatan, 2021) into 6,451 raw sentence pairs.
2. Clean the data and fix non-ASCII characters, producing 6,400 clean sentence pairs.
3. Augment the Indonesian side with synonym substitution using Llama 3.3 70B through the GroqCloud API, then filter the output automatically to 4,203 new pairs (10,603 in total).
4. Validate 100 augmented samples with Sultan Iskandar Mahmud Badaruddin of the Palembang Darussalam Sultanate: 95 accepted, 3 revised, 2 rejected.
5. Split the data 80/10/10 with seed 42. Exp03 and Exp04 train on the 5,120 original training pairs plus 3,359 augmented pairs whose source sentences come from the training set (8,479 in total). Validation and test sets remain the same 640 original pairs.
6. Fine-tune `facebook/mbart-large-50-many-to-many-mmt` with AdamW, an effective batch size of 32, early stopping patience of 3, and beam size 4.
7. Evaluate automatically (Corpus BLEU, Sentence BLEU, BERTScore) and with human evaluation (Adequacy and Fluency on a 1-5 Likert scale).
8. Build a web application for translating text and evaluating the models with a CSV file.

## Folder structure

```text
NMT-Palembang-Indonesia/
├── 00_mBart/                  Unmodified copy of the Hugging Face mBART-50 tokenizer source, kept for reference
├── 01_raw_data/
│   ├── corpus_paralel_raw.csv Dictionary extraction output (6,451 rows)
│   ├── broken/                Rows removed during cleaning, grouped by issue type
│   └── images/                Sample dictionary pages used for extraction
├── 02_preprocess_data/
│   ├── corpus_paralel.csv             Clean original corpus (6,400 pairs)
│   ├── corpus_paralel_augmented.csv   Original + augmented corpus (10,603 pairs)
│   ├── validasi_pakar_corpus.csv      100-sample form for the validator
│   ├── validasi_pakar_corpus_filled.csv  Validator's assessment
│   ├── corpus-augmentation/   Scripts for augmentation, filtering, validation sampling, and merging
│   └── dataset_viewer/        Corpus explorer web app (React + Vite)
├── 03_notebooks/
│   ├── 01_corpus_extraction.ipynb
│   ├── 02_corpus_cleaning.ipynb
│   ├── 03_fix_nonascii.ipynb
│   ├── 08_human_evaluation.ipynb
│   ├── exp01/ exp02/ exp03/ exp04/
│   │   ├── 04_tokenization_and_split.ipynb
│   │   ├── 05_finetuning_mbart.ipynb
│   │   └── 06_model_evaluation.ipynb
├── 04_experiments/
│   └── exp01/ exp02/ exp03/ exp04/
│       ├── data_splits/       train.csv, val.csv, test.csv, token statistics
│       ├── models/            Loss curve, training log, best model config and tokenizer
│       └── evaluation/        Per-sentence predictions, evaluation report, score distribution charts
├── 05_interface/
│   ├── backend/               FastAPI service that loads the models and serves translation and evaluation
│   └── website/               React + Vite + Tailwind CSS interface
└── 06_human_evaluation/       Blind-test form, answer key, rubric, and Exp02 ratings
```

Corpus files, notebook comments, and the web interface use Indonesian.

## Model weights

The model weight files (`model.safetensors`, about 2.3 GB per experiment) are not included because they exceed GitHub's file size limit. Each `04_experiments/<experiment>/models/best_model/` folder contains only the config and tokenizer files. To run inference or the web application, retrain the model with the notebooks in `03_notebooks/` and place the resulting `model.safetensors` in the matching `best_model/` folder.

## Running the code

### Notebooks

Training and evaluation were run on GPU notebooks (Kaggle Notebook with NVIDIA Tesla T4 x2 / P100). Some notebooks still show the Google Drive or `/kaggle/input` paths from the environment they ran in, so adjust the path variables in the configuration cell to match your copy of the repository. Run each experiment in this order:

1. `04_tokenization_and_split.ipynb` for tokenization and data splitting.
2. `05_finetuning_mbart.ipynb` for training.
3. `06_model_evaluation.ipynb` for test set predictions, BLEU, and BERTScore.

Exp03 and Exp04 share the same data split. Run notebook 04 of `exp03` first, because notebook 04 of `exp04` copies and verifies its data from there.

`03_notebooks/08_human_evaluation.ipynb` computes the human evaluation summary from `06_human_evaluation/`. It needs only pandas, with no GPU or model.

`01_corpus_extraction.ipynb` requires the dictionary PDF. The PDF is not included because it is a publication of Balai Bahasa Provinsi Sumatera Selatan. Its extraction output is available in `01_raw_data/corpus_paralel_raw.csv`.

### Corpus augmentation

The augmentation script reads the API key from an environment variable, not from the code.

```powershell
cd 02_preprocess_data/corpus-augmentation
pip install groq pandas
$env:GROQ_API_KEY="<your GroqCloud API key>"
python augmentasi_corpus.py          # writes output/corpus_augmented_new.csv
python validasi_augmentasi.py        # automatic filtering, writes output/corpus_augmented_clean.csv
python validasi_augmentasi_pakar.py  # draws 100 samples for the validator
python corpus_final.py               # merges original and augmented data into output/corpus_final.csv
```

The `output/` folder keeps the intermediate results of each script. `02_preprocess_data/corpus_paralel_augmented.csv` is the final corpus and includes the validator's corrections. The exact rows used to train, validate, and test each experiment are stored in `04_experiments/<experiment>/data_splits/`.

### Web application

Run the backend and frontend in two separate terminals. See [05_interface/README.md](05_interface/README.md) for details.

```bash
# Terminal 1
cd 05_interface/backend
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000

# Terminal 2
cd 05_interface/website
npm install
npm run dev
```

Open `http://localhost:5173`. The backend needs the Exp02 and Exp04 model weights (see Model weights).

### Corpus explorer

```bash
cd 02_preprocess_data/dataset_viewer
npm install
npm run dev
```

## Links

- Parallel corpus on Hugging Face: https://huggingface.co/datasets/ElloRabyndra/palembang-indonesian-parallel-corpus
- Parallel corpus on Kaggle: https://www.kaggle.com/datasets/ellorabyndra/palembang-indonesian-parallel-corpus
- Translation app demo: https://neural-machine-translation-palemban.vercel.app/
- Corpus explorer demo: https://palembang-indonesia-corpus-paralel.vercel.app/

## Data source

Balai Bahasa Provinsi Sumatera Selatan. (2021). *Kamus Palembang Indonesia Edisi Keempat* (U. Solikhan, M. Irsan, & D. Amalia, Eds.). Badan Pengembangan dan Pembinaan Bahasa, Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi.
