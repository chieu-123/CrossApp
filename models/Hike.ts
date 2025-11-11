/**
 * Hike Model
 * Pure data model representing a hiking trip
 */

export interface Hike {
  id?: number;
  name: string;
  startLocation: string;
  endLocation: string;
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  length: number;
  date: string;
  parking: number; // 0 or 1
  parkingFee: number;
  difficulty: string;
  description?: string;
  weather?: string;
  createdAt?: string;
}

/**
 * Hike form data (for creating/editing)
 */
export interface HikeFormData {
  name: string;
  startLocation: string;
  endLocation: string;
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  length: number;
  date: Date;
  parking: boolean;
  parkingFee: string;
  difficulty: string;
  description: string;
  weather: string;
}

/**
 * Location coordinates
 */
export interface LocationCoordinates {
  latitude: number;
  longitude: number;
}

/**
 * Route information
 */
export interface RouteInfo {
  distance: number; // in km
  coordinates: LocationCoordinates[];
}

/**
 * Autocomplete result from geocoding API
 */
export interface AutocompleteResult {
  id: string;
  label: string;
  coordinates: [number, number]; // [lng, lat]
}

/**
 * Search filters
 */
export interface SearchFilters {
  type: 'all' | 'name' | 'location' | 'date' | 'length';
  query?: string;
  startDate?: Date;
  endDate?: Date;
  minLength?: number;
  maxLength?: number;
}

/**
 * Hike statistics
 */
export interface HikeStatistics {
  totalHikes: number;
  totalDistance: number;
  averageDistance: number;
  longestHike?: Hike;
  mostRecentHike?: Hike;
}

/**
 * Helper to convert Hike to HikeFormData
 */
export const hikeToFormData = (hike: Hike): HikeFormData => ({
  name: hike.name,
  startLocation: hike.startLocation,
  endLocation: hike.endLocation,
  startLat: hike.startLat,
  startLng: hike.startLng,
  endLat: hike.endLat,
  endLng: hike.endLng,
  length: hike.length,
  date: new Date(hike.date),
  parking: hike.parking === 1,
  parkingFee: hike.parkingFee > 0 ? hike.parkingFee.toString() : '',
  difficulty: hike.difficulty,
  description: hike.description || '',
  weather: hike.weather || '',
});

/**
 * Helper to convert HikeFormData to Hike
 */
export const formDataToHike = (formData: HikeFormData): Omit<Hike, 'id' | 'createdAt'> => ({
  name: formData.name.trim(),
  startLocation: formData.startLocation.trim(),
  endLocation: formData.endLocation.trim(),
  startLat: formData.startLat,
  startLng: formData.startLng,
  endLat: formData.endLat,
  endLng: formData.endLng,
  length: formData.length,
  date: formData.date.toISOString().split('T')[0],
  parking: formData.parking ? 1 : 0,
  parkingFee: formData.parking ? parseFloat(formData.parkingFee) || 0 : 0,
  difficulty: formData.difficulty,
  description: formData.description.trim(),
  weather: formData.weather,
});