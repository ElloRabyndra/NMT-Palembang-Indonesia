# Experiment 01: mBART-50 From Scratch (Early Stopping / Kaggle)

## Description
This experiment trains the mBART-50 model **from scratch** (randomly initialized weights) to establish a true lower-bound baseline. Unlike the initial attempt (Exp 00), this experiment is allowed to run for up to 100 epochs with Early Stopping, ensuring the model reaches convergence rather than being artificially capped at 10 epochs.

## Specifications
- **Dataset**: Original Corpus (~6,400 sentence pairs). Same data splits as Experiment 02.
- **Environment**: Kaggle Notebooks (Background execution with T4 x2 / P100 GPU).
- **Preprocessing Configuration**: 
  - `max_length`: 79 (identical to Experiment 02 for fair comparison).
- **Model**: `MBartForConditionalGeneration` initialized from `MBartConfig` — **all weights are randomly initialized**.
  - Tokenizer remains pretrained (it is only a subword segmentation tool).
- **Training**: Standard fine-tuning (LR=5e-5, Epochs=100, Batch=4, Grad Accum=8).
  - **Early Stopping**: Triggered if Validation Loss does not improve for `patience=3` epochs.
- **Evaluation**: Lexical similarity (BLEU Score) and semantic similarity (BERTScore).

## Objective
To quantify the contribution of pretrained multilingual knowledge by comparing a fully-converged from-scratch model against the pretrained fine-tuned model (Experiment 02). By allowing the model to converge via Early Stopping, we ensure that its (expectedly poor) performance is genuinely due to the lack of pretraining, not merely underfitting from a 10-epoch limit.