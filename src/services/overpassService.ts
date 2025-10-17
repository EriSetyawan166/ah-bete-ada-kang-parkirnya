import axios from 'axios';

// Interface untuk data POI dari OpenStreetMap
export interface OSMPOI {
    id: number;
    type: 'node' | 'way' | 'relation';
    lat: number;
    lon: number;
    tags: {
        name?: string;
        brand?: string;
        amenity?: string;
        shop?: string;
        tourism?: string;
        leisure?: string;
        office?: string;
        craft?: string;
        man_made?: string;
        sport?: string;
        historic?: string;
        natural?: string;
        building?: string;
        highway?: string;
        landuse?: string;
        waterway?: string;
        healthcare?: string;
        education?: string;
        emergency?: string;
        government?: string;
        public_transport?: string;
        fuel?: string;
        place_of_worship?: string;
        cuisine?: string;
        addr?: string;
        'addr:street'?: string;
        'addr:city'?: string;
        'addr:housenumber'?: string;
        phone?: string;
        website?: string;
        opening_hours?: string;
        [key: string]: string | undefined;
    };
}

// Interface untuk response Overpass API
interface OverpassResponse {
    elements: OSMPOI[];
}

// Base URL untuk Overpass API
const OVERPASS_API_URL = 'https://overpass-api.de/api/interpreter';

// Fungsi untuk membuat query Overpass berdasarkan bounding box - mengambil semua elemen dengan tag populer
export const createOverpassQuery = (
    south: number,
    west: number,
    north: number,
    east: number
): string => {
    return `
[out:json][timeout:25];
(
  node[~"^(amenity|shop|tourism|leisure|office|craft|man_made|sport|historic|natural|building|highway|landuse|waterway)$"~"."](${south},${west},${north},${east});
  way[~"^(amenity|shop|tourism|leisure|office|craft|man_made|sport|historic|natural|building|highway|landuse|waterway)$"~"."](${south},${west},${north},${east});
  relation[~"^(amenity|shop|tourism|leisure|office|craft|man_made|sport|historic|natural|building|highway|landuse|waterway)$"~"."](${south},${west},${north},${east});
);
out center meta;
  `;
};

// Fungsi untuk mendapatkan POI dari Overpass API berdasarkan bounding box
export const fetchPOIsFromOverpass = async (
    south: number,
    west: number,
    north: number,
    east: number,
    zoomLevel: number = 14
): Promise<OSMPOI[]> => {
    try {
        const query = createOverpassQuery(south, west, north, east);

        console.log(`Fetching POIs from Overpass API - Bounding box: ${south},${west},${north},${east}, Zoom: ${zoomLevel}`);

        const response = await axios.post<OverpassResponse>(OVERPASS_API_URL, query, {
            headers: {
                'Content-Type': 'text/plain',
            },
            timeout: 30000, // 30 detik timeout
        });

        console.log('Overpass API response:', response.data.elements.length, 'elements');

        // Filter dan proses data
        const pois = response.data.elements
            .filter(element => {
                // Pastikan ada koordinat, nama, dan memiliki tag populer
                const hasCoords = element.lat && element.lon;
                const hasName = element.tags?.name && element.tags.name.trim() !== '';
                const hasPopularTags = element.tags && (
                    element.tags.amenity ||
                    element.tags.shop ||
                    element.tags.tourism ||
                    element.tags.leisure ||
                    element.tags.office ||
                    element.tags.craft ||
                    element.tags.man_made ||
                    element.tags.sport ||
                    element.tags.historic ||
                    element.tags.natural ||
                    element.tags.building ||
                    element.tags.highway ||
                    element.tags.landuse ||
                    element.tags.waterway
                );

                return hasCoords && hasName && hasPopularTags;
            })
            .map(element => {
                // Untuk way dan relation, gunakan center coordinates
                if (element.type === 'way' || element.type === 'relation') {
                    return {
                        ...element,
                        lat: element.lat || 0,
                        lon: element.lon || 0,
                    };
                }

                return element;
            })
            .filter(element => element.lat !== 0 && element.lon !== 0)
            .slice(0, 500); // Naikkan batas menjadi 500 POI

        console.log(`Found ${pois.length} POIs in bounding box`);
        return pois;

    } catch (error) {
        console.error('Error fetching POIs from Overpass API:', error);
        throw new Error('Gagal mengambil data lokasi dari OpenStreetMap');
    }
};

// Fungsi untuk mencari POI berdasarkan nama
export const searchPOIsByName = async (
    query: string,
    centerLat: number,
    centerLon: number,
    radiusKm: number = 5
): Promise<OSMPOI[]> => {
    try {
        const latDelta = radiusKm / 111;
        const lonDelta = radiusKm / (111 * Math.cos(centerLat * Math.PI / 180));

        const south = centerLat - latDelta;
        const west = centerLon - lonDelta;
        const north = centerLat + latDelta;
        const east = centerLon + lonDelta;

        const overpassQuery = `
[out:json][timeout:25];
(
  node["name"~"${query}",i]["amenity"](${south},${west},${north},${east});
  way["name"~"${query}",i]["amenity"](${south},${west},${north},${east});
  relation["name"~"${query}",i]["amenity"](${south},${west},${north},${east});
  node["name"~"${query}",i]["shop"](${south},${west},${north},${east});
  way["name"~"${query}",i]["shop"](${south},${west},${north},${east});
  relation["name"~"${query}",i]["shop"](${south},${west},${north},${east});
  node["name"~"${query}",i]["tourism"](${south},${west},${north},${east});
  way["name"~"${query}",i]["tourism"](${south},${west},${north},${east});
  relation["name"~"${query}",i]["tourism"](${south},${west},${north},${east});
  node["name"~"${query}",i]["leisure"](${south},${west},${north},${east});
  way["name"~"${query}",i]["leisure"](${south},${west},${north},${east});
  relation["name"~"${query}",i]["leisure"](${south},${west},${north},${east});
  node["name"~"${query}",i]["office"](${south},${west},${north},${east});
  way["name"~"${query}",i]["office"](${south},${west},${north},${east});
  relation["name"~"${query}",i]["office"](${south},${west},${north},${east});
  node["name"~"${query}",i]["healthcare"](${south},${west},${north},${east});
  way["name"~"${query}",i]["healthcare"](${south},${west},${north},${east});
  relation["name"~"${query}",i]["healthcare"](${south},${west},${north},${east});
  node["name"~"${query}",i]["education"](${south},${west},${north},${east});
  way["name"~"${query}",i]["education"](${south},${west},${north},${east});
  relation["name"~"${query}",i]["education"](${south},${west},${north},${east});
  node["name"~"${query}",i]["emergency"](${south},${west},${north},${east});
  way["name"~"${query}",i]["emergency"](${south},${west},${north},${east});
  relation["name"~"${query}",i]["emergency"](${south},${west},${north},${east});
  node["name"~"${query}",i]["government"](${south},${west},${north},${east});
  way["name"~"${query}",i]["government"](${south},${west},${north},${east});
  relation["name"~"${query}",i]["government"](${south},${west},${north},${east});
  node["name"~"${query}",i]["public_transport"](${south},${west},${north},${east});
  way["name"~"${query}",i]["public_transport"](${south},${west},${north},${east});
  relation["name"~"${query}",i]["public_transport"](${south},${west},${north},${east});
  node["name"~"${query}",i]["fuel"](${south},${west},${north},${east});
  way["name"~"${query}",i]["fuel"](${south},${west},${north},${east});
  relation["name"~"${query}",i]["fuel"](${south},${west},${north},${east});
  node["name"~"${query}",i]["place_of_worship"](${south},${west},${north},${east});
  way["name"~"${query}",i]["place_of_worship"](${south},${west},${north},${east});
  relation["name"~"${query}",i]["place_of_worship"](${south},${west},${north},${east});
);
out center meta;
    `;

        console.log('Searching POIs by name:', query);

        const response = await axios.post<OverpassResponse>(OVERPASS_API_URL, overpassQuery, {
            headers: {
                'Content-Type': 'text/plain',
            },
            timeout: 30000,
        });

        const pois = response.data.elements
            .filter(element => {
                const hasCoords = element.lat && element.lon;
                const hasName = element.tags?.name && element.tags.name.trim() !== '';
                const hasPopularTags = element.tags && (
                    element.tags.amenity ||
                    element.tags.shop ||
                    element.tags.tourism ||
                    element.tags.leisure ||
                    element.tags.office ||
                    element.tags.craft ||
                    element.tags.man_made ||
                    element.tags.sport ||
                    element.tags.historic ||
                    element.tags.natural ||
                    element.tags.building ||
                    element.tags.highway ||
                    element.tags.landuse ||
                    element.tags.waterway
                );
                return hasCoords && hasName && hasPopularTags;
            })
            .map(element => {
                if (element.type === 'way' || element.type === 'relation') {
                    return {
                        ...element,
                        lat: element.lat || 0,
                        lon: element.lon || 0,
                    };
                }
                return element;
            })
            .filter(element => element.lat !== 0 && element.lon !== 0)
            .slice(0, 50); // Batasi hasil pencarian

        console.log(`Found ${pois.length} POIs for query: ${query}`);
        return pois;

    } catch (error) {
        console.error('Error searching POIs:', error);
        throw new Error('Gagal mencari lokasi');
    }
};

// Fungsi untuk mendapatkan alamat lengkap dari tags OSM
export const getAddressFromOSMTags = (tags: OSMPOI['tags']): string => {
    if (!tags) {
        return 'Alamat tidak tersedia';
    }

    const parts: string[] = [];

    if (tags['addr:housenumber']) {
        parts.push(tags['addr:housenumber']);
    }

    if (tags['addr:street']) {
        parts.push(tags['addr:street']);
    } else if (tags.addr) {
        parts.push(tags.addr);
    }

    if (tags['addr:city']) {
        parts.push(tags['addr:city']);
    }

    return parts.join(' ') || 'Alamat tidak tersedia';
};

// Fungsi untuk mendapatkan jenis tempat dari tags OSM - dinamis untuk semua tag + Indomaret/Alfamart khusus
export const getPlaceTypeFromOSMTags = (tags: OSMPOI['tags']): string => {
    if (!tags) {
        return 'Tempat';
    }

    // Cek brand khusus untuk Indomaret dan Alfamart
    if (tags.brand) {
        const brandLower = tags.brand.toLowerCase();
        if (brandLower.includes('indomaret')) {
            return 'Indomaret';
        }
        if (brandLower.includes('alfamart')) {
            return 'Alfamart';
        }
    }

    // Cek nama khusus untuk Indomaret dan Alfamart
    if (tags.name) {
        const nameLower = tags.name.toLowerCase();
        if (nameLower.includes('indomaret')) {
            return 'Indomaret';
        }
        if (nameLower.includes('alfamart')) {
            return 'Alfamart';
        }
    }

    // Prioritas tag untuk menentukan jenis tempat
    const priorityTags = ['amenity', 'shop', 'office', 'tourism', 'leisure', 'craft', 'man_made', 'sport', 'historic', 'natural', 'building', 'highway', 'landuse', 'waterway', 'healthcare', 'education', 'emergency', 'government', 'public_transport'];

    for (const tagKey of priorityTags) {
        const tagValue = tags[tagKey];
        if (tagValue) {
            // Capitalize first letter dan replace underscore dengan space
            return tagValue
                .split('_')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
        }
    }

    // Jika tidak ada tag khusus, cek tag lain yang mungkin relevan
    const otherTags = Object.keys(tags).filter(key =>
        !['name', 'addr', 'phone', 'website', 'opening_hours', 'brand', 'operator', 'addr:street', 'addr:city', 'addr:housenumber'].includes(key)
    );

    if (otherTags.length > 0) {
        const firstTag = otherTags[0];
        const tagValue = tags[firstTag];
        if (tagValue) {
            return tagValue
                .split('_')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
        }
    }

    // Jika tidak ada tag sama sekali, gunakan nama sebagai jenis tempat
    if (tags.name) {
        return tags.name;
    }

    // Jika tidak ada nama, beri label berdasarkan koordinat atau ID
    return 'Tempat';
};
