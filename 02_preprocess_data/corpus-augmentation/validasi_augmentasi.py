"""
validasi_augmentasi.py
======================
Validasi otomatis data hasil augmentasi sebelum merge ke corpus asli.

Input : output/corpus_paralel.csv        (corpus asli)
        output/corpus_augmented_new.csv  (hasil augmentasi)
Output: output/corpus_augmented_clean.csv  (data baru yang sudah bersih)
        output/validasi_sampel_manual.csv  (50 baris acak untuk dicek manual)
        output/validasi_dibuang.csv        (baris yang dibuang + alasannya)
"""

import pandas as pd
import re

INPUT_ASLI   = "output/corpus_paralel.csv"
INPUT_BARU   = "output/corpus_augmented_new.csv"
OUTPUT_CLEAN = "output/corpus_augmented_clean.csv"
OUTPUT_BUANG = "output/validasi_dibuang.csv"
OUTPUT_SAMPEL = "output/validasi_sampel_manual.csv"

RANDOM_STATE = 42
N_SAMPEL     = 100  # jumlah baris untuk dicek manual

# ─────────────────────────────────────────────────────────────
print("=" * 55)
print("VALIDASI DATA AUGMENTASI")
print("=" * 55)

df_asli = pd.read_csv(INPUT_ASLI)
df_baru = pd.read_csv(INPUT_BARU)

print(f"\nCorpus asli : {len(df_asli)} baris")
print(f"Data baru   : {len(df_baru)} baris")

buang = []  # kumpulkan baris yang dibuang + alasan

def tandai_buang(df_row, alasan):
    row = df_row.copy()
    row['alasan_dibuang'] = alasan
    return row

# ── CEK 1: Kolom kosong / NaN ────────────────────────────────
mask_nan = df_baru['palembang'].isna() | df_baru['indonesia'].isna() | \
           df_baru['palembang'].str.strip().eq('') | \
           df_baru['indonesia'].str.strip().eq('')

n_nan = mask_nan.sum()
print(f"\n[1] Kolom kosong / NaN          : {n_nan} baris")
for _, row in df_baru[mask_nan].iterrows():
    buang.append(tandai_buang(row, 'kolom kosong atau NaN'))

df_baru = df_baru[~mask_nan].copy()

# ── CEK 2: Duplikat internal (sesama data baru) ──────────────
mask_dup_internal = df_baru.duplicated(subset=['indonesia'], keep='first')
n_dup_internal = mask_dup_internal.sum()
print(f"[2] Duplikat internal           : {n_dup_internal} baris")
for _, row in df_baru[mask_dup_internal].iterrows():
    buang.append(tandai_buang(row, 'duplikat internal (sesama data baru)'))

df_baru = df_baru[~mask_dup_internal].copy()

# ── CEK 3: Duplikat dengan corpus asli ──────────────────────
existing_ind = set(df_asli['indonesia'].str.strip().str.lower().tolist())
mask_dup_asli = df_baru['indonesia'].str.strip().str.lower().isin(existing_ind)
n_dup_asli = mask_dup_asli.sum()
print(f"[3] Duplikat dengan corpus asli : {n_dup_asli} baris")
for _, row in df_baru[mask_dup_asli].iterrows():
    buang.append(tandai_buang(row, 'duplikat dengan corpus asli'))

df_baru = df_baru[~mask_dup_asli].copy()

# ── CEK 4: Variasi terlalu mirip dengan palembang asli ───────
# Cek berdasarkan pasangan palembang — ambil terjemahan aslinya
pal_to_ind = dict(zip(
    df_asli['palembang'].str.strip().str.lower(),
    df_asli['indonesia'].str.strip().str.lower()
))

def terlalu_mirip(row):
    pal   = str(row['palembang']).strip().lower()
    var   = str(row['indonesia']).strip().lower()
    asli  = pal_to_ind.get(pal, '')
    if not asli:
        return False
    # Hitung word overlap
    kata_asli = set(asli.split())
    kata_var  = set(var.split())
    if len(kata_asli) == 0:
        return False
    overlap = len(kata_asli & kata_var) / len(kata_asli)
    return overlap >= 0.90  # 90% kata sama = terlalu mirip

mask_mirip = df_baru.apply(terlalu_mirip, axis=1)
n_mirip = mask_mirip.sum()
print(f"[4] Variasi terlalu mirip (≥90%): {n_mirip} baris")
for _, row in df_baru[mask_mirip].iterrows():
    buang.append(tandai_buang(row, 'variasi terlalu mirip dengan asli (>=90% kata sama)'))

df_baru = df_baru[~mask_mirip].copy()

# ── CEK 5: Kalimat terlalu pendek ────────────────────────────
mask_pendek = df_baru['indonesia'].str.split().str.len() < 3
n_pendek = mask_pendek.sum()
print(f"[5] Kalimat terlalu pendek (<3) : {n_pendek} baris")
for _, row in df_baru[mask_pendek].iterrows():
    buang.append(tandai_buang(row, 'kalimat indonesia terlalu pendek (<3 kata)'))

df_baru = df_baru[~mask_pendek].copy()

# ── CEK 6: Masih ada karakter non-ASCII ──────────────────────
mask_nonascii = df_baru['indonesia'].str.contains(r'[^\x00-\x7F]', regex=True, na=False)
n_nonascii = mask_nonascii.sum()
print(f"[6] Karakter non-ASCII          : {n_nonascii} baris")
# Ini tidak dibuang, hanya dilaporkan — karena mungkin ada tanda baca unicode yang wajar

# ─────────────────────────────────────────────────────────────
print(f"\n{'─'*55}")
print(f"Total dibuang : {len(buang)} baris")
print(f"Sisa bersih   : {len(df_baru)} baris")

# ── Simpan hasil ─────────────────────────────────────────────
df_baru = df_baru.reset_index(drop=True)
df_baru.to_csv(OUTPUT_CLEAN, index=False)
print(f"\nData bersih disimpan ke  : {OUTPUT_CLEAN}")

if buang:
    df_buang = pd.DataFrame(buang)
    df_buang.to_csv(OUTPUT_BUANG, index=False)
    print(f"Data dibuang disimpan ke : {OUTPUT_BUANG}")

# ── Sampel untuk cek manual ──────────────────────────────────
n_sampel = min(N_SAMPEL, len(df_baru))
df_sampel = df_baru.sample(n=n_sampel, random_state=RANDOM_STATE)[['palembang', 'indonesia']].copy()

# Tambahkan kolom indonesia asli untuk perbandingan mudah
df_sampel['indonesia_asli'] = df_sampel['palembang'].str.strip().str.lower().map(pal_to_ind)
df_sampel = df_sampel[['palembang', 'indonesia_asli', 'indonesia']]
df_sampel.columns = ['palembang', 'indonesia_ASLI', 'indonesia_VARIASI']

df_sampel.to_csv(OUTPUT_SAMPEL, index=False)
print(f"Sampel manual disimpan ke: {OUTPUT_SAMPEL} ({n_sampel} baris)")

print(f"\n{'='*55}")
print(f"RINGKASAN AKHIR")
print(f"{'='*55}")
print(f"Data baru sebelum validasi : {len(pd.read_csv(INPUT_BARU))} baris")
print(f"Data baru setelah validasi : {len(df_baru)} baris")
print(f"Total dibuang              : {len(buang)} baris")
print(f"\nLangkah selanjutnya:")
print(f"1. Buka validasi_sampel_manual.csv — cek 100 baris sampel")
print(f"   Pastikan kolom indonesia_VARIASI maknanya sama dengan indonesia_ASLI")
print(f"2. Kalau sampel oke, lanjut merge:")
print(f"   df_asli  = pd.read_csv('output/corpus_paralel.csv')")
print(f"   df_baru  = pd.read_csv('output/corpus_augmented_clean.csv')")
print(f"   df_gabung = pd.concat([df_asli, df_baru], ignore_index=True)")
print(f"   df_gabung.to_csv('output/corpus_final.csv', index=False)")
print(f"   print(f'Total: {{len(df_gabung)}} baris')")

