/**
 * Application Configuration
 * Centralizes all API endpoints and app settings
 */

export const API_CONFIG = {
  ORS: {
    KEY: process.env.EXPO_PUBLIC_ORS_API_KEY || '',
    BASE_URL: 'https://api.openrouteservice.org',
    GEOCODING: '/geocode/autocomplete',
    DIRECTIONS: '/v2/directions/foot-walking',
  },
  WEATHER: {
    KEY: process.env.EXPO_PUBLIC_WEATHER_API_KEY || '',
    BASE_URL: 'https://api.weatherapi.com/v1',
    CURRENT: '/current.json',
  },
  GOOGLE_MAPS: {
    KEY: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  },
};

export const APP_CONFIG = {
  DATABASE_NAME: 'm_hike.db',
  DATABASE_VERSION: 1,
  
  // Default map region (Hanoi, Vietnam)
  DEFAULT_REGION: {
    latitude: 21.0285,
    longitude: 105.8542,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  },
  
  SEARCH_DEBOUNCE_MS: 500,
  AUTOCOMPLETE_MIN_LENGTH: 3,
  MAX_AUTOCOMPLETE_RESULTS: 10,
};

export const VALIDATION = {
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 100,
  DESCRIPTION_MAX_LENGTH: 500,
  MIN_LENGTH_KM: 0.1,
  MAX_LENGTH_KM: 1000,
};


export const UI_CONSTANTS = {
  DIFFICULTY_OPTIONS: ['Easy', 'Medium', 'Hard'],
  MAP_PREVIEW_HEIGHT: 200,
  ANIMATION_DURATION: 300,
};