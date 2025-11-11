/**
 * Add Hike Screen - REFACTORED WITH MVVM
 * Now uses AddHikeViewModel for all logic
 */

import { UI_CONSTANTS } from '@/constants/config';
import { useAddHikeViewModel } from '@/viewmodels/AddHikeViewModel';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

export default function AddHikeScreen() {
  const router = useRouter();

  // ✨ USE VIEWMODEL
  const {
    formData,
    updateField,
    startAutocomplete,
    endAutocomplete,
    showStartAutocomplete,
    showEndAutocomplete,
    handleLocationChange,
    selectAutocomplete,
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
    showDatePicker,
    setShowDatePicker,
    getCurrentLocation,
    saveHike,
    saving,
    loadingData,
    gettingLocation,
    calculatingRoute,
    fetchingWeather,
    loadingStartAutocomplete,
    loadingEndAutocomplete,
  } = useAddHikeViewModel();

  // Local UI state (View-specific, not business logic)
  const [difficultyOpen, setDifficultyOpen] = useState(false);

  // Difficulty dropdown items
  const [difficultyItems] = useState(
    UI_CONSTANTS.DIFFICULTY_OPTIONS.map((opt) => ({
      label: opt,
      value: opt,
    }))
  );

  /**
   * Handle map press - set marker
   */
  const handleMapPress = (event: any) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setTempMarker({ latitude, longitude });
  };

  /**
   * Show confirmation dialog before saving
   */
  const showConfirmDialog = async () => {
    const success = await saveHike();
    if (success) {
      router.back();
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add New Hike</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled={true}
      >
        {/* Name */}
        <View style={styles.section}>
          <Text style={styles.label}>
            Hike Name <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={styles.input}
            value={formData.name}
            onChangeText={(text) => updateField('name', text)}
            placeholder="e.g., Sapa Mountain Trail"
            placeholderTextColor="#999"
          />
        </View>

        {/* Start Location with Autocomplete */}
        <View style={styles.section}>
          <Text style={styles.label}>
            Start Location <Text style={styles.required}>*</Text>
          </Text>
          
          {/* Input with autocomplete */}
          <View style={styles.autocompleteContainer}>
            <TextInput
              style={styles.input}
              value={formData.startLocation}
              onChangeText={(text) => handleLocationChange(text, true)}
              placeholder="Type to search location..."
              placeholderTextColor="#999"
              onFocus={() => {
                if (startAutocomplete.length > 0) {
                  // ViewModel handles this
                }
              }}
            />
            {loadingStartAutocomplete && (
              <View style={styles.autocompleteLoader}>
                <ActivityIndicator size="small" color="#2196F3" />
              </View>
            )}
            
            {/* Autocomplete dropdown */}
            {showStartAutocomplete && startAutocomplete.length > 0 && (
              <View style={styles.autocompleteDropdown}>
                <ScrollView
                  keyboardShouldPersistTaps="handled"
                  nestedScrollEnabled={true}
                >
                  {startAutocomplete.map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.autocompleteItem}
                      onPress={() => selectAutocomplete(item, true)}
                    >
                      <Ionicons name="location-outline" size={20} color="#666" />
                      <Text style={styles.autocompleteText} numberOfLines={2}>
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>

          {/* Action buttons */}
          <View style={styles.locationActions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={getCurrentLocation}
              disabled={gettingLocation}
            >
              {gettingLocation ? (
                <ActivityIndicator size="small" color="#2196F3" />
              ) : (
                <Ionicons name="locate" size={20} color="#2196F3" />
              )}
              <Text style={styles.actionButtonText}>Use Current</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => openMapModal('start')}
            >
              <Ionicons name="map" size={20} color="#4CAF50" />
              <Text style={styles.actionButtonText}>Pick on Map</Text>
            </TouchableOpacity>
          </View>

          {formData.startLat !== 0 && formData.startLng !== 0 && (
            <Text style={styles.coordinatesText}>
              📍 {formData.startLat.toFixed(6)}, {formData.startLng.toFixed(6)}
            </Text>
          )}
        </View>

        {/* End Location with Autocomplete */}
        <View style={styles.section}>
          <Text style={styles.label}>
            End Location <Text style={styles.required}>*</Text>
          </Text>
          
          {/* Input with autocomplete */}
          <View style={styles.autocompleteContainer}>
            <TextInput
              style={styles.input}
              value={formData.endLocation}
              onChangeText={(text) => handleLocationChange(text, false)}
              placeholder="Type to search location..."
              placeholderTextColor="#999"
              onFocus={() => {
                if (endAutocomplete.length > 0) {
                  // ViewModel handles this
                }
              }}
            />
            {loadingEndAutocomplete && (
              <View style={styles.autocompleteLoader}>
                <ActivityIndicator size="small" color="#2196F3" />
              </View>
            )}
            
            {/* Autocomplete dropdown */}
            {showEndAutocomplete && endAutocomplete.length > 0 && (
              <View style={styles.autocompleteDropdown}>
                <ScrollView
                  keyboardShouldPersistTaps="handled"
                  nestedScrollEnabled={true}
                >
                  {endAutocomplete.map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.autocompleteItem}
                      onPress={() => selectAutocomplete(item, false)}
                    >
                      <Ionicons name="location-outline" size={20} color="#666" />
                      <Text style={styles.autocompleteText} numberOfLines={2}>
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>

          {/* Action button */}
          <View style={styles.locationActions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.fullWidthButton]}
              onPress={() => openMapModal('end')}
              disabled={formData.startLat === 0 || formData.startLng === 0}
            >
              <Ionicons name="map" size={20} color={formData.startLat === 0 ? "#999" : "#4CAF50"} />
              <Text style={[styles.actionButtonText, formData.startLat === 0 && styles.disabledText]}>
                Pick on Map
              </Text>
            </TouchableOpacity>
          </View>

          {formData.endLat !== 0 && formData.endLng !== 0 && (
            <Text style={styles.coordinatesText}>
              📍 {formData.endLat.toFixed(6)}, {formData.endLng.toFixed(6)}
            </Text>
          )}

          {formData.startLat === 0 && (
            <Text style={styles.hintError}>Set start location first</Text>
          )}
        </View>

        {/* Route Preview */}
        {routeCoordinates.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.label}>Route Preview</Text>
            <MapView
              style={styles.routePreview}
              provider={PROVIDER_GOOGLE}
              initialRegion={{
                latitude: (formData.startLat + formData.endLat) / 2,
                longitude: (formData.startLng + formData.endLng) / 2,
                latitudeDelta: Math.abs(formData.startLat - formData.endLat) * 2 || 0.1,
                longitudeDelta: Math.abs(formData.startLng - formData.endLng) * 2 || 0.1,
              }}
              scrollEnabled={false}
              zoomEnabled={false}
            >
              <Marker
                coordinate={{ latitude: formData.startLat, longitude: formData.startLng }}
                pinColor="green"
                title="Start"
              />
              <Marker
                coordinate={{ latitude: formData.endLat, longitude: formData.endLng }}
                pinColor="red"
                title="End"
              />
              <Polyline
                coordinates={routeCoordinates}
                strokeColor="#2196F3"
                strokeWidth={3}
              />
            </MapView>
          </View>
        )}

        {/* Length */}
        <View style={styles.section}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>Length (km)</Text>
            {calculatingRoute && (
              <ActivityIndicator size="small" color="#2196F3" />
            )}
          </View>
          <TextInput
            style={[styles.input, styles.disabledInput, formData.length > 0 && styles.inputSuccess]}
            value={formData.length > 0 ? formData.length.toFixed(2) : ''}
            placeholder="0.00"
            placeholderTextColor="#999"
            editable={false}
          />
          <Text style={styles.hint}>
            {formData.length > 0 ? '✓ Auto-calculated from route' : 'Will be calculated automatically'}
          </Text>
        </View>

        {/* Date */}
        <View style={styles.section}>
          <Text style={styles.label}>
            Date <Text style={styles.required}>*</Text>
          </Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.dateText}>
              {formData.date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
            <Ionicons name="calendar-outline" size={20} color="#666" />
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={formData.date}
              mode="date"
              display="default"
              onChange={(event, selectedDate) => {
                setShowDatePicker(false);
                if (selectedDate) updateField('date', selectedDate);
              }}
            />
          )}
        </View>

        {/* Difficulty */}
        <View style={styles.section}>
          <Text style={styles.label}>
            Difficulty <Text style={styles.required}>*</Text>
          </Text>
          <DropDownPicker
            open={difficultyOpen}
            value={formData.difficulty}
            items={difficultyItems}
            setOpen={setDifficultyOpen}
            setValue={(callback) => {
              const value = typeof callback === 'function' ? callback(formData.difficulty) : callback;
              updateField('difficulty', (value || '') as string);
            }}
            style={styles.dropdown}
            dropDownContainerStyle={styles.dropdownContainer}
            placeholder="Select difficulty level"
            placeholderStyle={styles.dropdownPlaceholder}
            listMode="SCROLLVIEW"
            zIndex={3000}
            zIndexInverse={1000}
          />
        </View>

        {/* Parking */}
        <View style={styles.section}>
          <View style={styles.switchRow}>
            <Text style={styles.label}>Parking Available</Text>
            <Switch
              value={formData.parking}
              onValueChange={(value) => updateField('parking', value)}
              trackColor={{ false: '#ccc', true: '#4CAF50' }}
              thumbColor="#fff"
            />
          </View>
          {formData.parking && (
            <TextInput
              style={[styles.input, styles.indentedInput]}
              value={formData.parkingFee}
              onChangeText={(text) => updateField('parkingFee', text)}
              placeholder="Parking fee (optional)"
              keyboardType="numeric"
              placeholderTextColor="#999"
            />
          )}
        </View>

        {/* Weather */}
        <View style={styles.section}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>Weather</Text>
            {fetchingWeather && (
              <ActivityIndicator size="small" color="#2196F3" />
            )}
          </View>
          <TextInput
            style={[styles.input, styles.disabledInput, formData.weather && styles.inputSuccess]}
            value={formData.weather}
            editable={false}
            placeholder="Weather will be fetched automatically"
            placeholderTextColor="#999"
          />
          <Text style={styles.hint}>
            {formData.weather ? '✓ Fetched from end location' : 'Auto-fetched when end location is set'}
          </Text>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.label}>Description (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={formData.description}
            onChangeText={(text) => updateField('description', text)}
            placeholder="Add notes about this hike..."
            placeholderTextColor="#999"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={showConfirmDialog}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={24} color="#fff" />
              <Text style={styles.saveButtonText}>Save Hike</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Map Picker Modal */}
      <Modal
        visible={showMapModal}
        animationType="slide"
        onRequestClose={() => setShowMapModal(false)}
      >
        <View style={styles.modalContainer}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowMapModal(false)}>
              <Ionicons name="close" size={28} color="#333" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              Select {mapModalType === 'start' ? 'Start' : 'End'} Location
            </Text>
            <TouchableOpacity onPress={confirmMapLocation}>
              <Ionicons name="checkmark" size={28} color="#4CAF50" />
            </TouchableOpacity>
          </View>

          {/* Map */}
          <MapView
            style={styles.map}
            provider={PROVIDER_GOOGLE}
            region={mapRegion}
            onRegionChangeComplete={setMapRegion}
            onPress={handleMapPress}
          >
            {/* Show start location if picking end */}
            {mapModalType === 'end' && formData.startLat !== 0 && (
              <Marker
                coordinate={{ latitude: formData.startLat, longitude: formData.startLng }}
                pinColor="green"
                title="Start Location"
              />
            )}

            {/* Current marker */}
            {tempMarker.latitude !== 0 && (
              <Marker
                coordinate={{ latitude: tempMarker.latitude, longitude: tempMarker.longitude }}
                pinColor={mapModalType === 'start' ? 'green' : 'red'}
                title={mapModalType === 'start' ? 'Start Location' : 'End Location'}
                draggable
                onDragEnd={(e) => setTempMarker({
                  latitude: e.nativeEvent.coordinate.latitude,
                  longitude: e.nativeEvent.coordinate.longitude,
                })}
              />
            )}
          </MapView>

          {/* Instructions */}
          <View style={styles.mapInstructions}>
            <Ionicons name="information-circle" size={20} color="#2196F3" />
            <Text style={styles.mapInstructionsText}>
              Tap anywhere on the map to set location, or drag the marker
            </Text>
          </View>
        </View>
      </Modal>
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
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    padding: 16,
    marginTop: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  required: {
    color: '#F44336',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#fff',
  },
  inputSuccess: {
    borderColor: '#4CAF50',
    backgroundColor: '#F1F8F4',
  },
  autocompleteContainer: {
    position: 'relative',
    zIndex: 1000,
  },
  autocompleteLoader: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
  autocompleteDropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderTopWidth: 0,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    maxHeight: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 1001,
  },
  autocompleteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    gap: 10,
  },
  autocompleteText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  locationActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  fullWidthButton: {
    flex: 1,
  },
  actionButtonText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  disabledText: {
    color: '#999',
  },
  coordinatesText: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 8,
    fontFamily: 'monospace',
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  hintError: {
    fontSize: 12,
    color: '#F44336',
    marginTop: 4,
  },
  routePreview: {
    height: 200,
    borderRadius: 8,
    overflow: 'hidden',
  },
  dateButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fff',
  },
  dateText: {
    fontSize: 16,
    color: '#333',
  },
  dropdown: {
    borderColor: '#ddd',
    borderRadius: 8,
  },
  dropdownPlaceholder: {
    color: '#999',
  },
  dropdownContainer: {
    borderColor: '#ddd',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  indentedInput: {
    marginTop: 12,
  },
  disabledInput: {
    backgroundColor: '#f5f5f5',
    color: '#666',
  },
  textArea: {
    height: 100,
    paddingTop: 12,
  },
  saveButton: {
    flexDirection: 'row',
    backgroundColor: '#2196F3',
    marginHorizontal: 16,
    marginTop: 24,
    padding: 16,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  saveButtonDisabled: {
    backgroundColor: '#999',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  map: {
    flex: 1,
  },
  mapInstructions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E3F2FD',
    padding: 16,
    margin: 16,
    borderRadius: 8,
  },
  mapInstructionsText: {
    flex: 1,
    fontSize: 14,
    color: '#1976D2',
  },
});

