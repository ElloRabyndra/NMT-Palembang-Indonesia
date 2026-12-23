"""
validasi_augmentasi_pakar.py

Mengambil 100 sampel data augmentasi untuk dinilai pakar, dengan metode
stratified random sampling berdasarkan panjang kalimat Palembang.

Input : output/corpus_augmented_clean.csv  (4.203 data augmentasi bersih)
Output: output/validasi_pakar_corpus.csv   (form penilaian pakar)
"""

import random

import pandas as pd

INPUT_CLEAN = "output/corpus_augmented_clean.csv"
OUTPUT_FORM = "output/validasi_pakar_corpus.csv"

RANDOM_STATE = 42
N_SAMPEL = 100
URUTAN_STRATA = ["Pendek", "Sedang", "Panjang"]


def tentukan_strata(kalimat):
    """Kelompokkan kalimat berdasarkan jumlah katanya."""
    jumlah_kata = len(kalimat.split())
    if jumlah_kata <= 6:
        return "Pendek"
    if jumlah_kata <= 8:
        return "Sedang"
    return "Panjang"


def ambil_sampel(df):
    """Ambil sampel acak dari setiap strata sesuai proporsinya."""
    random.seed(RANDOM_STATE)
    sampel = []

    for strata in URUTAN_STRATA:
        kelompok = df[df["strata"] == strata]
        n_strata = round(len(kelompok) / len(df) * N_SAMPEL)
        baris = kelompok[["strata", "palembang", "indonesia"]].values.tolist()
        sampel.extend(random.sample(baris, n_strata))
        print(f"{strata:<8}: {len(kelompok)} baris, diambil {n_strata}")

    # Acak urutan supaya kalimat tidak berkelompok menurut panjangnya
    random.shuffle(sampel)
    return sampel


def main():
    df = pd.read_csv(INPUT_CLEAN)
    df["strata"] = df["palembang"].apply(tentukan_strata)

    form = pd.DataFrame(ambil_sampel(df), columns=["Strata", "Palembang", "Indonesia"])
    form.insert(0, "No", range(1, len(form) + 1))

    # Dua kolom kosong ini diisi oleh pakar: Ya / Perlu Revisi / Tidak
    form["Kebenaran Terjemahan"] = ""
    form["Catatan"] = ""

    form.to_csv(OUTPUT_FORM, index=False)
    print(f"Form validasi disimpan ke: {OUTPUT_FORM} ({len(form)} baris)")


if __name__ == "__main__":
    main()
