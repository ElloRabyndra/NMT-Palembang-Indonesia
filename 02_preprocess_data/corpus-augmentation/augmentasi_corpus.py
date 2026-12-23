"""
augmentasi_corpus.py
====================
Menghasilkan variasi terjemahan Bahasa Indonesia dari corpus paralel
Palembang-Indonesia. 

Cara pakai:
    pip install groq pandas
    $env:GROQ_API_KEY="gsk_..."    <- di PowerShell
    python augmentasi_corpus.py

Kalau kena limit di tengah jalan:
    - Stop script (Ctrl+C)
    - Tunggu sampai besok (quota reset 24 jam)
    - Ubah START_FROM_BATCH di bawah ke nomor batch terakhir yang BERHASIL
    - Jalankan lagi
"""

import os
import re
import json
import time
import pandas as pd
from groq import Groq

# ═══════════════════════════════════════════════════════════════
# KONFIGURASI — ubah di sini kalau mau resume atau atur ulang
# ═══════════════════════════════════════════════════════════════

INPUT_PATH      = "output/corpus_paralel.csv"
OUTPUT_PATH     = "output/corpus_augmented_new.csv"
TARGET_NEW_ROWS = 4500
BATCH_SIZE      = 20
MAX_IND_WORDS   = 15
MIN_IND_WORDS   = 4
RANDOM_STATE    = 42
DELAY_SECONDS   = 2.5

# UBAH INI KALAU KENA LIMIT DI TENGAH JALAN
# Isi dengan nomor batch terakhir yang BERHASIL (bukan yang error)
# Contoh: kalau batch 1-62 berhasil dan 63 mulai error, isi 62
# Kalau mau mulai dari awal, isi 0
START_FROM_BATCH = 188

# ═══════════════════════════════════════════════════════════════

GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")
if not GROQ_API_KEY:
    raise ValueError(
        "GROQ_API_KEY belum di-set!\n"
        "Jalankan dulu di PowerShell:\n"
        "  $env:GROQ_API_KEY=\"gsk_...\""
    )

client = Groq(api_key=GROQ_API_KEY)


def buat_prompt(batch):
    kalimat_list = ""
    for i, item in enumerate(batch, 1):
        kalimat_list += f"{i}. [{item['indonesia']}]\n"

    return f"""Kamu adalah pakar Bahasa Indonesia. Tugasmu membuat SATU variasi parafrase untuk setiap kalimat Bahasa Indonesia di bawah ini.

Aturan KETAT:
- Makna harus SAMA PERSIS dengan kalimat asli
- Gunakan sinonim, susunan kata berbeda, atau ungkapan berbeda, asal maknanya identik
- Tetap natural dan baku seperti Bahasa Indonesia sehari-hari
- Jangan tambah atau kurangi informasi
- Jangan ubah nama orang, tempat, atau istilah khusus
- Output hanya JSON array murni, tanpa markdown, tanpa teks lain apapun

Kalimat yang perlu divariasi:
{kalimat_list}
Output JSON (harus persis format ini):
[
  {{"asli": "kalimat asli 1", "variasi": "variasi kalimat 1"}},
  {{"asli": "kalimat asli 2", "variasi": "variasi kalimat 2"}}
]"""


def parse_response(text):
    text = re.sub(r'```json|```', '', text).strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass
    match = re.search(r'\[.*\]', text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group())
        except json.JSONDecodeError:
            pass
    return []


def proses_batch(batch):
    prompt = buat_prompt(batch)
    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=2000,
        )
        return parse_response(response.choices[0].message.content)
    except Exception as e:
        print(f"  [ERROR] {e}")
        return []


def main():
    # Load corpus asli
    df = pd.read_csv(INPUT_PATH)
    print(f"Corpus asli: {len(df)} baris")

    # Siapkan kandidat dengan urutan yang sama persis (RANDOM_STATE sama)
    df['ind_words'] = df['indonesia'].str.split().str.len()
    kandidat = df[df['ind_words'].between(MIN_IND_WORDS, MAX_IND_WORDS)].copy()
    kandidat = kandidat.sample(frac=1, random_state=RANDOM_STATE).reset_index(drop=True)
    n_needed = min(TARGET_NEW_ROWS, len(kandidat))
    kandidat = kandidat.head(n_needed)

    total_batches = (n_needed + BATCH_SIZE - 1) // BATCH_SIZE

    # Load hasil yang sudah ada kalau resume
    existing_ind = set(df['indonesia'].str.strip().str.lower().tolist())
    hasil_baru = []

    if START_FROM_BATCH > 0 and os.path.exists(OUTPUT_PATH):
        df_existing = pd.read_csv(OUTPUT_PATH)
        hasil_baru = df_existing.to_dict('records')
        for row in hasil_baru:
            existing_ind.add(str(row['indonesia']).strip().lower())
        print(f"Resume dari batch {START_FROM_BATCH + 1} — sudah ada {len(hasil_baru)} baris tersimpan")
    else:
        print(f"Mulai dari awal")

    estimasi_batch_sisa = total_batches - START_FROM_BATCH
    estimasi_menit = round(estimasi_batch_sisa * DELAY_SECONDS / 60, 1)
    print(f"Sisa batch: {estimasi_batch_sisa} dari {total_batches} total")
    print(f"Estimasi waktu: ~{estimasi_menit} menit\n")

    for batch_idx in range(START_FROM_BATCH, total_batches):
        start       = batch_idx * BATCH_SIZE
        end         = min(start + BATCH_SIZE, n_needed)
        batch_df    = kandidat.iloc[start:end]
        batch_items = batch_df[['palembang', 'indonesia', 'kata_entri', 'halaman', 'status']].to_dict('records')

        print(f"Batch {batch_idx+1}/{total_batches} ({len(batch_items)} kalimat)...", end=" ", flush=True)

        hasil = proses_batch(batch_items)

        n_ok = 0
        for item in batch_items:
            ind_asli = item['indonesia']
            variasi  = None
            for h in hasil:
                if isinstance(h, dict) and h.get('asli', '').strip().lower() == ind_asli.strip().lower():
                    variasi = h.get('variasi', '').strip()
                    break

            if variasi and variasi.lower() != ind_asli.lower() and variasi.lower() not in existing_ind:
                hasil_baru.append({
                    'palembang' : item['palembang'],
                    'indonesia' : variasi,
                    'kata_entri': item['kata_entri'],
                    'halaman'   : item['halaman'],
                    'status'    : 'augmented'
                })
                existing_ind.add(variasi.lower())
                n_ok += 1

        print(f"-> {n_ok} variasi valid")

        if (batch_idx + 1) % 5 == 0 or batch_idx == total_batches - 1:
            pd.DataFrame(hasil_baru).to_csv(OUTPUT_PATH, index=False)
            print(f"   Tersimpan: {len(hasil_baru)} baris baru sejauh ini")

        time.sleep(DELAY_SECONDS)

    df_final = pd.DataFrame(hasil_baru)
    df_final.to_csv(OUTPUT_PATH, index=False)

    print(f"\n{'='*50}")
    print(f"SELESAI")
    print(f"Total baris baru : {len(df_final)}")
    print(f"Disimpan ke      : {OUTPUT_PATH}")
    print(f"\nUntuk merge dengan corpus asli:")
    print(f"  import pandas as pd")
    print(f"  df_asli   = pd.read_csv('output/corpus_paralel.csv')")
    print(f"  df_baru   = pd.read_csv('output/corpus_augmented_new.csv')")
    print(f"  df_gabung = pd.concat([df_asli, df_baru], ignore_index=True)")
    print(f"  df_gabung.to_csv('output/corpus_final.csv', index=False)")
    print(f"  print(f'Total corpus final: {{len(df_gabung)}} baris')")


if __name__ == "__main__":
    main()
