import React, { useState } from 'react';
import { searchPOIsByName, getAddressFromOSMTags, getPlaceTypeFromOSMTags } from '../services/overpassService';
import type { OSMPOI } from '../services/overpassService';

// Interface untuk props komponen
interface SearchPanelProps {
    onLocationChange: (lat: number, lon: number) => void;
    selectedPOI?: POIDetail | null;
    onPOISelect?: (poi: POIDetail | null) => void;
    onReportClick?: () => void;
    isAuthenticated?: boolean;
}

// Interface untuk POI dengan detail lengkap
interface POIDetail {
    id: string;
    name: string;
    type: string;
    address: string;
    lat: number;
    lon: number;
    osmData?: OSMPOI; // Data dari OpenStreetMap
    parking_status: {
        current_status: 'ada_tukang_parkir' | 'tidak_ada' | 'perlu_konfirmasi';
        confidence: number;
        total_reports: number;
        last_updated: string;
        recent_reports: Array<{
            user: string;
            status: 'ada_tukang_parkir' | 'tidak_ada';
            timestamp: string;
            verified: boolean;
        }>;
    };
    statistics: {
        ada_count: number;
        tidak_ada_count: number;
        total_reports: number;
        last_week_trend: 'naik' | 'turun' | 'stabil';
    };
}

// Komponen panel pencarian
const SearchPanel: React.FC<SearchPanelProps> = ({ 
    onLocationChange, 
    selectedPOI: propSelectedPOI, 
    onPOISelect, 
    onReportClick,
    isAuthenticated = false 
}) => {
    const [selectedStatus, setSelectedStatus] = useState<string>('tidak_ada');
    const [currentLocation, setCurrentLocation] = useState<{ lat: number; lon: number } | null>(null);
    const [selectedPOI, setSelectedPOI] = useState<POIDetail | null>(null);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [searchResults, setSearchResults] = useState<POIDetail[]>([]);
    const [isSearching, setIsSearching] = useState<boolean>(false);

    // Opsi status parkir sesuai guideline (tidak ada = positif, ada = negatif)
    const parkingStatusOptions = [
        { value: 'tidak_ada', label: 'Tidak Ada Tukang Parkir', icon: '✅', color: '#00B37E' },
        { value: 'ada_tukang_parkir', label: 'Ada Tukang Parkir', icon: '❌', color: '#EF4444' }
    ];

    // Data contoh POI dengan detail lengkap
    const mockPOIData: POIDetail[] = [
        {
            id: '1',
            name: 'Indomaret Gegerkalong',
            type: 'Supermarket',
            address: 'Jl. Gegerkalong Hilir No.123, Bandung',
            lat: -6.9075,
            lon: 107.6133,
            parking_status: {
                current_status: 'tidak_ada',
                confidence: 85,
                total_reports: 24,
                last_updated: '2 jam lalu',
                recent_reports: [
                    { user: 'Ahmad S.', status: 'tidak_ada', timestamp: '2 jam lalu', verified: true },
                    { user: 'Siti M.', status: 'tidak_ada', timestamp: '4 jam lalu', verified: true },
                    { user: 'Budi K.', status: 'ada_tukang_parkir', timestamp: '6 jam lalu', verified: false }
                ]
            },
            statistics: {
                ada_count: 6,
                tidak_ada_count: 18,
                total_reports: 24,
                last_week_trend: 'naik'
            }
        },
        {
            id: '2',
            name: 'Alfamart Pasteur',
            type: 'Supermarket',
            address: 'Jl. Pasteur No.45, Bandung',
            lat: -6.9178,
            lon: 107.6098,
            parking_status: {
                current_status: 'ada_tukang_parkir',
                confidence: 72,
                total_reports: 15,
                last_updated: '1 jam lalu',
                recent_reports: [
                    { user: 'Dedi R.', status: 'ada_tukang_parkir', timestamp: '1 jam lalu', verified: true },
                    { user: 'Maya S.', status: 'ada_tukang_parkir', timestamp: '3 jam lalu', verified: true }
                ]
            },
            statistics: {
                ada_count: 11,
                tidak_ada_count: 4,
                total_reports: 15,
                last_week_trend: 'turun'
            }
        },
        {
            id: '3',
            name: 'McDonald\'s Dago',
            type: 'Restaurant',
            address: 'Jl. Ir. H. Juanda No.67, Bandung',
            lat: -6.9069,
            lon: 107.6089,
            parking_status: {
                current_status: 'tidak_ada',
                confidence: 91,
                total_reports: 32,
                last_updated: '30 menit lalu',
                recent_reports: [
                    { user: 'Lisa P.', status: 'tidak_ada', timestamp: '30 menit lalu', verified: true },
                    { user: 'Rudi H.', status: 'tidak_ada', timestamp: '2 jam lalu', verified: true }
                ]
            },
            statistics: {
                ada_count: 4,
                tidak_ada_count: 28,
                total_reports: 32,
                last_week_trend: 'stabil'
            }
        }
    ];

    // Fungsi untuk mendapatkan lokasi saat ini
    const getCurrentLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;
                    setCurrentLocation({ lat, lon });
                    onLocationChange(lat, lon);
                },
                (error) => {
                    console.error('Error getting location:', error);
                    alert('Tidak dapat mengakses lokasi Anda. Pastikan izin lokasi diaktifkan.');
                }
            );
        } else {
            alert('Browser Anda tidak mendukung geolocation.');
        }
    };

    // Fungsi untuk submit laporan
    const handleSubmitReport = () => {
        if (selectedPOI) {
            alert(`Laporan berhasil dikirim untuk ${selectedPOI.name}`);
            // Simulasi update data
            const updatedPOI = {
                ...selectedPOI,
                parking_status: {
                    ...selectedPOI.parking_status,
                    current_status: selectedStatus as 'ada_tukang_parkir' | 'tidak_ada',
                    total_reports: selectedPOI.parking_status.total_reports + 1,
                    last_updated: 'Baru saja',
                    recent_reports: [
                        {
                            user: 'Anda',
                            status: selectedStatus as 'ada_tukang_parkir' | 'tidak_ada',
                            timestamp: 'Baru saja',
                            verified: false
                        },
                        ...selectedPOI.parking_status.recent_reports.slice(0, 3)
                    ]
                }
            };
            setSelectedPOI(updatedPOI);
        } else {
            alert('Silakan pilih lokasi terlebih dahulu');
        }
    };

    // Fungsi untuk mendapatkan icon berdasarkan jenis tempat - dinamis
    const getPlaceIcon = (type: string): string => {
        const typeLower = type.toLowerCase();

        // Makanan & Minuman
        if (typeLower.includes('restaurant') || typeLower.includes('food') || typeLower.includes('makan')) {
            return '🍽️';
        }
        if (typeLower.includes('cafe') || typeLower.includes('kopi') || typeLower.includes('coffee')) {
            return '☕';
        }

        // Belanja
        if (typeLower.includes('shop') || typeLower.includes('toko') || typeLower.includes('supermarket') ||
            typeLower.includes('mall') || typeLower.includes('market') || typeLower.includes('pasar')) {
            return '🏪';
        }

        // Indomaret dan Alfamart khusus
        if (typeLower.includes('indomaret')) {
            return '🏪';
        }
        if (typeLower.includes('alfamart')) {
            return '🏪';
        }

        // Keuangan
        if (typeLower.includes('bank') || typeLower.includes('atm') || typeLower.includes('finance')) {
            return '🏦';
        }

        // Kesehatan
        if (typeLower.includes('hospital') || typeLower.includes('clinic') || typeLower.includes('pharmacy') ||
            typeLower.includes('health') || typeLower.includes('medical') || typeLower.includes('apotek')) {
            return '🏥';
        }

        // Pendidikan
        if (typeLower.includes('school') || typeLower.includes('university') || typeLower.includes('education') ||
            typeLower.includes('sekolah') || typeLower.includes('perpus') || typeLower.includes('library')) {
            return '🎓';
        }

        // Pemerintahan & Layanan
        if (typeLower.includes('office') || typeLower.includes('government') || typeLower.includes('police') ||
            typeLower.includes('post') || typeLower.includes('kantor')) {
            return '🏢';
        }

        // Transportasi
        if (typeLower.includes('fuel') || typeLower.includes('gas') || typeLower.includes('spbu')) {
            return '⛽';
        }
        if (typeLower.includes('parking') || typeLower.includes('parkir')) {
            return '🅿️';
        }

        // Hiburan
        if (typeLower.includes('cinema') || typeLower.includes('theatre') || typeLower.includes('bioskop')) {
            return '🎬';
        }
        if (typeLower.includes('museum') || typeLower.includes('art')) {
            return '🏛️';
        }
        if (typeLower.includes('attraction') || typeLower.includes('tourism') || typeLower.includes('wisata')) {
            return '🎡';
        }

        // Akomodasi
        if (typeLower.includes('hotel') || typeLower.includes('hostel') || typeLower.includes('motel')) {
            return '🏨';
        }

        // Rekreasi
        if (typeLower.includes('park') || typeLower.includes('taman') || typeLower.includes('garden')) {
            return '🌳';
        }
        if (typeLower.includes('sport') || typeLower.includes('fitness') || typeLower.includes('olahraga')) {
            return '⚽';
        }
        if (typeLower.includes('beach') || typeLower.includes('marina') || typeLower.includes('water')) {
            return '🏖️';
        }

        // Ibadah
        if (typeLower.includes('worship') || typeLower.includes('church') || typeLower.includes('mosque') ||
            typeLower.includes('temple') || typeLower.includes('ibadah')) {
            return '🕌';
        }

        // Kerajinan & Manufaktur
        if (typeLower.includes('craft') || typeLower.includes('man_made') || typeLower.includes('factory')) {
            return '🏭';
        }

        // Olahraga
        if (typeLower.includes('sport') || typeLower.includes('stadium') || typeLower.includes('gym')) {
            return '⚽';
        }

        // Sejarah
        if (typeLower.includes('historic') || typeLower.includes('monument') || typeLower.includes('memorial')) {
            return '🏛️';
        }

        // Alam
        if (typeLower.includes('natural') || typeLower.includes('forest') || typeLower.includes('mountain')) {
            return '🌲';
        }

        // Bangunan
        if (typeLower.includes('building') || typeLower.includes('house') || typeLower.includes('residential')) {
            return '🏠';
        }

        // Jalan
        if (typeLower.includes('highway') || typeLower.includes('road') || typeLower.includes('street')) {
            return '🛣️';
        }

        // Lahan
        if (typeLower.includes('landuse') || typeLower.includes('farm') || typeLower.includes('residential')) {
            return '🌾';
        }

        // Air
        if (typeLower.includes('waterway') || typeLower.includes('river') || typeLower.includes('lake')) {
            return '🌊';
        }

        // Default
        return '📍';
    };

    // Fungsi untuk membuat data dummy tukang parkir
    const generateDummyParkingData = (): POIDetail['parking_status'] => {
        const statuses: ('ada_tukang_parkir' | 'tidak_ada')[] = ['ada_tukang_parkir', 'tidak_ada'];
        const currentStatus = statuses[Math.floor(Math.random() * statuses.length)];
        const confidence = Math.floor(Math.random() * 30) + 70; // 70-100%
        const totalReports = Math.floor(Math.random() * 50) + 10; // 10-60 laporan

        // Data statistik akan dibuat terpisah

        const recentReports = Array.from({ length: Math.min(5, totalReports) }, (_, i) => ({
            user: `User ${String.fromCharCode(65 + i)}.`,
            status: Math.random() > 0.5 ? 'ada_tukang_parkir' : 'tidak_ada' as 'ada_tukang_parkir' | 'tidak_ada',
            timestamp: `${i + 1} jam lalu`,
            verified: Math.random() > 0.3
        }));

        // Trend akan dibuat terpisah

        return {
            current_status: currentStatus,
            confidence,
            total_reports: totalReports,
            last_updated: `${Math.floor(Math.random() * 6) + 1} jam lalu`,
            recent_reports: recentReports
        };
    };

    // Fungsi untuk pencarian lokasi dari OpenStreetMap
    const handleSearch = async () => {
        if (!searchQuery.trim()) {
            setSearchResults([]);
            return;
        }

        setIsSearching(true);

        try {
            // Gunakan lokasi saat ini atau default Bandung
            const searchLat = currentLocation?.lat || -6.9;
            const searchLon = currentLocation?.lon || 107.6;

            console.log('Searching POIs from OpenStreetMap...');
            const osmPOIs = await searchPOIsByName(searchQuery, searchLat, searchLon, 5);

            // Konversi data OSM ke format POIDetail
            const convertedPOIs: POIDetail[] = osmPOIs.map((osmPOI) => {
                const parkingData = generateDummyParkingData();

                return {
                    id: `search_${osmPOI.id}`,
                    name: osmPOI.tags.name || 'Tempat Tanpa Nama',
                    type: getPlaceTypeFromOSMTags(osmPOI.tags),
                    address: getAddressFromOSMTags(osmPOI.tags),
                    lat: osmPOI.lat,
                    lon: osmPOI.lon,
                    osmData: osmPOI,
                    parking_status: parkingData,
                    statistics: {
                        ada_count: Math.floor(Math.random() * 30) + 5,
                        tidak_ada_count: Math.floor(Math.random() * 30) + 5,
                        total_reports: Math.floor(Math.random() * 50) + 10,
                        last_week_trend: ['naik', 'turun', 'stabil'][Math.floor(Math.random() * 3)] as 'naik' | 'turun' | 'stabil'
                    }
                };
            });

            console.log(`Found ${convertedPOIs.length} POIs for search: ${searchQuery}`);
            setSearchResults(convertedPOIs);

        } catch (error) {
            console.error('Error searching POIs:', error);

            // Fallback ke data mock jika API gagal
            console.log('Falling back to mock search...');
            const results = mockPOIData.filter(poi =>
                poi.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                poi.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
                poi.type.toLowerCase().includes(searchQuery.toLowerCase())
            );

            setSearchResults(results);
        } finally {
            setIsSearching(false);
        }
    };

    // Fungsi untuk memilih hasil pencarian
    const handleSearchResultSelect = (poi: POIDetail) => {
        setSelectedPOI(poi);
        setSelectedStatus(poi.parking_status.current_status);
        setSearchQuery('');
        setSearchResults([]);

        // Notify parent component
        if (onPOISelect) {
            onPOISelect(poi);
        }
    };

    // Fungsi untuk kembali ke mode pencarian
    const handleBackToSearch = () => {
        setSelectedPOI(null);
        setSearchQuery('');
        setSearchResults([]);

        // Notify parent component bahwa tidak ada POI yang dipilih
        if (onPOISelect) {
            onPOISelect(null);
        }
    };

    // Effect untuk update POI dari props
    React.useEffect(() => {
        if (propSelectedPOI) {
            setSelectedPOI(propSelectedPOI);
            setSelectedStatus(propSelectedPOI.parking_status.current_status);
        }
    }, [propSelectedPOI]);

    return (
        <div className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-slate-200 w-full h-full overflow-y-auto">
            {/* Search Mode */}
            {!selectedPOI ? (
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center space-x-2 mb-4">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                            <span className="text-white text-sm">🔍</span>
                        </div>
                        <h2 className="text-xl font-bold text-slate-800">
                            Cari Lokasi Parkir
                        </h2>
                    </div>

                    {/* Search Input */}
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-slate-700">
                                Nama Lokasi atau Alamat
                            </label>
                            <div className="flex space-x-2">
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Contoh: Indomaret, Alfamart, McDonald's..."
                                    className="flex-1 px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                />
                                <button
                                    onClick={handleSearch}
                                    disabled={isSearching}
                                    className="px-4 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 disabled:opacity-50"
                                >
                                    {isSearching ? '⏳' : '🔍'}
                                </button>
                            </div>
                        </div>

                        {/* Search Results */}
                        {searchResults.length > 0 && (
                            <div>
                                <h3 className="text-sm font-semibold text-slate-700 mb-3">
                                    Hasil Pencarian ({searchResults.length})
                                </h3>
                                <div className="space-y-2">
                                    {searchResults.map((poi) => (
                                        <div
                                            key={poi.id}
                                            onClick={() => handleSearchResultSelect(poi)}
                                            className="p-4 rounded-xl bg-gradient-to-r from-slate-50 to-blue-50 border border-slate-200 hover:shadow-md transition-all duration-200 cursor-pointer hover:scale-105"
                                        >
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
                                                    <span className="text-white text-sm">
                                                        {getPlaceIcon(poi.type)}
                                                    </span>
                                                </div>
                                                <div className="flex-1">
                                                    <h4 className="font-semibold text-slate-800">{poi.name}</h4>
                                                    <p className="text-sm text-slate-600">{poi.address}</p>
                                                    <div className="flex items-center space-x-2 mt-1">
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${poi.parking_status.current_status === 'tidak_ada'
                                                            ? 'bg-emerald-100 text-emerald-700'
                                                            : 'bg-red-100 text-red-700'
                                                            }`}>
                                                            {poi.parking_status.current_status === 'tidak_ada' ? '✅ Tidak Ada' : '❌ Ada'}
                                                        </span>
                                                        <span className="text-xs text-slate-500">
                                                            {poi.parking_status.confidence}% akurat
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* No Results */}
                        {searchQuery && searchResults.length === 0 && !isSearching && (
                            <div className="text-center py-8">
                                <div className="text-4xl mb-2">🔍</div>
                                <p className="text-slate-600">Tidak ditemukan lokasi yang sesuai</p>
                                <p className="text-sm text-slate-500 mt-1">Coba kata kunci lain</p>
                            </div>
                        )}

                        {/* Loading */}
                        {isSearching && (
                            <div className="text-center py-8">
                                <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                                <p className="text-slate-600">Mencari lokasi...</p>
                            </div>
                        )}

                        {/* Tips */}
                        {!searchQuery && searchResults.length === 0 && (
                            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200">
                                <h4 className="font-semibold text-blue-800 mb-2">💡 Tips Pencarian</h4>
                                <ul className="text-sm text-blue-700 space-y-1">
                                    <li>• Ketik nama toko: "Indomaret", "Alfamart"</li>
                                    <li>• Ketik jenis tempat: "supermarket", "restaurant"</li>
                                    <li>• Ketik nama jalan: "Gegerkalong", "Pasteur"</li>
                                    <li>• Atau klik marker di peta untuk melihat detail</li>
                                </ul>
                            </div>
                        )}
                    </div>

                    {/* Location Button */}
                    <div>
                        <button
                            onClick={getCurrentLocation}
                            className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
                        >
                            📍 Gunakan Lokasi Saya
                        </button>
                    </div>

                    {/* Info lokasi saat ini */}
                    {currentLocation && (
                        <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200">
                            <p className="text-sm text-emerald-800">
                                <strong>📍 Lokasi saat ini:</strong><br />
                                Lat: {currentLocation.lat.toFixed(6)}<br />
                                Lon: {currentLocation.lon.toFixed(6)}
                            </p>
                        </div>
                    )}
                </div>
            ) : (
                /* POI Detail Panel */
                <div>
                    {/* Back Button */}
                    <div className="mb-4">
                        <button
                            onClick={handleBackToSearch}
                            className="flex items-center space-x-2 px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-all duration-200"
                        >
                            <span>←</span>
                            <span className="text-sm font-medium">Kembali ke Pencarian</span>
                        </button>
                    </div>

                    <div className="mb-6">
                        {/* Header dengan nama dan jenis */}
                        <div className="flex items-center space-x-3 mb-4">
                            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                                <span className="text-white text-lg">
                                    {getPlaceIcon(selectedPOI.type)}
                                </span>
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">
                                    {selectedPOI.name}
                                </h2>
                                <p className="text-sm text-slate-600">{selectedPOI.type}</p>
                            </div>
                        </div>

                        {/* Alamat */}
                        <div className="bg-slate-50 p-4 rounded-xl mb-4">
                            <label className="block text-sm font-semibold mb-2 text-slate-700">
                                📍 Alamat
                            </label>
                            <p className="text-sm text-slate-600">{selectedPOI.address}</p>
                        </div>

                        {/* Status Tukang Parkir */}
                        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-4 rounded-xl mb-4 border border-emerald-200">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-lg font-semibold text-slate-800">Status Tukang Parkir</h3>
                                <div className="flex items-center space-x-2">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${selectedPOI.parking_status.current_status === 'tidak_ada'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-red-100 text-red-800'
                                        }`}>
                                        {selectedPOI.parking_status.current_status === 'tidak_ada' ? '✅ Tidak Ada' : '❌ Ada'}
                                    </span>
                                    <span className="text-xs text-slate-500">
                                        {selectedPOI.parking_status.confidence}% akurat
                                    </span>
                                </div>
                            </div>

                            {/* Statistik */}
                            <div className="grid grid-cols-2 gap-3 mb-3">
                                <div className="bg-white/60 p-3 rounded-lg">
                                    <div className="text-2xl font-bold text-emerald-600">{selectedPOI.statistics.tidak_ada_count}</div>
                                    <div className="text-xs text-slate-600">Laporan "Tidak Ada"</div>
                                </div>
                                <div className="bg-white/60 p-3 rounded-lg">
                                    <div className="text-2xl font-bold text-red-600">{selectedPOI.statistics.ada_count}</div>
                                    <div className="text-xs text-slate-600">Laporan "Ada"</div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between text-xs text-slate-600">
                                <span>Total: {selectedPOI.statistics.total_reports} laporan</span>
                                <span>Terakhir: {selectedPOI.parking_status.last_updated}</span>
                            </div>
                        </div>

                        {/* Trend */}
                        <div className="bg-blue-50 p-3 rounded-xl mb-4 border border-blue-200">
                            <div className="flex items-center space-x-2">
                                <span className="text-blue-600">
                                    {selectedPOI.statistics.last_week_trend === 'naik' ? '📈' :
                                        selectedPOI.statistics.last_week_trend === 'turun' ? '📉' : '📊'}
                                </span>
                                <span className="text-sm text-blue-800">
                                    Trend minggu ini: {selectedPOI.statistics.last_week_trend}
                                </span>
                            </div>
                        </div>

                        {/* Laporan Terbaru */}
                        <div className="mb-4">
                            <h4 className="text-sm font-semibold text-slate-700 mb-3">Laporan Terbaru</h4>
                            <div className="space-y-2">
                                {selectedPOI.parking_status.recent_reports.slice(0, 3).map((report, index) => (
                                    <div key={index} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                                        <div className="flex items-center space-x-2">
                                            <span className={`text-xs px-2 py-1 rounded-full ${report.status === 'tidak_ada'
                                                ? 'bg-emerald-100 text-emerald-700'
                                                : 'bg-red-100 text-red-700'
                                                }`}>
                                                {report.status === 'tidak_ada' ? '✅' : '❌'}
                                            </span>
                                            <span className="text-sm text-slate-700">{report.user}</span>
                                            {report.verified && <span className="text-xs text-blue-600">✓</span>}
                                        </div>
                                        <span className="text-xs text-slate-500">{report.timestamp}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Report Section */}
                    <div className="mb-6">
                        <div className="flex items-center space-x-2 mb-4">
                            <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                                <span className="text-white text-sm">📝</span>
                            </div>
                            <h3 className="text-lg font-semibold text-slate-800">
                                Laporkan Status Saat Ini
                            </h3>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold mb-3 text-slate-700">
                                    Status Tukang Parkir
                                </label>
                                <div className="space-y-2">
                                    {parkingStatusOptions.map((option) => (
                                        <button
                                            key={option.value}
                                            onClick={() => setSelectedStatus(option.value)}
                                            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 hover:scale-105 ${selectedStatus === option.value
                                                ? 'shadow-lg transform scale-105'
                                                : 'hover:shadow-md'
                                                }`}
                                            style={{
                                                backgroundColor: selectedStatus === option.value ? option.color : 'white',
                                                color: selectedStatus === option.value ? 'white' : '#374151',
                                                borderColor: selectedStatus === option.value ? option.color : '#E5E7EB',
                                                borderWidth: selectedStatus === option.value ? '2px' : '1px'
                                            }}
                                        >
                                            <span className="text-lg">{option.icon}</span>
                                            <span>{option.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <button
                                onClick={() => {
                                    if (onReportClick) {
                                        onReportClick();
                                    } else {
                                        handleSubmitReport();
                                    }
                                }}
                                className={`w-full px-4 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 ${
                                    isAuthenticated 
                                        ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white' 
                                        : 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white'
                                }`}
                            >
                                {isAuthenticated ? '📤 Kirim Laporan' : '🔒 Masuk untuk Melaporkan'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SearchPanel;