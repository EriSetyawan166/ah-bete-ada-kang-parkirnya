// Service untuk reverse geocoding dan query detail elemen dari OpenStreetMap
export interface ReverseGeocodeResult {
    lat: number;
    lon: number;
    display_name: string;
    address?: {
        house_number?: string;
        road?: string;
        suburb?: string;
        city?: string;
        state?: string;
        country?: string;
        postcode?: string;
    };
    type?: string;
    class?: string;
    name?: string;
    amenity?: string;
    shop?: string;
    tourism?: string;
    leisure?: string;
    healthcare?: string;
    education?: string;
    office?: string;
    building?: string;
    highway?: string;
    waterway?: string;
    natural?: string;
}

export interface ElementDetails {
    id: string;
    name: string;
    type: string;
    category: string;
    address: string;
    lat: number;
    lon: number;
    tags: Record<string, string>;
    isSpecificElement: boolean; // true jika ini elemen spesifik (POI, bangunan, dll)
}

// Fungsi untuk reverse geocoding menggunakan Nominatim API
export async function reverseGeocode(lat: number, lon: number): Promise<ReverseGeocodeResult | null> {
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
            {
                headers: {
                    'User-Agent': 'AhBeteAdaKangParkirnya/1.0'
                }
            }
        );
        
        if (!response.ok) {
            throw new Error('Reverse geocoding failed');
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error in reverse geocoding:', error);
        return null;
    }
}

// Fungsi untuk menentukan apakah elemen adalah elemen spesifik (POI, bangunan, dll)
export function isSpecificElement(result: ReverseGeocodeResult): boolean {
    if (!result) return false;
    
    // Cek apakah ada amenity, shop, tourism, dll (indikator POI)
    const specificTypes = [
        'amenity', 'shop', 'tourism', 'leisure', 'healthcare', 
        'education', 'office', 'building', 'craft', 'historic',
        'natural', 'waterway', 'highway', 'railway'
    ];
    
    return specificTypes.some(type => result[type as keyof ReverseGeocodeResult]);
}

// Fungsi untuk mendapatkan kategori elemen
export function getElementCategory(result: ReverseGeocodeResult): string {
    if (!result) return 'Lokasi Umum';
    
    // Prioritas berdasarkan jenis elemen
    if (result.amenity) {
        const amenityMap: Record<string, string> = {
            'restaurant': 'Restoran',
            'cafe': 'Kafe',
            'fast_food': 'Makanan Cepat Saji',
            'bank': 'Bank',
            'atm': 'ATM',
            'hospital': 'Rumah Sakit',
            'pharmacy': 'Apotek',
            'school': 'Sekolah',
            'university': 'Universitas',
            'library': 'Perpustakaan',
            'police': 'Kantor Polisi',
            'post_office': 'Kantor Pos',
            'fuel': 'SPBU',
            'parking': 'Tempat Parkir',
            'cinema': 'Bioskop',
            'theatre': 'Teater',
            'museum': 'Museum',
            'place_of_worship': 'Tempat Ibadah',
            'hotel': 'Hotel',
            'hostel': 'Hostel'
        };
        return amenityMap[result.amenity] || 'Fasilitas Umum';
    }
    
    if (result.shop) {
        const shopMap: Record<string, string> = {
            'supermarket': 'Supermarket',
            'convenience': 'Toko Kelontong',
            'mall': 'Mall',
            'market': 'Pasar',
            'clothes': 'Toko Pakaian',
            'electronics': 'Toko Elektronik',
            'books': 'Toko Buku',
            'pharmacy': 'Apotek'
        };
        return shopMap[result.shop] || 'Toko';
    }
    
    if (result.tourism) {
        const tourismMap: Record<string, string> = {
            'attraction': 'Tempat Wisata',
            'museum': 'Museum',
            'hotel': 'Hotel',
            'hostel': 'Hostel',
            'guest_house': 'Guest House',
            'information': 'Pusat Informasi'
        };
        return tourismMap[result.tourism] || 'Wisata';
    }
    
    if (result.leisure) {
        const leisureMap: Record<string, string> = {
            'park': 'Taman',
            'sports_centre': 'Pusat Olahraga',
            'swimming_pool': 'Kolam Renang',
            'fitness_centre': 'Pusat Fitness',
            'playground': 'Taman Bermain'
        };
        return leisureMap[result.leisure] || 'Rekreasi';
    }
    
    if (result.healthcare) {
        return 'Fasilitas Kesehatan';
    }
    
    if (result.education) {
        return 'Fasilitas Pendidikan';
    }
    
    if (result.office) {
        return 'Kantor';
    }
    
    if (result.building) {
        return 'Bangunan';
    }
    
    if (result.highway) {
        return 'Jalan';
    }
    
    if (result.waterway) {
        return 'Sungai/Danau';
    }
    
    if (result.natural) {
        return 'Area Alam';
    }
    
    return 'Lokasi Umum';
}

// Fungsi untuk mendapatkan nama elemen
export function getElementName(result: ReverseGeocodeResult): string {
    if (!result) return 'Lokasi Tidak Diketahui';
    
    // Prioritas nama berdasarkan sumber
    if (result.name) {
        return result.name;
    }
    
    if (result.display_name) {
        // Ambil bagian pertama dari display_name (biasanya nama tempat)
        const parts = result.display_name.split(',');
        return parts[0].trim();
    }
    
    // Fallback berdasarkan kategori
    const category = getElementCategory(result);
    if (category !== 'Lokasi Umum') {
        return `${category} ${result.lat.toFixed(4)}, ${result.lon.toFixed(4)}`;
    }
    
    return `Lokasi ${result.lat.toFixed(4)}, ${result.lon.toFixed(4)}`;
}

// Fungsi untuk mendapatkan alamat lengkap
export function getElementAddress(result: ReverseGeocodeResult): string {
    if (!result) return 'Alamat tidak tersedia';
    
    if (result.address) {
        const addr = result.address;
        const parts = [];
        
        if (addr.house_number) parts.push(addr.house_number);
        if (addr.road) parts.push(addr.road);
        if (addr.suburb) parts.push(addr.suburb);
        if (addr.city) parts.push(addr.city);
        if (addr.state) parts.push(addr.state);
        if (addr.postcode) parts.push(addr.postcode);
        
        if (parts.length > 0) {
            return parts.join(', ');
        }
    }
    
    // Fallback ke display_name
    if (result.display_name) {
        return result.display_name;
    }
    
    return `Koordinat: ${result.lat.toFixed(6)}, ${result.lon.toFixed(6)}`;
}

// Fungsi utama untuk mendapatkan detail elemen dari koordinat
export async function getElementDetails(lat: number, lon: number): Promise<ElementDetails> {
    const result = await reverseGeocode(lat, lon);
    
    if (!result) {
        // Fallback jika reverse geocoding gagal
        return {
            id: `location_${Date.now()}`,
            name: `Lokasi ${lat.toFixed(4)}, ${lon.toFixed(4)}`,
            type: 'Lokasi Umum',
            category: 'Lokasi Umum',
            address: `Koordinat: ${lat.toFixed(6)}, ${lon.toFixed(6)}`,
            lat: lat,
            lon: lon,
            tags: {},
            isSpecificElement: false
        };
    }
    
    const isSpecific = isSpecificElement(result);
    const category = getElementCategory(result);
    const name = getElementName(result);
    const address = getElementAddress(result);
    
    // Buat tags dari result
    const tags: Record<string, string> = {};
    if (result.amenity) tags.amenity = result.amenity;
    if (result.shop) tags.shop = result.shop;
    if (result.tourism) tags.tourism = result.tourism;
    if (result.leisure) tags.leisure = result.leisure;
    if (result.healthcare) tags.healthcare = result.healthcare;
    if (result.education) tags.education = result.education;
    if (result.office) tags.office = result.office;
    if (result.building) tags.building = result.building;
    if (result.highway) tags.highway = result.highway;
    if (result.waterway) tags.waterway = result.waterway;
    if (result.natural) tags.natural = result.natural;
    
    return {
        id: `element_${Date.now()}`,
        name: name,
        type: category,
        category: category,
        address: address,
        lat: lat,
        lon: lon,
        tags: tags,
        isSpecificElement: isSpecific
    };
}
