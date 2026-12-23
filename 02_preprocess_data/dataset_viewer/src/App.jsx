import React, { useState, useEffect, useMemo } from "react";
import Papa from "papaparse";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  FileText,
  Download,
} from "lucide-react";

const DATASETS = [
  { id: "final", name: "Corpus Final (Gabungan)", file: "/corpus_final.csv" },
  {
    id: "original",
    name: "Corpus Original (Kamus)",
    file: "/corpus_original.csv",
  },
  {
    id: "augmented",
    name: "Corpus Augmentasi (Sinonim)",
    file: "/corpus_augmented.csv",
  },
];

const ITEMS_PER_PAGE = 50;

function App() {
  const [selectedDataset, setSelectedDataset] = useState(DATASETS[0]);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Load CSV data when dataset changes
  useEffect(() => {
    setLoading(true);
    setSearchQuery("");
    setCurrentPage(1);

    Papa.parse(selectedDataset.file, {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        // Filter out empty rows just in case
        const validData = results.data.filter(
          (row) => row.palembang && row.indonesia,
        );
        setData(validData);
        setLoading(false);
      },
      error: (error) => {
        console.error("Error loading CSV:", error);
        setLoading(false);
      },
    });
  }, [selectedDataset]);

  // Filter data based on search query
  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return data;
    const query = searchQuery.toLowerCase();
    return data.filter(
      (row) =>
        row.palembang?.toLowerCase().includes(query) ||
        row.indonesia?.toLowerCase().includes(query),
    );
  }, [data, searchQuery]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredData.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredData, currentPage]);

  // Handlers
  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1); // Reset to page 1 on search
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/logo-ampera.png"
              alt="Ampera Logo"
              className="w-10 h-10 object-contain"
            />
            <h1 className="text-lg hidden md:block lg:text-xl font-semibold text-gray-700 tracking-tight">
              Corpus NMT Palembang-Indonesia
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-slate-500 hidden sm:block">
              Pilih Dataset:
            </span>
            <select
              value={selectedDataset.id}
              onChange={(e) =>
                setSelectedDataset(
                  DATASETS.find((d) => d.id === e.target.value),
                )
              }
              className="bg-slate-100 border border-slate-300 text-slate-700 text-sm rounded-lg focus:ring-ampera focus:border-ampera block p-2 outline-none cursor-pointer"
            >
              {DATASETS.map((dataset) => (
                <option key={dataset.id} value={dataset.id}>
                  {dataset.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats & Search Bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div className="flex items-center gap-2 text-slate-600 bg-white px-4 py-2 rounded-lg shadow-sm border border-slate-200">
            <FileText size={20} className="text-ampera" />
            <span className="font-semibold">
              {filteredData.length.toLocaleString()}
            </span>{" "}
            baris data
          </div>

          <div className="relative w-full md:w-96">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search size={18} className="text-slate-400" />
            </div>
            <input
              type="text"
              className="bg-white border border-slate-300 text-slate-700 text-sm rounded-lg focus:ring-ampera focus:border-ampera block w-full pl-10 p-2.5 outline-none shadow-sm transition-all"
              placeholder="Cari kata Palembang atau Indonesia..."
              value={searchQuery}
              onChange={handleSearch}
            />
          </div>
        </div>

        {/* Table Container */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-600">
              <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-6 py-4 w-16 text-center">
                    No
                  </th>
                  <th scope="col" className="px-6 py-4 w-1/2">
                    Bahasa Palembang
                  </th>
                  <th scope="col" className="px-6 py-4 w-1/2">
                    Bahasa Indonesia
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan="3"
                      className="px-6 py-12 text-center text-slate-500"
                    >
                      <div className="flex justify-center items-center gap-2">
                        <div className="w-5 h-5 border-2 border-ampera border-t-transparent rounded-full animate-spin"></div>
                        Memuat data...
                      </div>
                    </td>
                  </tr>
                ) : paginatedData.length === 0 ? (
                  <tr>
                    <td
                      colSpan="3"
                      className="px-6 py-12 text-center text-slate-500"
                    >
                      Tidak ada data yang cocok dengan pencarian "{searchQuery}"
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((row, idx) => (
                    <tr
                      key={idx}
                      className="bg-white border-b border-slate-100 hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4 text-center font-medium text-slate-400">
                        {(currentPage - 1) * ITEMS_PER_PAGE + idx + 1}
                      </td>
                      <td className="px-6 py-4 text-slate-800 text-base">
                        {row.palembang}
                      </td>
                      <td className="px-6 py-4 text-slate-600 text-base">
                        {row.indonesia}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {!loading && totalPages > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between p-4 border-t border-slate-200 bg-slate-50 gap-4">
              <span className="text-sm text-slate-600">
                Menampilkan{" "}
                <span className="font-semibold text-slate-800">
                  {(currentPage - 1) * ITEMS_PER_PAGE + 1}
                </span>{" "}
                hingga{" "}
                <span className="font-semibold text-slate-800">
                  {Math.min(currentPage * ITEMS_PER_PAGE, filteredData.length)}
                </span>{" "}
                dari{" "}
                <span className="font-semibold text-slate-800">
                  {filteredData.length.toLocaleString()}
                </span>{" "}
                data
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="flex items-center justify-center p-2 rounded-lg border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>

                <span className="text-sm font-medium px-4 py-2 bg-white border border-slate-300 rounded-lg">
                  Hal {currentPage} / {totalPages}
                </span>

                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="flex items-center justify-center p-2 rounded-lg border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
