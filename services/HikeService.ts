/**
 * Hike Service
 * Business logic layer for hike-related operations
 */

import { API_CONFIG, APP_CONFIG } from '@/constants/config';
import { AutocompleteResult, LocationCoordinates, RouteInfo } from '@/models/Hike';
import * as Location from 'expo-location';

export class HikeService {
  /**
   * Fetch location autocomplete suggestions
   */
  async fetchAutocomplete(query: string): Promise<AutocompleteResult[]> {
    if (query.length < APP_CONFIG.AUTOCOMPLETE_MIN_LENGTH) {
      return [];
    }

    try {
      const response = await fetch(
        `${API_CONFIG.ORS.BASE_URL}${API_CONFIG.ORS.GEOCODING}?` +
        `api_key=${API_CONFIG.ORS.KEY}&text=${encodeURIComponent(query)}&size=${APP_CONFIG.MAX_AUTOCOMPLETE_RESULTS}`,
        {
          headers: {
            'Accept': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.features && data.features.length > 0) {
        return data.features.map((feature: any) => ({
          id: feature.properties.id || Math.random().toString(),
          label: feature.properties.label || feature.properties.name || 'Unknown location',
          coordinates: feature.geometry.coordinates,
        }));
      }

      return [];
    } catch (error) {
      console.error('❌ Error fetching autocomplete:', error);
      throw error;
    }
  }

  /**
   * Calculate route between two points
   */
  async calculateRoute(
    startLat: number,
    startLng: number,
    endLat: number,
    endLng: number
  ): Promise<RouteInfo> {
    try {
      const response = await fetch(
        `${API_CONFIG.ORS.BASE_URL}${API_CONFIG.ORS.DIRECTIONS}?start=${startLng},${startLat}&end=${endLng},${endLat}`,
        {
          headers: {
            Authorization: API_CONFIG.ORS.KEY,
          },
        }
      );

      const data = await response.json();

      if (!data.features || !data.features[0]) {
        throw new Error('No route found');
      }

      const distanceMeters = data.features[0].properties.segments[0].distance;
      const distanceKm = distanceMeters / 1000;
      
      const coordinates = data.features[0].geometry.coordinates.map((coord: [number, number]) => ({
        latitude: coord[1],
        longitude: coord[0],
      }));

      return {
        distance: parseFloat(distanceKm.toFixed(2)),
        coordinates,
      };
    } catch (error) {
      console.error('❌ Error calculating route:', error);
      throw error;
    }
  }

  /**
   * Fetch weather for a location
   */
  async fetchWeather(lat: number, lng: number): Promise<string> {
    try {
      const response = await fetch(
        `${API_CONFIG.WEATHER.BASE_URL}${API_CONFIG.WEATHER.CURRENT}?key=${API_CONFIG.WEATHER.KEY}&q=${lat},${lng}`
      );
      const data = await response.json();

      if (data.current) {
        return `${data.current.condition.text}, ${data.current.temp_c}°C`;
      }

      return 'Weather unavailable';
    } catch (error) {
      console.error('❌ Error fetching weather:', error);
      return 'Weather unavailable';
    }
  }

  /**
   * Reverse geocode coordinates to address
   */
  async reverseGeocode(lat: number, lng: number): Promise<string> {
    try {
      const address = await Location.reverseGeocodeAsync({
        latitude: lat,
        longitude: lng,
      });

      if (address[0]) {
        const parts = [
          address[0].street,
          address[0].city,
          address[0].country,
        ].filter(Boolean);
        return parts.join(', ');
      }

      return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    } catch (error) {
      console.error('❌ Error reverse geocoding:', error);
      return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    }
  }

  /**
   * Get current location
   */
  async getCurrentLocation(): Promise<LocationCoordinates | null> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Location permission denied');
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
    } catch (error) {
      console.error('❌ Error getting location:', error);
      throw error;
    }
  }

  /**
   * Format date for display
   */
  formatDate(dateString: string, format: 'short' | 'long' = 'short'): string {
    const date = new Date(dateString);
    
    if (format === 'short') {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
    
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  /**
   * Get difficulty color
   */
  getDifficultyColor(difficulty: string): string {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return '#4CAF50';
      case 'medium':
        return '#FF9800';
      case 'hard':
        return '#F44336';
      default:
        return '#9E9E9E';
    }
  }
}

// Singleton instance
export const hikeService = new HikeService();