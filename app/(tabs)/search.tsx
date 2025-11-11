/**
 * Search Screen - REFACTORED WITH MVVM
 * Now uses SearchViewModel for all logic
 */

import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import HikeCard from '@/components/HikeCard';
import { useSearchViewModel } from '@/viewmodels/SearchViewModel';

type FilterType = 'all' | 'name' | 'location' | 'date' | 'length';

export default function SearchScreen() {
  const router = useRouter();

  // ✨ USE VIEWMODEL
  const {
    filteredHikes,
    loading,
    activeFilter,
    searchQuery,
    startDate,
    endDate,
    minLength,
    maxLength,
    resultCount,
    hasActiveFilter,
    loadHikes,
    changeFilter,
    updateSearchQuery,
    updateDateRange,
    updateLengthRange,
    clearFilters,
    clearDateRange,
  } = useSearchViewModel();

  // Local UI state (View-specific, not business logic)
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  // Load hikes on focus
  useFocusEffect(
    useCallback(() => {
      loadHikes();
    }, [loadHikes])
  );

  const handleHikePress = (hikeId: number) => {
    router.push(`/hike-detail?id=${hikeId}`);
  };

  /**
   * Render filter chips
   */
  const FilterChips = () => {
    const filters: Array<{id: FilterType, icon: string, label: string}> = [
      { id: 'all', icon: 'apps', label: 'All' },
      { id: 'name', icon: 'text', label: 'Name' },
      { id: 'location', icon: 'location', label: 'Location' },
      { id: 'date', icon: 'calendar', label: 'Date' },
      { id: 'length', icon: 'walk', label: 'Distance' },
    ];

    return (
      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          data={filters}
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScrollContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.filterChip, activeFilter === item.id && styles.filterChipActive]}
              onPress={() => changeFilter(item.id)}
            >
              <Ionicons 
                name={item.icon as any} 
                size={18} 
                color={activeFilter === item.id ? '#fff' : '#666'} 
              />
              <Text style={[styles.filterChipText, activeFilter === item.id && styles.filterChipTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>
    );
  };

  /**
   * Render filter panel based on active filter
   */
  const FilterPanel = () => {
    if (activeFilter === 'all') return null;

    switch (activeFilter) {
      case 'name':
        return (
          <View style={styles.filterPanel}>
            <Text style={styles.filterLabel}>Search by Name</Text>
            <View style={styles.searchBar}>
              <Ionicons name="search" size={20} color="#999" />
              <TextInput
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={updateSearchQuery}
                placeholder="Enter hike name..."
                placeholderTextColor="#999"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => updateSearchQuery('')}>
                  <Ionicons name="close-circle" size={20} color="#999" />
                </TouchableOpacity>
              )}
            </View>
          </View>
        );

      case 'location':
        return (
          <View style={styles.filterPanel}>
            <Text style={styles.filterLabel}>Search by Location</Text>
            <View style={styles.searchBar}>
              <Ionicons name="location" size={20} color="#999" />
              <TextInput
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={updateSearchQuery}
                placeholder="Enter location..."
                placeholderTextColor="#999"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => updateSearchQuery('')}>
                  <Ionicons name="close-circle" size={20} color="#999" />
                </TouchableOpacity>
              )}
            </View>
            <Text style={styles.hint}>Searches in both start and end locations</Text>
          </View>
        );

      case 'date':
        return (
          <View style={styles.filterPanel}>
            <Text style={styles.filterLabel}>Filter by Date Range</Text>
            
            <View style={styles.dateRow}>
              <View style={styles.dateColumn}>
                <Text style={styles.dateLabel}>From</Text>
                <TouchableOpacity
                  style={styles.dateButton}
                  onPress={() => setShowStartDatePicker(true)}
                >
                  <Ionicons name="calendar-outline" size={18} color="#666" />
                  <Text style={styles.dateButtonText}>
                    {startDate ? startDate.toLocaleDateString() : 'Select date'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.dateColumn}>
                <Text style={styles.dateLabel}>To</Text>
                <TouchableOpacity
                  style={styles.dateButton}
                  onPress={() => setShowEndDatePicker(true)}
                >
                  <Ionicons name="calendar-outline" size={18} color="#666" />
                  <Text style={styles.dateButtonText}>
                    {endDate ? endDate.toLocaleDateString() : 'Select date'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {(startDate || endDate) && (
              <TouchableOpacity
                style={styles.clearDatesButton}
                onPress={clearDateRange}
              >
                <Text style={styles.clearDatesText}>Clear dates</Text>
              </TouchableOpacity>
            )}

            {showStartDatePicker && (
              <DateTimePicker
                value={startDate || new Date()}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowStartDatePicker(false);
                  if (selectedDate) {
                    updateDateRange(selectedDate, endDate);
                  }
                }}
              />
            )}

            {showEndDatePicker && (
              <DateTimePicker
                value={endDate || new Date()}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowEndDatePicker(false);
                  if (selectedDate) {
                    updateDateRange(startDate, selectedDate);
                  }
                }}
              />
            )}
          </View>
        );

      case 'length':
        return (
          <View style={styles.filterPanel}>
            <Text style={styles.filterLabel}>Filter by Distance (km)</Text>
            
            <View style={styles.rangeRow}>
              <View style={styles.rangeColumn}>
                <Text style={styles.rangeLabel}>Min</Text>
                <TextInput
                  style={styles.rangeInput}
                  value={minLength}
                  onChangeText={(text) => updateLengthRange(text, maxLength)}
                  placeholder="0"
                  keyboardType="decimal-pad"
                  placeholderTextColor="#999"
                />
              </View>

              <Text style={styles.rangeSeparator}>to</Text>

              <View style={styles.rangeColumn}>
                <Text style={styles.rangeLabel}>Max</Text>
                <TextInput
                  style={styles.rangeInput}
                  value={maxLength}
                  onChangeText={(text) => updateLengthRange(minLength, text)}
                  placeholder="100"
                  keyboardType="decimal-pad"
                  placeholderTextColor="#999"
                />
              </View>
            </View>

            {(minLength || maxLength) && (
              <Text style={styles.hint}>
                Showing hikes between {minLength || '0'}km and {maxLength || '∞'}km
              </Text>
            )}
          </View>
        );

      default:
        return null;
    }
  };

  /**
   * List header
   */
  const ListHeaderComponent = () => (
    <>
      <FilterChips />
      <FilterPanel />
      <View style={styles.resultsBar}>
        <Text style={styles.resultsText}>
          Found {resultCount} {resultCount === 1 ? 'hike' : 'hikes'}
        </Text>
        {hasActiveFilter && (
          <View style={styles.activeFilterBadge}>
            <Text style={styles.activeFilterText}>
              Filtering by {activeFilter}
            </Text>
          </View>
        )}
      </View>
    </>
  );

  /**
   * Empty component
   */
  const EmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="search-outline" size={80} color="#ccc" />
      <Text style={styles.emptyTitle}>No hikes found</Text>
      <Text style={styles.emptyText}>
        {activeFilter === 'all' 
          ? 'Add your first hike to get started!' 
          : 'Try adjusting your filters'}
      </Text>
      {hasActiveFilter && (
        <TouchableOpacity style={styles.clearButton} onPress={clearFilters}>
          <Text style={styles.clearButtonText}>Clear Filters</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🔍 Search Hikes</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Loading hikes...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🔍 Search Hikes</Text>
        {hasActiveFilter && (
          <TouchableOpacity onPress={clearFilters} style={styles.clearAllButton}>
            <Text style={styles.clearAllText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Main List */}
      <FlatList
        data={filteredHikes}
        keyExtractor={(item) => item.id?.toString() || '0'}
        renderItem={({ item }) => (
          <HikeCard hike={item} onPress={() => handleHikePress(item.id!)} />
        )}
        ListHeaderComponent={ListHeaderComponent}
        ListEmptyComponent={EmptyComponent}
        contentContainerStyle={filteredHikes.length === 0 ? styles.emptyList : styles.list}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}

// Styles unchanged
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  clearAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
  },
  clearAllText: {
    fontSize: 14,
    color: '#F44336',
    fontWeight: '600',
  },
  filterContainer: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filterScrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100,
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    marginRight: 10,
    gap: 6,
  },
  filterChipActive: {
    backgroundColor: '#2196F3',
  },
  filterChipText: {
    fontSize: 15,
    color: '#666',
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#fff',
  },
  filterPanel: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    padding: 4,
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateColumn: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    fontWeight: '500',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    gap: 8,
    minHeight: 44,
  },
  dateButtonText: {
    fontSize: 14,
    color: '#333',
  },
  clearDatesButton: {
    marginTop: 12,
    alignSelf: 'flex-start',
  },
  clearDatesText: {
    fontSize: 14,
    color: '#F44336',
    fontWeight: '500',
  },
  rangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rangeColumn: {
    flex: 1,
  },
  rangeLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    fontWeight: '500',
  },
  rangeInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    minHeight: 44,
  },
  rangeSeparator: {
    fontSize: 16,
    color: '#999',
    paddingTop: 24,
    fontWeight: '600',
  },
  resultsBar: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  resultsText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  activeFilterBadge: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeFilterText: {
    fontSize: 12,
    color: '#1976D2',
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  list: {
    paddingVertical: 8,
  },
  emptyList: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    minHeight: 400,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  clearButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});