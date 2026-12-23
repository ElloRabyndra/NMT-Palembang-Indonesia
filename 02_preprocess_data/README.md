---
language:
- id
- plg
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
This dataset contains a parallel corpus of Palembang and Indonesian sentences, constructed to support Neural Machine Translation (NMT) research for the Palembang language, a low-resource language spoken primarily in South Sumatra, Indonesia.

The corpus was developed in two subsets:
1.  **Original Subset**: Sentences extracted and curated directly from the official Palembang-Indonesian dictionary published by the Balai Bahasa Provinsi Sumatera Selatan.
2.  **Augmented Subset**: An expanded corpus utilizing synonym-based data augmentation on the Indonesian side to increase the volume of training data.

The linguistic and cultural validity of the dataset was verified by the Sultanate of Palembang Darussalam (Sultan Iskandar Mahmud Badaruddin), ensuring the preservation of local wisdom and accurate translation quality. This project aligns with the Sustainable Development Goals (SDG 17: Partnerships for the Goals) through the collaboration of government institutions, cultural authorities, and academic research.

- **Supported Languages:** Palembang (`plg`) and Indonesian (`ind` / `id`).

## Dataset Structure

### Data Subsets
The dataset is provided in two distinct subsets:
- **`original`**: Contains 6,400 clean and verified parallel sentences.
- **`augmented`**: Contains 10,603 parallel sentences (the original 6,400 sentences plus 4,203 augmented variations).

### Data Fields
Both subsets share the same schema:
- `palembang` (string): The sentence in the Palembang language.
- `indonesia` (string): The corresponding translation in Indonesian.

### Data Instances
An example from the dataset:
```json
{
  "palembang": "kapan kito pacak betemu lagi?",
  "indonesia": "kapan kita bisa bertemu lagi?"
}
```

## Dataset Creation

### Source Data
The foundational data was extracted from the digital dictionary *Kamus Bahasa Palembang-Indonesia* published in 2021 by the Balai Bahasa Provinsi Sumatera Selatan (Agency for Language Development and Cultivation, Ministry of Education, Culture, Research, and Technology, Indonesia).

### Data Processing and Augmentation
1.  **Extraction and Cleaning**: The raw dictionary PDF was programmatically extracted and parsed into parallel sentences. Extensive cleaning processes normalized text, fixed non-ASCII characters, and removed invalid entries to produce the `original` corpus.
2.  **Synonym-Based Augmentation**: To overcome the low-resource constraint, the Indonesian translations in the original corpus were augmented using a synonym-replacement approach driven by artificial intelligence. This process expanded the dataset without distorting the source Palembang sentences.

### Validation
The generated augmented corpus underwent rigorous evaluation:
- **Expert Validation**: Evaluated via a stratified random sampling by linguistic experts. The augmentation approach achieved a 95.0% absolute valid rate and a 98.0% usable rate.
- **Cultural Verification**: Validated under the guidance of the Sultanate of Palembang Darussalam to guarantee cultural and structural authenticity.

## Considerations for Using the Data

### Social Impact
This dataset addresses the critical digital divide faced by low-resource regional languages. By providing a publicly available parallel corpus, the dataset facilitates the development of modern NLP applications, NMT models, and preserves the Palembang language from digital extinction.

### Limitations
- The corpus is primarily derived from dictionary entries, meaning the sentences tend to reflect formal or structured dictionary usage rather than informal, colloquial, or highly localized conversational Palembang.
- Machine translation models trained on this dataset demonstrate high fluency, but complex idioms may occasionally result in slight semantic shifts, as identified during human evaluations.

## Citation Information

If you use this dataset in your research, please cite the following work:

```bibtex
@mastersthesis{binello_nmt_palembang,
  author  = {M. Rabyndra Janitra Binello},
  title   = {Development Of Parallel Corpus And Neural Machine Translation Of Palembang–Indonesian Languages Based On Mbart-50},
  year    = {2024},
  note    = {Undergraduate Thesis}
}
```
