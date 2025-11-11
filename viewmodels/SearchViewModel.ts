/**
 * SearchViewModel
 * Manages search and filter logic for hikes
 */

import { Hike } from '@/models/Hike';
import { hikeRepository } from '@/repositories/HikeRepository';
import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useViewState } from './BaseViewModel';

type FilterType = 'all' | 'name' | 'location' | 'date' | 'length';

export const useSearchViewModel = () => {
  // State
  const [allHikes, setAllHikes] = useState<Hike[]>([]);
  const [filteredHikes, setFilteredHikes] = useState<Hike[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [minLength, setMinLength] = useState('');
  const [maxLength, setMaxLength] = useState('');
  const { loading, startLoading, stopLoading } = useViewState();

  /**
   * Load all hikes
   */
  const loadHikes = useCallback(async () => {
    try {
      startLoading();
      const data = await hikeRepository.getAll();
      setAllHikes(data);
      setFilteredHikes(data);
      console.log(`🔍 Loaded ${data.length} hikes for search`);
    } catch (error) {
      console.error('❌ Error loading hikes:', error);
      Alert.alert('Error', 'Failed to load hikes');
    } finally {
      stopLoading();
    }
  }, [startLoading, stopLoading]);

  /**
   * Apply filters based on active filter type
   */
  const applyFilters = useCallback(() => {
    let results = [...allHikes];

    switch (activeFilter) {
      case 'name':
        if (searchQuery.trim()) {
          results = results.filter(hike =>
            hike.name.toLowerCase().includes(searchQuery.toLowerCase())
          );
        }
        break;

      case 'location':
        if (searchQuery.trim()) {
          results = results.filter(hike =>
            hike.startLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
            hike.endLocation.toLowerCase().includes(searchQuery.toLowerCase())
          );
        }
        break;

      case 'date':
        if (startDate) {
          results = results.filter(hike => {
            const hikeDate = new Date(hike.date);
            return hikeDate >= startDate;
          });
        }
        if (endDate) {
          results = results.filter(hike => {
            const hikeDate = new Date(hike.date);
            return hikeDate <= endDate;
          });
        }
        break;

      case 'length':
        if (minLength) {
          results = results.filter(hike => hike.length >= parseFloat(minLength));
        }
        if (maxLength) {
          results = results.filter(hike => hike.length <= parseFloat(maxLength));
        }
        break;

      case 'all':
      default:
        break;
    }

    setFilteredHikes(results);
  }, [activeFilter, searchQuery, startDate, endDate, minLength, maxLength, allHikes]);

  /**
   * Apply filters when dependencies change
   */
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  /**
   * Clear all filters
   */
  const clearFilters = useCallback(() => {
    setActiveFilter('all');
    setSearchQuery('');
    setStartDate(null);
    setEndDate(null);
    setMinLength('');
    setMaxLength('');
    setFilteredHikes(allHikes);
  }, [allHikes]);

  /**
   * Change active filter
   */
  const changeFilter = useCallback((filter: FilterType) => {
    setActiveFilter(filter);
    // Clear previous filter values
    setSearchQuery('');
    setStartDate(null);
    setEndDate(null);
    setMinLength('');
    setMaxLength('');
  }, []);

  /**
   * Update search query
   */
  const updateSearchQuery = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  /**
   * Update date range
   */
  const updateDateRange = useCallback((start: Date | null, end: Date | null) => {
    setStartDate(start);
    setEndDate(end);
  }, []);

  /**
   * Update length range
   */
  const updateLengthRange = useCallback((min: string, max: string) => {
    setMinLength(min);
    setMaxLength(max);
  }, []);

  /**
   * Clear date range
   */
  const clearDateRange = useCallback(() => {
    setStartDate(null);
    setEndDate(null);
  }, []);

  /**
   * Get result count
   */
  const getResultCount = useCallback((): number => {
    return filteredHikes.length;
  }, [filteredHikes]);

  return {
    // State
    filteredHikes,
    loading,
    activeFilter,
    searchQuery,
    startDate,
    endDate,
    minLength,
    maxLength,
    
    // Computed
    resultCount: getResultCount(),
    hasActiveFilter: activeFilter !== 'all',
    
    // Actions
    loadHikes,
    changeFilter,
    updateSearchQuery,
    updateDateRange,
    updateLengthRange,
    clearFilters,
    clearDateRange,
  };
};