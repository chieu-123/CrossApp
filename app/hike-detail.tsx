/**
 * Hike Detail Screen - REFACTORED WITH MVVM
 * Now uses HikeDetailViewModel for all logic
 */

import { useHikeDetailViewModel } from '@/viewmodels/HikeDetailViewModel';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

export default function HikeDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const hikeId = parseInt(params.id as string);

  // ✨ USE VIEWMODEL
  const {
    hike,
    routeCoordinates,
    loading,
    loadingRoute,
    deleting,
    mapRegion,
    deleteHike,
    formatDate,
    getDifficultyColor,
  } = useHikeDetailViewModel(hikeId);

  /**
   * Handle edit hike
   */
  const handleEdit = () => {
    router.push({
      pathname: '/edit-hike',
      params: { id: hikeId },
    });
  };

  /**
   * Handle delete hike
   */
  const handleDelete = async () => {
    const success = await deleteHike();
    if (success) {
      router.back();
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Loading hike details...</Text>
      </View>
    );
  }

  if (!hike) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="alert-circle-outline" size={64} color="#999" />
        <Text style={styles.loadingText}>Hike not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hike Details</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleEdit} style={styles.iconButton}>
            <Ionicons name="create-outline" size={24} color="#2196F3" />
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={handleDelete} 
            style={styles.iconButton}
            disabled={deleting}
          >
            {deleting ? (
              <ActivityIndicator size="small" color="#F44336" />
            ) : (
              <Ionicons name="trash-outline" size={24} color="#F44336" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Map */}
        {hike.startLat && hike.startLng && hike.endLat && hike.endLng && mapRegion && (
          <View style={styles.mapSection}>
            <MapView
              style={styles.map}
              provider={PROVIDER_GOOGLE}
              initialRegion={mapRegion}
            >
              {/* Start Marker */}
              <Marker
                coordinate={{ latitude: hike.startLat, longitude: hike.startLng }}
                pinColor="green"
                title="Start"
                description={hike.startLocation}
              />

              {/* End Marker */}
              <Marker
                coordinate={{ latitude: hike.endLat, longitude: hike.endLng }}
                pinColor="red"
                title="End"
                description={hike.endLocation}
              />

              {/* Route Polyline */}
              {routeCoordinates.length > 0 && (
                <Polyline
                  coordinates={routeCoordinates}
                  strokeColor="#2196F3"
                  strokeWidth={4}
                />
              )}
            </MapView>
            
            {loadingRoute && (
              <View style={styles.mapLoading}>
                <ActivityIndicator size="small" color="#2196F3" />
                <Text style={styles.mapLoadingText}>Loading route...</Text>
              </View>
            )}
          </View>
        )}

        {/* Title and Difficulty */}
        <View style={styles.section}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{hike.name}</Text>
            <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(hike.difficulty) }]}>
              <Text style={styles.difficultyText}>{hike.difficulty}</Text>
            </View>
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Ionicons name="walk-outline" size={28} color="#2196F3" />
            <Text style={styles.statValue}>{hike.length.toFixed(2)} km</Text>
            <Text style={styles.statLabel}>Distance</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="calendar-outline" size={28} color="#4CAF50" />
            <Text style={styles.statValue}>{new Date(hike.date).getDate()}</Text>
            <Text style={styles.statLabel}>
              {new Date(hike.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
            </Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons 
              name={hike.parking ? "car" : "car-outline"} 
              size={28} 
              color={hike.parking ? "#4CAF50" : "#999"} 
            />
            <Text style={styles.statValue}>{hike.parking ? 'Yes' : 'No'}</Text>
            <Text style={styles.statLabel}>Parking</Text>
          </View>
        </View>

        {/* Date */}
        <View style={styles.section}>
          <View style={styles.infoRow}>
            <Ionicons name="calendar" size={20} color="#666" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Date</Text>
              <Text style={styles.infoValue}>{formatDate(hike.date)}</Text>
            </View>
          </View>
        </View>

        {/* Locations */}
        <View style={styles.section}>
          <View style={styles.infoRow}>
            <Ionicons name="navigate-circle" size={20} color="#4CAF50" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Start Location</Text>
              <Text style={styles.infoValue}>{hike.startLocation}</Text>
              {hike.startLat && hike.startLng && (
                <Text style={styles.coordinates}>
                  {hike.startLat.toFixed(6)}, {hike.startLng.toFixed(6)}
                </Text>
              )}
            </View>
          </View>

          <View style={[styles.infoRow, styles.infoRowMargin]}>
            <Ionicons name="flag" size={20} color="#F44336" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>End Location</Text>
              <Text style={styles.infoValue}>{hike.endLocation}</Text>
              {hike.endLat && hike.endLng && (
                <Text style={styles.coordinates}>
                  {hike.endLat.toFixed(6)}, {hike.endLng.toFixed(6)}
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Parking Details */}
        {hike.parking === 1 && (
          <View style={styles.section}>
            <View style={styles.infoRow}>
              <Ionicons name="car" size={20} color="#4CAF50" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Parking Available</Text>
                {hike.parkingFee > 0 && (
                  <Text style={styles.infoValue}>Fee: ${hike.parkingFee.toFixed(2)}</Text>
                )}
              </View>
            </View>
          </View>
        )}

        {/* Weather */}
        {hike.weather && (
          <View style={styles.section}>
            <View style={styles.infoRow}>
              <Ionicons name="partly-sunny" size={20} color="#FF9800" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Weather</Text>
                <Text style={styles.infoValue}>{hike.weather}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Description */}
        {hike.description && (
          <View style={styles.section}>
            <View style={styles.descriptionHeader}>
              <Ionicons name="document-text" size={20} color="#666" />
              <Text style={styles.infoLabel}>Description</Text>
            </View>
            <Text style={styles.description}>{hike.description}</Text>
          </View>
        )}

        {/* Created At */}
        {hike.createdAt && (
          <View style={styles.section}>
            <Text style={styles.metaText}>
              Added on {new Date(hike.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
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
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    textAlign: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  mapSection: {
    height: 300,
    backgroundColor: '#fff',
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  mapLoading: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 8,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mapLoadingText: {
    fontSize: 12,
    color: '#666',
  },
  section: {
    backgroundColor: '#fff',
    padding: 16,
    marginTop: 12,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  difficultyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  difficultyText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 16,
    marginTop: 12,
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  infoRowMargin: {
    marginTop: 16,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  coordinates: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
    fontFamily: 'monospace',
  },
  descriptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
  },
  metaText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
});