/**
 * AddHikeViewModel
 * Manages state and logic for adding/editing hikes
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { Alert } from 'react-native';
import { HikeFormData, AutocompleteResult, LocationCoordinates, formDataToHike, hikeToFormData, Hike } from '@/models/Hike';
import { hikeRepository } from '@/repositories/HikeRepository';
import { hikeService } from '@/services/HikeService';
import { useViewState } from './BaseViewModel';
import { APP_CONFIG } from '@/constants/config';

export const useAddHikeViewModel = (existingHikeId?: number) => {
  const isEditMode = !!existingHikeId;

  // Form state
  const [formData, setFormData] = useState<HikeFormData>({
    name: '',
    startLocation: '',
    endLocation: '',
    startLat: 0,
    startLng: 0,
    endLat: 0,
    endLng: 0,
    length: 0,
    date: new Date(),
    parking: false,
    parkingFee: '',
    difficulty: '',
    description: '',
    weather: '',
  });

  // Autocomplete state
  const [startAutocomplete, setStartAutocomplete] = useState<AutocompleteResult[]>([]);
  const [endAutocomplete, setEndAutocomplete] = useState<AutocompleteResult[]>([]);
  const [showStartAutocomplete, setShowStartAutocomplete] = useState(false);
  const [showEndAutocomplete, setShowEndAutocomplete] = useState(false);

  // Route state
  const [routeCoordinates, setRouteCoordinates] = useState<LocationCoordinates[]>([]);

  // UI state
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [mapModalType, setMapModalType] = useState<'start' | 'end'>('start');
  const [tempMarker, setTempMarker] = useState<LocationCoordinates>({ latitude: 0, longitude: 0 });
  const [mapRegion, setMapRegion] = useState({
    latitude: APP_CONFIG.DEFAULT_REGION.latitude,
    longitude: APP_CONFIG.DEFAULT_REGION.longitude,
    latitudeDelta: APP_CONFIG.DEFAULT_REGION.latitudeDelta,
    longitudeDelta: APP_CONFIG.DEFAULT_REGION.longitudeDelta,
  });

  // Loading states
  const { loading: saving, startLoading: startSaving, stopLoading: stopSaving } = useViewState();
  const { loading: loadingData, startLoading: startLoadingData, stopLoading: stopLoadingData } = useViewState();
  const { loading: gettingLocation, startLoading: startGettingLocation, stopLoading: stopGettingLocation } = useViewState();
  const { loading: calculatingRoute, startLoading: startCalculatingRoute, stopLoading: stopCalculatingRoute } = useViewState();
  const { loading: fetchingWeather, startLoading: startFetchingWeather, stopLoading: stopFetchingWeather } = useViewState();
  const { loading: loadingStartAutocomplete, startLoading: startLoadingStartAuto, stopLoading: stopLoadingStartAuto } = useViewState();
  const { loading: loadingEndAutocomplete, startLoading: startLoadingEndAuto, stopLoading: stopLoadingEndAuto } = useViewState();

  // Debounce timers (number type for React Native)
  const startDebounceTimer = useRef<number | null>(null);
  const endDebounceTimer = useRef<number | null>(null);

  /**
   * Load existing hike data (edit mode)
   */
  useEffect(() => {
    if (isEditMode && existingHikeId) {
      loadHikeData(existingHikeId);
    }
  }, [isEditMode, existingHikeId]);

  const loadHikeData = useCallback(async (hikeId: number) => {
    try {
      startLoadingData();
      const hike = await hikeRepository.getById(hikeId);
      
      if (!hike) {
        Alert.alert('Error', 'Hike not found');
        return;
      }

      setFormData(hikeToFormData(hike));

      // Load route
      if (hike.startLat && hike.startLng && hike.endLat && hike.endLng) {
        calculateRoute(hike.startLat, hike.startLng, hike.endLat, hike.endLng);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load hike data');
    } finally {
      stopLoadingData();
    }
  }, [startLoadingData, stopLoadingData]);

  /**
   * Update form field
   */
  const updateField = useCallback(<K extends keyof HikeFormData>(
    field: K,
    value: HikeFormData[K]
  ) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  /**
   * Fetch autocomplete with debounce
   */
  const fetchAutocomplete = useCallback(async (query: string, isStart: boolean) => {
    try {
      if (isStart) {
        startLoadingStartAuto();
      } else {
        startLoadingEndAuto();
      }

      const results = await hikeService.fetchAutocomplete(query);

      if (isStart) {
        setStartAutocomplete(results);
        setShowStartAutocomplete(results.length > 0);
      } else {
        setEndAutocomplete(results);
        setShowEndAutocomplete(results.length > 0);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch location suggestions');
    } finally {
      if (isStart) {
        stopLoadingStartAuto();
      } else {
        stopLoadingEndAuto();
      }
    }
  }, [startLoadingStartAuto, stopLoadingStartAuto, startLoadingEndAuto, stopLoadingEndAuto]);

  /**
   * Handle location input change with debounce
   */
  const handleLocationChange = useCallback((text: string, isStart: boolean) => {
    if (isStart) {
      updateField('startLocation', text);
      
      if (startDebounceTimer.current) {
        clearTimeout(startDebounceTimer.current);
      }
      
      startDebounceTimer.current = setTimeout(() => {
        fetchAutocomplete(text, true);
      }, APP_CONFIG.SEARCH_DEBOUNCE_MS);
    } else {
      updateField('endLocation', text);
      
      if (endDebounceTimer.current) {
        clearTimeout(endDebounceTimer.current);
      }
      
      endDebounceTimer.current = setTimeout(() => {
        fetchAutocomplete(text, false);
      }, APP_CONFIG.SEARCH_DEBOUNCE_MS);
    }
  }, [updateField, fetchAutocomplete]);

  /**
   * Select autocomplete result
   */
  const selectAutocomplete = useCallback(async (result: AutocompleteResult, isStart: boolean) => {
    if (isStart) {
      updateField('startLocation', result.label);
      updateField('startLng', result.coordinates[0]);
      updateField('startLat', result.coordinates[1]);
      setShowStartAutocomplete(false);
      setStartAutocomplete([]);

      // Auto-calculate route if end location exists
      if (formData.endLat !== 0 && formData.endLng !== 0) {
        await calculateRoute(result.coordinates[1], result.coordinates[0], formData.endLat, formData.endLng);
      }
    } else {
      updateField('endLocation', result.label);
      updateField('endLng', result.coordinates[0]);
      updateField('endLat', result.coordinates[1]);
      setShowEndAutocomplete(false);
      setEndAutocomplete([]);

      // Auto-calculate route and weather
      if (formData.startLat !== 0 && formData.startLng !== 0) {
        await Promise.all([
          calculateRoute(formData.startLat, formData.startLng, result.coordinates[1], result.coordinates[0]),
          fetchWeather(result.coordinates[1], result.coordinates[0])
        ]);
      }
    }
  }, [formData, updateField]);

  /**
   * Get current location
   */
  const getCurrentLocation = useCallback(async () => {
    try {
      startGettingLocation();
      
      const coords = await hikeService.getCurrentLocation();
      if (!coords) return;

      updateField('startLat', coords.latitude);
      updateField('startLng', coords.longitude);

      const address = await hikeService.reverseGeocode(coords.latitude, coords.longitude);
      updateField('startLocation', address);

      setMapRegion({
        latitude: coords.latitude,
        longitude: coords.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });

      Alert.alert('Success', 'Current location set as start point');
    } catch (error) {
      Alert.alert('Error', 'Failed to get current location');
    } finally {
      stopGettingLocation();
    }
  }, [updateField, startGettingLocation, stopGettingLocation]);

  /**
   * Calculate route
   */
  const calculateRoute = useCallback(async (
    startLat: number,
    startLng: number,
    endLat: number,
    endLng: number
  ) => {
    try {
      startCalculatingRoute();
      
      const route = await hikeService.calculateRoute(startLat, startLng, endLat, endLng);
      updateField('length', route.distance);
      setRouteCoordinates(route.coordinates);

      Alert.alert('Route Calculated', `Distance: ${route.distance.toFixed(2)} km`);
    } catch (error) {
      Alert.alert('Error', 'Failed to calculate route');
    } finally {
      stopCalculatingRoute();
    }
  }, [updateField, startCalculatingRoute, stopCalculatingRoute]);

  /**
   * Fetch weather
   */
  const fetchWeather = useCallback(async (lat: number, lng: number) => {
    try {
      startFetchingWeather();
      const weather = await hikeService.fetchWeather(lat, lng);
      updateField('weather', weather);
    } catch (error) {
      updateField('weather', 'Weather unavailable');
    } finally {
      stopFetchingWeather();
    }
  }, [updateField, startFetchingWeather, stopFetchingWeather]);

  /**
   * Validate form
   */
  const validateForm = useCallback((): string | null => {
    if (!formData.name.trim()) return 'Please enter hike name';
    if (!formData.startLocation.trim() || formData.startLat === 0) return 'Please set start location';
    if (!formData.endLocation.trim() || formData.endLat === 0) return 'Please set end location';
    if (formData.length === 0) return 'Route length is required';
    if (!formData.difficulty) return 'Please select difficulty level';
    return null;
  }, [formData]);

  /**
   * Save hike
   */
  const saveHike = useCallback(async (): Promise<boolean> => {
    const validationError = validateForm();
    if (validationError) {
      Alert.alert('Validation Error', validationError);
      return false;
    }

    try {
      startSaving();

      const hikeData = formDataToHike(formData);

      if (isEditMode && existingHikeId) {
        await hikeRepository.update(existingHikeId, hikeData);
        Alert.alert('Success', 'Hike updated successfully!');
      } else {
        await hikeRepository.create(hikeData);
        Alert.alert('Success', 'Hike added successfully!');
      }

      return true;
    } catch (error) {
      Alert.alert('Error', `Failed to ${isEditMode ? 'update' : 'save'} hike`);
      return false;
    } finally {
      stopSaving();
    }
  }, [formData, validateForm, isEditMode, existingHikeId, startSaving, stopSaving]);

  /**
   * Open map modal
   */
  const openMapModal = useCallback((type: 'start' | 'end') => {
    if (type === 'end' && formData.startLat === 0) {
      Alert.alert('Start Location Required', 'Please set your start location first');
      return;
    }

    setMapModalType(type);
    
    const lat = type === 'start' ? formData.startLat : formData.endLat;
    const lng = type === 'start' ? formData.startLng : formData.endLng;
    
    if (lat !== 0 && lng !== 0) {
      setMapRegion({
        latitude: lat,
        longitude: lng,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
      setTempMarker({ latitude: lat, longitude: lng });
    } else if (type === 'end' && formData.startLat !== 0) {
      setMapRegion({
        latitude: formData.startLat,
        longitude: formData.startLng,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
      setTempMarker({ latitude: formData.startLat, longitude: formData.startLng });
    }

    setShowMapModal(true);
  }, [formData]);

  /**
   * Confirm location from map
   */
  const confirmMapLocation = useCallback(async () => {
    try {
      const address = await hikeService.reverseGeocode(tempMarker.latitude, tempMarker.longitude);

      if (mapModalType === 'start') {
        updateField('startLocation', address);
        updateField('startLat', tempMarker.latitude);
        updateField('startLng', tempMarker.longitude);

        if (formData.endLat !== 0 && formData.endLng !== 0) {
          await calculateRoute(tempMarker.latitude, tempMarker.longitude, formData.endLat, formData.endLng);
        }
      } else {
        updateField('endLocation', address);
        updateField('endLat', tempMarker.latitude);
        updateField('endLng', tempMarker.longitude);

        if (formData.startLat !== 0 && formData.startLng !== 0) {
          await Promise.all([
            calculateRoute(formData.startLat, formData.startLng, tempMarker.latitude, tempMarker.longitude),
            fetchWeather(tempMarker.latitude, tempMarker.longitude)
          ]);
        }
      }

      setShowMapModal(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to confirm location');
    }
  }, [tempMarker, mapModalType, formData, updateField]);

  return {
    // Form state
    formData,
    updateField,
    
    // Autocomplete
    startAutocomplete,
    endAutocomplete,
    showStartAutocomplete,
    showEndAutocomplete,
    handleLocationChange,
    selectAutocomplete,
    
    // Map
    showMapModal,
    setShowMapModal,
    mapModalType,
    mapRegion,
    setMapRegion,
    tempMarker,
    setTempMarker,
    openMapModal,
    confirmMapLocation,
    routeCoordinates,
    
    // Date picker
    showDatePicker,
    setShowDatePicker,
    
    // Actions
    getCurrentLocation,
    saveHike,
    
    // Loading states
    saving,
    loadingData,
    gettingLocation,
    calculatingRoute,
    fetchingWeather,
    loadingStartAutocomplete,
    loadingEndAutocomplete,
    
    // Computed
    isEditMode,
  };
};