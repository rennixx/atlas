import { useState, useEffect } from 'react';
import { MapPin, Search, Loader2 } from 'lucide-react';

interface LocationPickerProps {
  onLocationSelect: (location: {
    latitude: number;
    longitude: number;
    locationName: string;
  }) => void;
  initialLocation?: {
    latitude: number;
    longitude: number;
    locationName: string;
  };
}

export default function LocationPicker({ onLocationSelect, initialLocation }: LocationPickerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(initialLocation);

  // Get user's current location
  const getCurrentLocation = () => {
    setLoading(true);
    setUseCurrentLocation(true);

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;

          // Reverse geocode to get location name
          // In production, use Google Maps Geocoding API
          const locationName = `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`;

          const location = { latitude, longitude, locationName };
          setSelectedLocation(location);
          onLocationSelect(location);
          setLoading(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Could not get your location. Please search for a location instead.');
          setLoading(false);
          setUseCurrentLocation(false);
        }
      );
    } else {
      alert('Geolocation is not supported by your browser');
      setLoading(false);
      setUseCurrentLocation(false);
    }
  };

  // Search for location (mock implementation)
  const searchLocation = async () => {
    if (!searchQuery.trim()) return;

    setLoading(true);

    // In production, use Google Places API or Mapbox Geocoding
    // For now, mock implementation
    setTimeout(() => {
      const mockLocation = {
        latitude: 40.7128 + Math.random() * 10 - 5,
        longitude: -74.006 + Math.random() * 10 - 5,
        locationName: searchQuery,
      };

      setSelectedLocation(mockLocation);
      onLocationSelect(mockLocation);
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-gray-300 mb-2">
        Location <span className="text-red-400">*</span>
      </label>

      {/* Current location button */}
      <button
        type="button"
        onClick={getCurrentLocation}
        disabled={loading}
        className="w-full px-4 py-3 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/50 rounded-lg text-blue-300 font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading && useCurrentLocation ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Getting your location...
          </>
        ) : (
          <>
            <MapPin className="w-5 h-5" />
            Use My Current Location
          </>
        )}
      </button>

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-700"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-gray-900 text-gray-400">or search for a location</span>
        </div>
      </div>

      {/* Search location */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && searchLocation()}
            placeholder="Search for city, address, or landmark..."
            className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <button
          type="button"
          onClick={searchLocation}
          disabled={loading || !searchQuery.trim()}
          className="px-6 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading && !useCurrentLocation ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            'Search'
          )}
        </button>
      </div>

      {/* Selected location display */}
      {selectedLocation && (
        <div className="p-4 bg-green-600/20 border border-green-500/50 rounded-lg">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-green-400 mt-0.5" />
            <div>
              <p className="text-green-300 font-medium">{selectedLocation.locationName}</p>
              <p className="text-green-400/70 text-sm mt-1">
                Coordinates: {selectedLocation.latitude.toFixed(4)}, {selectedLocation.longitude.toFixed(4)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Note about privacy */}
      <p className="text-xs text-gray-500">
        Your exact location will be visible on the map. You can adjust precision later.
      </p>
    </div>
  );
}
