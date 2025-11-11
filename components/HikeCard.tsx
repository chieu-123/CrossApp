/**
 * HikeCard Component
 * Displays a single hike item in the list
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Hike } from '@/database/hikeDAO';
import { Ionicons } from '@expo/vector-icons';

interface HikeCardProps {
  hike: Hike;
  onPress: () => void;
}

export default function HikeCard({ hike, onPress }: HikeCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>
          {hike.name}
        </Text>
        <View style={[styles.difficultyBadge, getDifficultyColor(hike.difficulty)]}>
          <Text style={styles.difficultyText}>{hike.difficulty}</Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="location-outline" size={16} color="#666" />
        <Text style={styles.infoText} numberOfLines={1}>
          {hike.startLocation} → {hike.endLocation}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="calendar-outline" size={16} color="#666" />
        <Text style={styles.infoText}>{formatDate(hike.date)}</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.stat}>
          <Ionicons name="walk-outline" size={18} color="#2196F3" />
          <Text style={styles.statText}>{hike.length.toFixed(1)} km</Text>
        </View>

        {hike.parking === 1 && (
          <View style={styles.stat}>
            <Ionicons name="car-outline" size={18} color="#4CAF50" />
            <Text style={styles.statText}>Parking</Text>
          </View>
        )}

        {hike.weather && (
          <View style={styles.stat}>
            <Ionicons name="partly-sunny-outline" size={18} color="#FF9800" />
            <Text style={styles.statText} numberOfLines={1}>
              {hike.weather}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

// Helper functions
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  });
};

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty.toLowerCase()) {
    case 'easy':
      return { backgroundColor: '#4CAF50' };
    case 'medium':
      return { backgroundColor: '#FF9800' };
    case 'hard':
      return { backgroundColor: '#F44336' };
    default:
      return { backgroundColor: '#9E9E9E' };
  }
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  difficultyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  difficultyText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    flexWrap: 'wrap',
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 4,
  },
  statText: {
    marginLeft: 4,
    fontSize: 13,
    color: '#666',
  },
});