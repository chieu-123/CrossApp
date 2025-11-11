/**
 * HikeDetailViewModel
 * Manages state and logic for hike detail screen
 */

import { useState, useCallback, useEffect } from 'react';
import { Alert } from 'react-native';
import { Hike, LocationCoordinates } from '@/models/Hike';
import { hikeRepository } from '@/repositories/HikeRepository';
import { hikeService } from '@/services/HikeService';
import { useViewState } from './BaseViewModel';

export const useHikeDetailViewModel = (hikeId: number) => {
  // State
  const [hike, setHike] = useState<Hike | null>(null);
  const [routeCoordinates, setRouteCoordinates] = useState<LocationCoordinates[]>([]);
  const { loading, startLoading, stopLoading } = useViewState();
  const { loading: loadingRoute, startLoading: startLoadingRoute, stopLoading: stopLoadingRoute } = useViewState();
  const { loading: deleting, startLoading: startDeleting, stopLoading: stopDeleting } = useViewState();

  /**
   * Load hike details
   */
  const loadHike = useCallback(async () => {
    try {
      startLoading();
      const data = await hikeRepository.getById(hikeId);
      
      if (!data) {
        Alert.alert('Error', 'Hike not found');
        return;
      }

      setHike(data);
      console.log('✅ Loaded hike:', data);

      // Load route if coordinates available
      if (data.startLat && data.startLng && data.endLat && data.endLng) {
        loadRoute(data.startLat, data.startLng, data.endLat, data.endLng);
      }
    } catch (error) {
      console.error('❌ Error loading hike:', error);
      Alert.alert('Error', 'Failed to load hike details');
    } finally {
      stopLoading();
    }
  }, [hikeId, startLoading, stopLoading]);

  /**
   * Load route
   */
  const loadRoute = useCallback(async (
    startLat: number,
    startLng: number,
    endLat: number,
    endLng: number
  ) => {
    try {
      startLoadingRoute();
      const route = await hikeService.calculateRoute(startLat, startLng, endLat, endLng);
      setRouteCoordinates(route.coordinates);
      console.log('✅ Route loaded');
    } catch (error) {
      console.error('❌ Error loading route:', error);
    } finally {
      stopLoadingRoute();
    }
  }, [startLoadingRoute, stopLoadingRoute]);

  /**
   * Load hike on mount
   */
  useEffect(() => {
    loadHike();
  }, [loadHike]);

  /**
   * Delete hike with confirmation
   */
  const deleteHike = useCallback(async (): Promise<boolean> => {
    return new Promise((resolve) => {
      Alert.alert(
        'Delete Hike',
        `Are you sure you want to delete "${hike?.name}"? This action cannot be undone.`,
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => resolve(false),
          },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              try {
                startDeleting();
                await hikeRepository.delete(hikeId);
                console.log('✅ Hike deleted:', hikeId);
                Alert.alert('Success', 'Hike deleted successfully');
                resolve(true);
              } catch (error) {
                console.error('❌ Error deleting hike:', error);
                Alert.alert('Error', 'Failed to delete hike');
                resolve(false);
              } finally {
                stopDeleting();
              }
            },
          },
        ]
      );
    });
  }, [hike, hikeId, startDeleting, stopDeleting]);

  /**
   * Format date
   */
  const formatDate = useCallback((dateString: string): string => {
    return hikeService.formatDate(dateString, 'long');
  }, []);

  /**
   * Get difficulty color
   */
  const getDifficultyColor = useCallback((difficulty: string): string => {
    return hikeService.getDifficultyColor(difficulty);
  }, []);

  /**
   * Get map region for displaying route
   */
  const getMapRegion = useCallback(() => {
    if (!hike) return null;

    return {
      latitude: (hike.startLat + hike.endLat) / 2,
      longitude: (hike.startLng + hike.endLng) / 2,
      latitudeDelta: Math.abs(hike.startLat - hike.endLat) * 2.5 || 0.1,
      longitudeDelta: Math.abs(hike.startLng - hike.endLng) * 2.5 || 0.1,
    };
  }, [hike]);

  return {
    // State
    hike,
    routeCoordinates,
    loading,
    loadingRoute,
    deleting,
    
    // Computed
    mapRegion: getMapRegion(),
    
    // Actions
    deleteHike,
    formatDate,
    getDifficultyColor,
  };
};