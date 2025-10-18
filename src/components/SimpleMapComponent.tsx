import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getElementDetails, type ElementDetails } from '../services/elementService';

// Fix untuk default markers di Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Interface untuk lokasi yang diklik dengan data parkir
interface ClickedLocation extends ElementDetails {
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
interface SimpleMapComponentProps {
    center: [number, number];
    zoom: number;
    onLocationSelect?: (location: ClickedLocation | null) => void;
    onMapClick?: (lat: number, lon: number) => void;
}

// Komponen untuk mengatur view peta dan mendeteksi klik
const MapController: React.FC<{
    center: [number, number];
    zoom: number;
    onMapClick?: (lat: number, lon: number) => void;
}> = ({ center, zoom, onMapClick }) => {
    const map = useMap();

    React.useEffect(() => {
        // Smooth animation saat berpindah lokasi
        map.flyTo(center, zoom, {
            duration: 1.5,
            easeLinearity: 0.1
        });
    }, [map, center, zoom]);

    React.useEffect(() => {
        // Event listener untuk klik pada peta
        const handleMapClick = (e: L.LeafletMouseEvent) => {
            if (onMapClick) {
                onMapClick(e.latlng.lat, e.latlng.lng);
            }
        };

        // Tambahkan event listener
        map.on('click', handleMapClick);

        // Cleanup
        return () => {
            map.off('click', handleMapClick);
        };
    }, [map, onMapClick]);

    return null;
};

// Komponen utama peta yang disederhanakan
const SimpleMapComponent: React.FC<SimpleMapComponentProps> = ({
    center = [-6.9, 107.6],
    zoom = 14,
    onLocationSelect,
    onMapClick
}) => {
    const [clickedLocation, setClickedLocation] = useState<ClickedLocation | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Fungsi untuk membuat data dummy tukang parkir
    const generateDummyParkingData = (): ClickedLocation['parking_status'] => {
        const statuses: ('ada_tukang_parkir' | 'tidak_ada')[] = ['ada_tukang_parkir', 'tidak_ada'];
        const currentStatus = statuses[Math.floor(Math.random() * statuses.length)];
        const confidence = Math.floor(Math.random() * 30) + 70; // 70-100%
        const totalReports = Math.floor(Math.random() * 20) + 5; // 5-25 laporan

        const recentReports = Array.from({ length: Math.min(3, totalReports) }, (_, i) => ({
            user: `User ${String.fromCharCode(65 + i)}.`,
            status: Math.random() > 0.5 ? 'ada_tukang_parkir' : 'tidak_ada' as 'ada_tukang_parkir' | 'tidak_ada',
            timestamp: `${i + 1} jam lalu`,
            verified: Math.random() > 0.3
        }));

        return {
            current_status: currentStatus,
            confidence,
            total_reports: totalReports,
            last_updated: `${Math.floor(Math.random() * 6) + 1} jam lalu`,
            recent_reports: recentReports
        };
    };

    // Handler untuk klik pada peta dengan sistem hybrid
    const handleMapClick = async (lat: number, lon: number) => {
        console.log('Map clicked at:', lat, lon);
        
        setIsLoading(true);
        
        try {
            // Query detail elemen dari koordinat yang diklik
            const elementDetails = await getElementDetails(lat, lon);
            
            // Buat lokasi baru dengan data dari query
            const newLocation: ClickedLocation = {
                ...elementDetails,
                parking_status: generateDummyParkingData(),
                statistics: {
                    ada_count: Math.floor(Math.random() * 10) + 1,
                    tidak_ada_count: Math.floor(Math.random() * 10) + 1,
                    total_reports: Math.floor(Math.random() * 20) + 2,
                    last_week_trend: ['naik', 'turun', 'stabil'][Math.floor(Math.random() * 3)] as 'naik' | 'turun' | 'stabil'
                }
            };

            setClickedLocation(newLocation);
            
            // Notify parent component
            if (onMapClick) {
                onMapClick(lat, lon);
            }
            if (onLocationSelect) {
                onLocationSelect(newLocation);
            }
            
            console.log('Element details:', elementDetails);
            console.log('Is specific element:', elementDetails.isSpecificElement);
            
        } catch (error) {
            console.error('Error getting element details:', error);
            
            // Fallback jika query gagal
            const fallbackLocation: ClickedLocation = {
                id: `fallback_${Date.now()}`,
                name: `Lokasi ${lat.toFixed(4)}, ${lon.toFixed(4)}`,
                type: 'Lokasi Umum',
                category: 'Lokasi Umum',
                address: `Koordinat: ${lat.toFixed(6)}, ${lon.toFixed(6)}`,
                lat: lat,
                lon: lon,
                tags: {},
                isSpecificElement: false,
                parking_status: generateDummyParkingData(),
                statistics: {
                    ada_count: Math.floor(Math.random() * 10) + 1,
                    tidak_ada_count: Math.floor(Math.random() * 10) + 1,
                    total_reports: Math.floor(Math.random() * 20) + 2,
                    last_week_trend: ['naik', 'turun', 'stabil'][Math.floor(Math.random() * 3)] as 'naik' | 'turun' | 'stabil'
                }
            };
            
            setClickedLocation(fallbackLocation);
            if (onLocationSelect) {
                onLocationSelect(fallbackLocation);
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="relative w-full h-full">
            <MapContainer
                center={center}
                zoom={zoom}
                style={{ height: '100%', width: '100%' }}
                className="z-0"
            >
                <MapController center={center} zoom={zoom} onMapClick={handleMapClick} />

                {/* Tile layer menggunakan OpenStreetMap */}
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Marker untuk lokasi yang diklik */}
                {clickedLocation && (
                    <Marker
                        position={[clickedLocation.lat, clickedLocation.lon]}
                        icon={L.divIcon({
                            className: 'custom-clicked-marker',
                            html: `<div style="background-color: #3B82F6; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; font-size: 12px;">📍</div>`,
                            iconSize: [24, 24],
                            iconAnchor: [12, 12]
                        })}
                    >
                        <Popup>
                            <div className="p-3">
                                <h3 className="font-bold text-lg mb-2">
                                    {clickedLocation.isSpecificElement ? '🏢' : '📍'} {clickedLocation.name}
                                </h3>
                                <p className="text-sm text-gray-600 mb-2">
                                    <strong>Jenis:</strong> {clickedLocation.type}
                                </p>
                                <p className="text-sm text-gray-600 mb-3">
                                    {clickedLocation.address}
                                </p>
                                {clickedLocation.isSpecificElement && (
                                    <div className="text-xs text-blue-600 bg-blue-50 p-2 rounded mb-2">
                                        ✅ Elemen spesifik dari OpenStreetMap
                                    </div>
                                )}
                                <p className="text-xs text-gray-500">
                                    Klik tombol "Laporkan Status Parkir" untuk melaporkan kondisi parkir di lokasi ini
                                </p>
                            </div>
                        </Popup>
                    </Marker>
                )}
            </MapContainer>

            {/* Click instruction */}
            {!clickedLocation && !isLoading && (
                <div className="absolute top-4 left-4 bg-white/90 p-3 rounded-lg shadow-lg z-10">
                    <div className="flex items-center space-x-2">
                        <span className="text-lg">👆</span>
                        <span className="text-sm text-slate-600">
                            Klik di mana saja pada peta untuk melaporkan status parkir
                        </span>
                    </div>
                </div>
            )}

            {/* Loading indicator */}
            {isLoading && (
                <div className="absolute top-4 left-4 bg-white/90 p-3 rounded-lg shadow-lg z-10">
                    <div className="flex items-center space-x-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                        <span className="text-sm text-slate-600">
                            Mencari detail lokasi...
                        </span>
                    </div>
                </div>
            )}

            {/* Clicked location info */}
            {clickedLocation && (
                <div className="absolute bottom-4 left-4 bg-white p-4 rounded-lg shadow-lg z-10 max-w-sm">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-slate-800">
                            {clickedLocation.isSpecificElement ? '🏢' : '📍'} {clickedLocation.name}
                        </h3>
                        <button
                            onClick={() => {
                                setClickedLocation(null);
                                if (onLocationSelect) {
                                    onLocationSelect(null);
                                }
                            }}
                            className="text-slate-400 hover:text-slate-600 text-lg"
                        >
                            ×
                        </button>
                    </div>
                    <div className="space-y-2">
                        <div className="text-sm text-slate-600">
                            <strong>Jenis:</strong> {clickedLocation.type}
                        </div>
                        <div className="text-sm text-slate-600">
                            <strong>Alamat:</strong><br />
                            {clickedLocation.address}
                        </div>
                        <div className="text-sm text-slate-600">
                            <strong>Koordinat:</strong><br />
                            Lat: {clickedLocation.lat.toFixed(6)}<br />
                            Lon: {clickedLocation.lon.toFixed(6)}
                        </div>
                        {clickedLocation.isSpecificElement && (
                            <div className="text-xs text-blue-600 bg-blue-50 p-2 rounded">
                                ✅ Elemen spesifik terdeteksi dari OpenStreetMap
                            </div>
                        )}
                        <div className="pt-2">
                            <button
                                onClick={() => {
                                    if (onLocationSelect) {
                                        onLocationSelect(clickedLocation);
                                    }
                                }}
                                className="w-full px-3 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-medium rounded-lg hover:shadow-lg transition-all duration-200"
                            >
                                📝 Laporkan Status Parkir
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SimpleMapComponent;
