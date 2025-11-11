/**
 * Home Screen - REFACTORED WITH MVVM
 * Now uses HikeListViewModel for all logic
 */

import HikeCard from '@/components/HikeCard';
import { useHikeListViewModel } from '@/viewmodels/HikeListViewModel';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function HomeScreen() {
  const router = useRouter();

  // ✨ USE VIEWMODEL
  const {
    hikes,
    loading,
    refreshing,
    hikeCount,
    loadHikes,
    refreshHikes,
    deleteAllHikes,
  } = useHikeListViewModel();

  // Load hikes when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadHikes();
    }, [loadHikes])
  );

  const handleAddHike = () => {
    router.push('/add-hike');
  };

  const handleHikePress = (hikeId: number) => {
    console.log('🎯 Navigating to hike detail, ID:', hikeId);
    router.push(`/hike-detail?id=${hikeId}`);
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="map-outline" size={80} color="#ccc" />
      <Text style={styles.emptyTitle}>No Hikes Yet</Text>
      <Text style={styles.emptyText}>
        Start tracking your hiking adventures by adding your first hike!
      </Text>
      <TouchableOpacity style={styles.addButton} onPress={handleAddHike}>
        <Ionicons name="add-circle" size={24} color="#fff" />
        <Text style={styles.addButtonText}>Add Your First Hike</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>🏔️ M-Hike</Text>
            <Text style={styles.headerSubtitle}>Loading...</Text>
          </View>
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
        <View>
          <Text style={styles.headerTitle}>🏔️ M-Hike</Text>
          <Text style={styles.headerSubtitle}>{hikeCount} hikes tracked</Text>
        </View>
        <View style={styles.headerActions}>
          {hikes.length > 0 && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={deleteAllHikes}
            >
              <Ionicons name="trash-outline" size={24} color="#F44336" />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.iconButton, styles.addIconButton]}
            onPress={handleAddHike}
          >
            <Ionicons name="add" size={28} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* List */}
      <FlatList
        data={hikes}
        keyExtractor={(item) => item.id?.toString() || '0'}
        renderItem={({ item }) => (
          <HikeCard hike={item} onPress={() => handleHikePress(item.id!)} />
        )}
        contentContainerStyle={
          hikes.length === 0 ? styles.emptyList : styles.list
        }
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refreshHikes} />
        }
      />
    </View>
  );
}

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
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addIconButton: {
    backgroundColor: '#2196F3',
  },
  list: {
    paddingVertical: 8,
  },
  emptyList: {
    flexGrow: 1,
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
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
    marginBottom: 32,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2196F3',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 25,
    gap: 8,
    marginBottom: 8,
  },
  
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
