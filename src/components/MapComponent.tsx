import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { fetchPOIsFromOverpass, getAddressFromOSMTags, getPlaceTypeFromOSMTags } from '../services/overpassService';
import type { OSMPOI } from '../services/overpassService';

// Fix untuk default markers di Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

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

// Interface untuk props komponen
interface MapComponentProps {
    center: [number, number];
    zoom: number;
    onPOISelect?: (poi: POIDetail | null) => void;
}

// Komponen untuk mengatur view peta dan mendeteksi perubahan
const MapController: React.FC<{
    center: [number, number];
    zoom: number;
    onMapChange?: (lat: number, lon: number, zoom: number) => void;
}> = ({ center, zoom, onMapChange }) => {
    const map = useMap();

    useEffect(() => {
        // Smooth animation saat berpindah lokasi
        map.flyTo(center, zoom, {
            duration: 1.5, // 1.5 detik animasi
            easeLinearity: 0.1
        });
    }, [map, center, zoom]);

    useEffect(() => {
        // Event listener untuk perubahan map
        const handleMoveEnd = () => {
            const mapCenter = map.getCenter();
            const mapZoom = map.getZoom();

            if (onMapChange) {
                onMapChange(mapCenter.lat, mapCenter.lng, mapZoom);
            }
        };

        // Tambahkan event listener
        map.on('moveend', handleMoveEnd);
        map.on('zoomend', handleMoveEnd);

        // Cleanup
        return () => {
            map.off('moveend', handleMoveEnd);
            map.off('zoomend', handleMoveEnd);
        };
    }, [map, onMapChange]);

    return null;
};

// Komponen utama peta
const MapComponent: React.FC<MapComponentProps> = ({
    center = [-6.9, 107.6], // Sesuai guideline
    zoom = 14,
    onPOISelect
}) => {
    const [pois, setPois] = useState<POIDetail[]>([]);
    const [loading, setLoading] = useState(false);
    const [currentMapCenter, setCurrentMapCenter] = useState<[number, number]>(center);
    const [currentMapZoom, setCurrentMapZoom] = useState<number>(zoom);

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

    // Fungsi untuk membuat marker icon berdasarkan status (tidak ada = hijau, ada = merah)
    const createMarkerIcon = (status: string) => {
        const color = status === 'tidak_ada' ? '#00B37E' :
            status === 'ada_tukang_parkir' ? '#EF4444' : '#38BDF8';

        return L.divIcon({
            className: 'custom-marker',
            html: `<div style="background-color: ${color}; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });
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

    // Handler untuk perubahan map
    const handleMapChange = (lat: number, lon: number, mapZoom: number) => {
        setCurrentMapCenter([lat, lon]);
        setCurrentMapZoom(mapZoom);
    };

    // Fungsi untuk memuat data POI dari OpenStreetMap berdasarkan bounding box dengan akumulasi
    const loadPOIs = async () => {
        setLoading(true);

        try {
            console.log('Loading POIs from OpenStreetMap...');

            // Hitung bounding box berdasarkan zoom level
            let latDelta: number, lonDelta: number;

            if (currentMapZoom >= 18) {
                latDelta = 0.002; // Sangat kecil untuk zoom tinggi
                lonDelta = 0.002;
            } else if (currentMapZoom >= 16) {
                latDelta = 0.005; // Kecil untuk zoom tinggi
                lonDelta = 0.005;
            } else if (currentMapZoom >= 14) {
                latDelta = 0.01; // Sedang untuk zoom normal
                lonDelta = 0.01;
            } else if (currentMapZoom >= 12) {
                latDelta = 0.02; // Besar untuk zoom rendah
                lonDelta = 0.02;
            } else if (currentMapZoom >= 10) {
                latDelta = 0.05; // Sangat besar untuk zoom sangat rendah
                lonDelta = 0.05;
            } else {
                latDelta = 0.1; // Maksimal untuk zoom terendah
                lonDelta = 0.1;
            }

            const south = currentMapCenter[0] - latDelta;
            const west = currentMapCenter[1] - lonDelta;
            const north = currentMapCenter[0] + latDelta;
            const east = currentMapCenter[1] + lonDelta;

            const osmPOIs = await fetchPOIsFromOverpass(south, west, north, east, currentMapZoom);

            // Konversi data OSM ke format POIDetail
            const convertedPOIs: POIDetail[] = osmPOIs.map((osmPOI) => {
                const parkingData = generateDummyParkingData();

                return {
                    id: `osm_${osmPOI.id}`,
                    name: osmPOI.tags?.name || `Tempat ${osmPOI.id}`,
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

            console.log(`Converted ${convertedPOIs.length} POIs from OSM`);

            // Akumulasi POI: tambahkan POI baru ke yang sudah ada, hindari duplikasi
            setPois(prevPois => {
                const existingIds = new Set(prevPois.map(poi => poi.id));
                const newPOIs = convertedPOIs.filter(poi => !existingIds.has(poi.id));

                console.log(`Adding ${newPOIs.length} new POIs to existing ${prevPois.length} POIs`);
                return [...prevPois, ...newPOIs];
            });

        } catch (error) {
            console.error('Error loading POIs:', error);

            // Fallback ke data mock jika API gagal
            console.log('Falling back to mock data...');
            const mockPOIs: POIDetail[] = [
                {
                    id: 'mock_1',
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
                    id: 'mock_2',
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
                    id: 'mock_3',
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

            console.log('Mock POIs loaded:', mockPOIs.length);
            setPois(mockPOIs);
        } finally {
            setLoading(false);
        }
    };

    // Fungsi untuk membersihkan POI yang terlalu jauh dari viewport
    const cleanupDistantPOIs = () => {
        const maxDistance = 0.1; // Maksimal jarak dari viewport (derajat)

        setPois(prevPois => {
            const filteredPOIs = prevPois.filter(poi => {
                const latDiff = Math.abs(poi.lat - currentMapCenter[0]);
                const lonDiff = Math.abs(poi.lon - currentMapCenter[1]);
                return latDiff <= maxDistance && lonDiff <= maxDistance;
            });

            if (filteredPOIs.length !== prevPois.length) {
                console.log(`Cleaned up ${prevPois.length - filteredPOIs.length} distant POIs`);
            }

            return filteredPOIs;
        });
    };

    // Effect untuk memuat data POI saat center atau zoom berubah (dengan debounce)
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            loadPOIs();
        }, 1000); // Debounce 1 detik untuk menghindari terlalu banyak request

        return () => clearTimeout(timeoutId);
    }, [currentMapCenter[0], currentMapCenter[1], currentMapZoom]); // Re-load POIs saat lat/lon atau zoom berubah

    // Effect untuk membersihkan POI yang terlalu jauh saat zoom berubah
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            cleanupDistantPOIs();
        }, 2000); // Debounce 2 detik untuk cleanup

        return () => clearTimeout(timeoutId);
    }, [currentMapCenter[0], currentMapCenter[1], currentMapZoom]);

    // Effect untuk update state saat props berubah
    useEffect(() => {
        setCurrentMapCenter(center);
        setCurrentMapZoom(zoom);
    }, [center, zoom]);

    return (
        <div className="relative w-full h-full">
            <MapContainer
                center={center}
                zoom={zoom}
                style={{ height: '100%', width: '100%' }}
                className="z-0"
            >
                <MapController center={center} zoom={zoom} onMapChange={handleMapChange} />

                {/* Tile layer menggunakan OpenStreetMap */}
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Marker untuk setiap POI */}
                {pois.map((poi) => (
                    <Marker
                        key={poi.id}
                        position={[poi.lat, poi.lon]}
                        icon={createMarkerIcon(poi.parking_status.current_status)}
                        eventHandlers={{
                            click: () => {
                                if (onPOISelect) {
                                    onPOISelect(poi);
                                }
                            }
                        }}
                    >
                        <Popup>
                            <div className="p-3">
                                <div className="flex items-center space-x-2 mb-2">
                                    <span className="text-lg">
                                        {getPlaceIcon(poi.type)}
                                    </span>
                                    <h3 className="font-bold text-lg">{poi.name}</h3>
                                </div>
                                <p className="text-sm text-gray-600 mb-3">{poi.address}</p>
                                <div className="flex items-center justify-between mb-2">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${poi.parking_status.current_status === 'tidak_ada'
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-red-100 text-red-800'
                                        }`}>
                                        {poi.parking_status.current_status === 'tidak_ada' ? '✅ Tidak Ada Tukang Parkir' : '❌ Ada Tukang Parkir'}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                        {poi.parking_status.confidence}% akurat
                                    </span>
                                </div>
                                <div className="text-xs text-gray-400">
                                    {poi.statistics.total_reports} laporan • Terakhir: {poi.parking_status.last_updated}
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>

            {/* Loading indicator */}
            {loading && (
                <div className="absolute top-4 left-4 bg-white p-3 rounded-lg shadow-lg z-10">
                    <div className="flex items-center space-x-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                        <span className="text-sm">Memuat data dari OpenStreetMap...</span>
                    </div>
                </div>
            )}


            {/* POI count */}
            {pois.length > 0 && (
                <div className="absolute top-4 right-4 bg-white p-3 rounded-lg shadow-lg z-10">
                    <span className="text-sm font-medium">
                        Ditemukan {pois.length} lokasi
                    </span>
                </div>
            )}
        </div>
    );
};

export default MapComponent;
