# Experiment 02: Pretrained Baseline

## Description
This experiment establishes the **upper-bound baseline** by fine-tuning the pretrained mBART-50 model on the original Palembang-Indonesian parallel corpus. Unlike Experiment 01, which trains the model from scratch (randomly initialized weights), this experiment leverages the full multilingual knowledge already embedded in the pretrained weights via transfer learning.

## Specifications
- **Dataset**: Original Corpus (~6,400 sentence pairs). Same data splits as Experiment 01.
- **Preprocessing Configuration**: 
  - `max_length`: 79 (identical to Experiment 01 for fair comparison).
- **Model**: `facebook/mbart-large-50-many-to-many-mmt` (Pretrained weights).
- **Training**: Standard fine-tuning with a uniform learning rate.
- **Evaluation**: Lexical similarity (BLEU Score) and semantic similarity (BERTScore) to assess both word-level and meaning-level accuracy.

## Objective
To quantify the contribution of pretrained multilingual knowledge (transfer learning) by comparing this pretrained fine-tuned model against the from-scratch model (Experiment 01). This experiment serves as the primary performance reference point (upper-bound baseline) for all subsequent optimization experiments (Exp 03 and Exp 04).