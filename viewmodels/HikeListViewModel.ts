/**
 * HikeListViewModel
 * Manages state and logic for the hike list screen
 */

import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import { Hike } from '@/models/Hike';
import { hikeRepository } from '@/repositories/HikeRepository';
import { BaseViewModel, useViewState } from './BaseViewModel';

export const useHikeListViewModel = () => {
  // State
  const [hikes, setHikes] = useState<Hike[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const { loading, startLoading, stopLoading, setErrorMessage } = useViewState();

  /**
   * Load all hikes
   */
  const loadHikes = useCallback(async () => {
    try {
      startLoading();
      const data = await hikeRepository.getAll();
      setHikes(data);
      console.log(`📋 Loaded ${data.length} hikes`);
    } catch (error) {
      console.error('❌ Error loading hikes:', error);
      setErrorMessage('Failed to load hikes');
      Alert.alert('Error', 'Failed to load hikes');
    } finally {
      stopLoading();
    }
  }, [startLoading, stopLoading, setErrorMessage]);

  /**
   * Refresh hikes (pull-to-refresh)
   */
  const refreshHikes = useCallback(async () => {
    try {
      setRefreshing(true);
      await loadHikes();
    } finally {
      setRefreshing(false);
    }
  }, [loadHikes]);

  /**
   * Delete all hikes with confirmation
   */
  const deleteAllHikes = useCallback(() => {
    Alert.alert(
      'Clear All Data',
      'Are you sure you want to delete all hikes? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            try {
              await hikeRepository.deleteAll();
              await loadHikes();
              Alert.alert('Success', 'All hikes deleted');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete hikes');
            }
          },
        },
      ]
    );
  }, [loadHikes]);

  /**
   * Get hike count
   */
  const getHikeCount = useCallback((): number => {
    return hikes.length;
  }, [hikes]);

  /**
   * Navigate to hike detail
   */
  const getHikeNavigationParams = useCallback((hike: Hike) => {
    return { id: hike.id };
  }, []);

  return {
    // State
    hikes,
    loading,
    refreshing,
    
    // Computed
    hikeCount: getHikeCount(),
    
    // Actions
    loadHikes,
    refreshHikes,
    deleteAllHikes,
    getHikeNavigationParams,
  };
};