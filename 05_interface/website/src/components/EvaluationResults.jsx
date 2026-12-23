export default function EvaluationResults({ results, resetUpload }) {
  return (
    <div className="mt-6 space-y-6">
      {/* Overall Scores */}
      <div className="flex flex-col items-center gap-2">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
          Hasil Evaluasi
        </p>
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 w-full max-w-md flex items-center justify-around gap-6">
          <div className="text-center">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1">
              Corpus BLEU
            </p>
            <p className="text-3xl font-light text-gray-800">
              {results.corpus_bleu}
            </p>
          </div>
          <div className="w-px h-12 bg-gray-200"></div>
          <div className="text-center">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1">
              BERTScore F1
            </p>
            <p className="text-3xl font-light text-gray-800">
              {results.bertscore_f1}
            </p>
          </div>
        </div>
      </div>

      {/* Per-sentence Results Table */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
            Hasil Per Kalimat
          </h3>
        </div>
        <div className="max-h-[500px] overflow-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 sticky top-0 z-10 shadow-sm">
              <tr className="text-left text-gray-500 uppercase text-xs tracking-wider">
                <th className="px-4 py-3 w-12 whitespace-nowrap">No</th>
                <th className="px-4 py-3 min-w-[250px]">Sumber</th>
                <th className="px-4 py-3 min-w-[250px]">Referensi</th>
                <th className="px-4 py-3 min-w-[250px]">Prediksi</th>
                <th className="px-4 py-3 text-right w-24 whitespace-nowrap">BLEU</th>
                <th className="px-4 py-3 text-right w-24 whitespace-nowrap">F1</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {results.details.map((row, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-400 whitespace-nowrap">{i + 1}</td>
                  <td className="px-4 py-3 text-gray-700 leading-relaxed">{row.source}</td>
                  <td className="px-4 py-3 text-gray-700 leading-relaxed">{row.reference}</td>
                  <td className="px-4 py-3 text-gray-700 leading-relaxed">{row.prediction}</td>
                  <td className="px-4 py-3 text-right font-mono text-gray-600 whitespace-nowrap">
                    {row.sentence_bleu}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-gray-600 whitespace-nowrap">
                    {row.bertscore_f1}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Evaluate Again */}
      <div className="flex justify-center">
        <button
          onClick={resetUpload}
          className="text-gray-400 hover:text-ampera transition-colors text-sm font-medium"
        >
          Evaluasi Ulang
        </button>
      </div>
    </div>
  );
}
