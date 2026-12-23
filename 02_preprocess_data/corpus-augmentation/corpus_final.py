import pandas as pd
import os

def merge_corpus(path_asli, path_baru, path_output):
    # 1. Load dataset
    if not os.path.exists(path_asli) or not os.path.exists(path_baru):
        print("Error: Salah satu file input tidak ditemukan.")
        return

    print("Memuat data...")
    df_asli = pd.read_csv(path_asli)
    df_baru = pd.read_csv(path_baru)

    print(f"Jumlah data asli: {len(df_asli)}")
    print(f"Jumlah data augmented: {len(df_baru)}")

    # 2. Penggabungan (Concatenation)
    # ignore_index=True untuk mereset index agar berurutan dari 0
    df_gabung = pd.concat([df_asli, df_baru], ignore_index=True)

    # 3. Opsional: Cek Duplikat
    # Penting dalam NMT agar model tidak overfit pada pasangan kalimat yang sama
    initial_count = len(df_gabung)
    df_gabung = df_gabung.drop_duplicates().reset_index(drop=True)
    
    final_count = len(df_gabung)
    if initial_count > final_count:
        print(f"Ditemukan dan dihapus {initial_count - final_count} baris duplikat.")

    # 4. Simpan ke CSV
    try:
        df_gabung.to_csv(path_output, index=False)
        print("-" * 30)
        print(f"Berhasil! Corpus final disimpan di: {path_output}")
        print(f"Total baris akhir: {final_count}")
        print("-" * 30)
    except Exception as e:
        print(f"Gagal menyimpan file: {e}")

if __name__ == "__main__":
    # Konfigurasi path sesuai output sebelumnya
    PATH_ASLI = 'output/corpus_paralel.csv'
    PATH_BARU = 'output/corpus_augmented_clean.csv'
    PATH_FINAL = 'output/corpus_final.csv'

    # Jalankan proses merge
    merge_corpus(PATH_ASLI, PATH_BARU, PATH_FINAL)