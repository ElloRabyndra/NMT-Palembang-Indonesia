---
language:
- id
- mui
multilinguality:
- multilingual
task_categories:
- translation
- text-generation
source_datasets:
- original
license: mit
---

# Palembang-Indonesian Parallel Corpus

## Dataset Description

This dataset contains Palembang-Indonesian sentence pairs built for Neural Machine Translation (NMT) research. Palembang is a low-resource language spoken mainly in Palembang and the surrounding area of South Sumatra, Indonesia.

The corpus has two subsets:

1. **Original subset**: sentence pairs extracted from the example sentences of the official Palembang-Indonesian dictionary published by Balai Bahasa Provinsi Sumatera Selatan.
2. **Augmented subset**: the original pairs plus new pairs created by substituting synonyms on the Indonesian side.

- **Languages:** Palembang and Indonesian (`id`). ISO 639-3 has no separate active code for Palembang. Its former code `plm` was merged into Musi (`mui`) in 2008, so the metadata uses `mui`.

## Dataset Structure

### Data Subsets

- **`original`**: 6,400 clean sentence pairs.
- **`augmented`**: 10,603 sentence pairs (the 6,400 original pairs plus 4,203 augmented pairs).

### Data Fields

Both subsets share the same schema:

- `palembang` (string): the sentence in Palembang.
- `indonesia` (string): the Indonesian translation.

### Data Instances

```json
{
  "palembang": "kapan kito pacak betemu lagi?",
  "indonesia": "kapan kita bisa bertemu lagi?"
}
```

## Dataset Creation

### Source Data

The sentences come from *Kamus Palembang Indonesia Edisi Keempat* (2021), published by Balai Bahasa Provinsi Sumatera Selatan, Badan Pengembangan dan Pembinaan Bahasa, Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi.

### Data Processing and Augmentation

1. **Extraction and cleaning**: the dictionary PDF was extracted into 6,451 raw sentence pairs. Cleaning restored the headwords replaced by a tilde (~), removed OCR noise, truncated rows, and duplicates, and fixed non-ASCII characters, leaving 6,400 pairs.
2. **Synonym augmentation**: Llama 3.3 70B, accessed through the GroqCloud API, rewrote the Indonesian side of each pair with synonym substitutions while the Palembang sentence stayed unchanged. An automatic filter then kept 4,203 new pairs.

### Validation

Sultan Iskandar Mahmud Badaruddin of the Palembang Darussalam Sultanate, a native Palembang speaker, reviewed a random sample of 100 augmented pairs for meaning and language accuracy. He accepted 95 pairs, marked 3 for revision, and rejected 2. The 95% acceptance rate describes the reviewed sample and does not certify every pair in the corpus.

## Considerations for Using the Data

### Social Impact

Regional languages such as Palembang have few public parallel corpora. This dataset gives researchers a starting point for building translation models and other NLP tools for Palembang.

### Limitations

- Most sentences are dictionary examples. They lean toward short, structured usage rather than informal conversation.
- Only 100 augmented pairs were reviewed by a native speaker. The remaining augmented pairs passed the automatic filter only.
- In the thesis human evaluation, the best model trained on this corpus scored higher on fluency (4.89 of 5) than on adequacy (4.34 of 5), so its translations read naturally more often than they preserve the exact meaning.

## Citation Information

If you use this dataset in your research, please cite:

```bibtex
@misc{binello2026nmtpalembang,
  author       = {M. Rabyndra Janitra Binello},
  title        = {Neural Machine Translation Bahasa Palembang-Indonesia Berbasis mBART-50},
  year         = {2026},
  howpublished = {Undergraduate thesis, Department of Informatics Engineering, Faculty of Computer Science, Universitas Sriwijaya}
}
```
