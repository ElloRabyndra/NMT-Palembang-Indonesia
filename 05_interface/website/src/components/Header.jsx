export default function Header({ models, selectedModel, setSelectedModel }) {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex flex-col sm:flex-row items-center justify-between shadow-sm sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <img src="/logo-ampera.png" alt="Ampera Logo" className="w-10 h-10 object-contain" />
        <h1 className="text-xl font-semibold text-gray-700 tracking-tight">
          NMT Palembang-Indonesia
        </h1>
      </div>

      <div className="mt-4 sm:mt-0 flex flex-col sm:flex-row items-start sm:items-center gap-1 sm:gap-2 text-sm text-gray-600 w-full sm:w-auto">
        <span className="font-medium sm:font-normal">Model:</span>
        <select
          value={selectedModel}
          onChange={(e) => setSelectedModel(e.target.value)}
          className="bg-gray-50 border border-gray-300 rounded-md px-3 py-2 sm:py-1.5 focus:outline-none focus:ring-2 focus:ring-ampera focus:border-transparent w-full sm:w-auto sm:min-w-[250px] max-w-full truncate shadow-sm sm:shadow-none"
        >
          {models.length > 0 ? (
            models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))
          ) : (
            <option value="exp04">Memuat model...</option>
          )}
        </select>
      </div>
    </header>
  );
}
