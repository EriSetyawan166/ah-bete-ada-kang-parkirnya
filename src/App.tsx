import { useState } from 'react';
import MapComponent from './components/MapComponent';
import SearchPanel from './components/SearchPanel';
import './App.css';

function App() {
  // State untuk mengelola lokasi
  const [mapCenter, setMapCenter] = useState<[number, number]>([-6.9, 107.6]); // Sesuai guideline
  const [mapZoom, setMapZoom] = useState(14); // Sesuai guideline
  const [selectedParkingSpot, setSelectedParkingSpot] = useState<any>(null);

  // Handler untuk perubahan lokasi
  const handleLocationChange = (lat: number, lon: number) => {
    setMapCenter([lat, lon]);
    setMapZoom(15); // Zoom lebih dekat saat menggunakan lokasi saat ini
  };

  // Handler untuk pemilihan POI
  const handlePOISelect = (poi: any) => {
    setSelectedParkingSpot(poi);
    // Tidak mengubah zoom atau center peta saat marker diklik
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-lg border-b border-slate-200">
        <div className="w-full px-4 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">P</span>
              </div>
              <div>
                <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  Ah Bete Ada Kang Parkirnya
                </h1>
                <p className="text-sm text-slate-600 hidden sm:block">
                  Lihat dan laporkan keberadaan tukang parkir liar di sekitar kamu
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                className="px-4 py-2 rounded-lg border-2 border-emerald-500 text-emerald-600 font-medium hover:bg-emerald-50 transition-all duration-200 hover:scale-105"
              >
                Masuk
              </button>
              <button
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
              >
                Daftar
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[calc(100vh-200px)]">
          {/* Search Panel */}
          <div className="lg:col-span-4 xl:col-span-3">
            <div className="sticky top-6">
              <SearchPanel
                onLocationChange={handleLocationChange}
                selectedPOI={selectedParkingSpot}
                onPOISelect={handlePOISelect}
              />
            </div>
          </div>

          {/* Map */}
          <div className="lg:col-span-8 xl:col-span-9">
            <div className="h-full rounded-2xl shadow-2xl overflow-hidden border border-slate-200 bg-white">
              <MapComponent
                center={mapCenter}
                zoom={mapZoom}
                onPOISelect={handlePOISelect}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-sm border-t border-slate-200 mt-auto">
        <div className="w-full px-4 py-4">
          <div className="text-center">
            <p className="text-sm text-slate-600">
              © 2025 Ah Bete Ada Kang Parkirnya. Semua hak dilindungi.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Dibuat dengan ❤️ untuk komunitas Indonesia
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
