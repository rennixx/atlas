import * as topojson from 'topojson-client';
import { feature } from 'topojson-client';

// Import world atlas data
import world from 'world-atlas/countries-110m.json';

// Geographic feature types
interface GeoFeature {
  type: 'Feature';
  properties: {
    name: string;
    [key: string]: any;
  };
  geometry: {
    type: 'Polygon' | 'MultiPolygon';
    coordinates: number[][][] | number[][][][];
  };
}

// Get world countries as GeoJSON features
export function getWorldCountries() {
  return feature(world, world.objects.countries) as GeoJSON.FeatureCollection;
}

// Check if a point (lat, lng) is within a country's boundaries
export function isPointInCountry(lat: number, lng: number, countryFeature: any): boolean {
  // This is a simplified point-in-polygon test
  // For production, you'd want to use a proper geospatial library like turf.js
  if (!countryFeature.geometry) return false;

  const coords = [lng, lat]; // GeoJSON uses [lng, lat] order

  if (countryFeature.geometry.type === 'Polygon') {
    return isPointInPolygon(coords, countryFeature.geometry.coordinates[0]);
  } else if (countryFeature.geometry.type === 'MultiPolygon') {
    return countryFeature.geometry.coordinates.some((polygon: any) =>
      isPointInPolygon(coords, polygon[0])
    );
  }

  return false;
}

// Ray casting algorithm for point-in-polygon test
function isPointInPolygon(point: number[], polygon: number[][]): boolean {
  const [x, y] = point;
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];

    const intersect = ((yi > y) !== (yj > y))
        && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);

    if (intersect) inside = !inside;
  }

  return inside;
}

// Get continent name for a given point
export function getContinentForPoint(lat: number, lng: number): string {
  // Simplified continental boundaries based on latitude and longitude
  if (lat > 60) {
    if (lng > -20 && lng < 180) return 'Arctic';
    return 'North America';
  }

  if (lat < -60) return 'Antarctica';

  // Define continental regions with approximate boundaries
  if (lng >= -170 && lng < -50 && lat >= 10 && lat <= 72) {
    return 'North America';
  }

  if (lng >= -85 && lng < -35 && lat >= -55 && lat <= 15) {
    return 'South America';
  }

  if (lng >= -25 && lng < 50 && lat >= -35 && lat <= 40) {
    return 'Africa';
  }

  if (lng >= -10 && lng < 40 && lat >= 35 && lat <= 71) {
    return 'Europe';
  }

  if (lng >= 25 && lng < 180 && lat >= -10 && lat <= 81) {
    return 'Asia';
  }

  if (lng >= 110 && lng < 155 && lat >= -45 && lat <= -10) {
    return 'Australia';
  }

  return 'Ocean';
}

// Get color for a continent/region
export function getContinentColor(continent: string): { r: number; g: number; b: number } {
  const colors = {
    'North America': { r: 0.1, g: 0.7, b: 0.2 },      // Green
    'South America': { r: 0.4, g: 0.7, b: 0.1 },      // Yellow-green
    'Africa': { r: 0.8, g: 0.6, b: 0.2 },             // Golden
    'Europe': { r: 0.2, g: 0.6, b: 0.3 },             // Emerald
    'Asia': { r: 0.8, g: 0.4, b: 0.1 },               // Orange
    'Australia': { r: 0.7, g: 0.5, b: 0.2 },          // Reddish
    'Antarctica': { r: 0.9, g: 0.9, b: 1.0 },         // White
    'Arctic': { r: 0.85, g: 0.95, b: 1.0 },           // Light blue
    'Ocean': { r: 0.02, g: 0.05, b: 0.15 }            // Dark blue
  };

  return colors[continent as keyof typeof colors] || colors.Ocean;
}

// Enhanced function to get land factor using real geographic data
export function getLandFactor(lat: number, lng: number): number {
  const continent = getContinentForPoint(lat, lng);

  if (continent === 'Ocean') return 0;

  // Base land factor by continent
  const baseFactors = {
    'North America': 0.9,
    'South America': 0.9,
    'Africa': 0.9,
    'Europe': 0.85,
    'Asia': 0.9,
    'Australia': 0.85,
    'Antarctica': 0.6,
    'Arctic': 0.4
  };

  return baseFactors[continent as keyof typeof baseFactors] || 0;
}

// Add some noise for natural variation
export function addGeographicVariation(x: number, y: number, z: number): number {
  return (Math.sin(x * 8) * Math.cos(y * 8) * Math.sin(z * 8) +
          Math.sin(x * 16) * Math.cos(y * 16) * 0.3) * 0.1;
}