import { db } from './db';

export interface Hike {
  id?: number;
  name: string;
  startLocation: string;
  endLocation: string;
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  length: number;
  date: string;
  parking: number; // 0 or 1
  parkingFee: number;
  difficulty: string;
  description?: string;
  weather?: string;
  createdAt?: string;
}

/**
 * Insert a new hike into the database
 */
export const insertHike = async (hike: Hike): Promise<number> => {
  try {
    const result = await db.runAsync(
      `INSERT INTO hikes (
        name, startLocation, endLocation,
        startLat, startLng, endLat, endLng,
        length, date, parking, parkingFee,
        difficulty, description, weather
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        hike.name,
        hike.startLocation,
        hike.endLocation,
        hike.startLat,
        hike.startLng,
        hike.endLat,
        hike.endLng,
        hike.length,
        hike.date,
        hike.parking,
        hike.parkingFee,
        hike.difficulty,
        hike.description || '',
        hike.weather || '',
      ]
    );
    
    console.log('✅ Hike inserted with ID:', result.lastInsertRowId);
    return result.lastInsertRowId;
  } catch (error) {
    console.error('❌ Error inserting hike:', error);
    throw error;
  }
};

/**
 * Get all hikes from database
 */
export const getAllHikes = async (): Promise<Hike[]> => {
  try {
    const hikes = await db.getAllAsync<Hike>(
      'SELECT * FROM hikes ORDER BY createdAt DESC'
    );
    console.log(`📋 Retrieved ${hikes.length} hikes`);
    return hikes;
  } catch (error) {
    console.error('❌ Error getting all hikes:', error);
    throw error;
  }
};

/**
 * Get a single hike by ID
 */
export const getHikeById = async (id: number): Promise<Hike | null> => {
  try {
    const hike = await db.getFirstAsync<Hike>(
      'SELECT * FROM hikes WHERE id = ?',
      [id]
    );
    return hike || null;
  } catch (error) {
    console.error('❌ Error getting hike by ID:', error);
    throw error;
  }
};

/**
 * Search hikes by name
 */
export const searchHikesByName = async (query: string): Promise<Hike[]> => {
  try {
    const hikes = await db.getAllAsync<Hike>(
      'SELECT * FROM hikes WHERE name LIKE ? ORDER BY createdAt DESC',
      [`%${query}%`]
    );
    console.log(`🔍 Found ${hikes.length} hikes matching "${query}"`);
    return hikes;
  } catch (error) {
    console.error('❌ Error searching hikes by name:', error);
    throw error;
  }
};

/**
 * Search hikes by location
 */
export const searchHikesByLocation = async (query: string): Promise<Hike[]> => {
  try {
    const hikes = await db.getAllAsync<Hike>(
      `SELECT * FROM hikes 
       WHERE startLocation LIKE ? OR endLocation LIKE ?
       ORDER BY createdAt DESC`,
      [`%${query}%`, `%${query}%`]
    );
    console.log(`📍 Found ${hikes.length} hikes at location "${query}"`);
    return hikes;
  } catch (error) {
    console.error('❌ Error searching hikes by location:', error);
    throw error;
  }
};

/**
 * Filter hikes by date range
 */
export const filterHikesByDateRange = async (
  startDate: string,
  endDate: string
): Promise<Hike[]> => {
  try {
    const hikes = await db.getAllAsync<Hike>(
      'SELECT * FROM hikes WHERE date BETWEEN ? AND ? ORDER BY date DESC',
      [startDate, endDate]
    );
    console.log(`📅 Found ${hikes.length} hikes between ${startDate} and ${endDate}`);
    return hikes;
  } catch (error) {
    console.error('❌ Error filtering hikes by date:', error);
    throw error;
  }
};


/**
 * Update an existing hike
 */
export const updateHike = async (id: number, hike: Hike): Promise<void> => {
  try {
    await db.runAsync(
      `UPDATE hikes SET
        name = ?, startLocation = ?, endLocation = ?,
        startLat = ?, startLng = ?, endLat = ?, endLng = ?,
        length = ?, date = ?, parking = ?, parkingFee = ?,
        difficulty = ?, description = ?, weather = ?
       WHERE id = ?`,
      [
        hike.name,
        hike.startLocation,
        hike.endLocation,
        hike.startLat,
        hike.startLng,
        hike.endLat,
        hike.endLng,
        hike.length,
        hike.date,
        hike.parking,
        hike.parkingFee,
        hike.difficulty,
        hike.description || '',
        hike.weather || '',
        id,
      ]
    );
    console.log('Hike updated:', id);
  } catch (error) {
    console.error('Error updating hike:', error);
    throw error;
  }
};


/**
 * Delete a hike by ID
 */
export const deleteHike = async (id: number): Promise<void> => {
  try {
    await db.runAsync('DELETE FROM hikes WHERE id = ?', [id]);
    console.log('Hike deleted:', id);
  } catch (error) {
    console.error('Error deleting hike:', error);
    throw error;
  }
};

/**
 * Delete all hikes
 */
export const deleteAllHikes = async (): Promise<void> => {
  try {
    await db.runAsync('DELETE FROM hikes');
    console.log('All hikes deleted');
  } catch (error) {
    console.error('Error deleting all hikes:', error);
    throw error;
  }
};