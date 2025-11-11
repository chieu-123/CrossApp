/**
 * Hike Repository
 * Abstract data access layer - separates data operations from business logic
 */

import * as hikeDAO from '@/database/hikeDAO';
import { Hike } from '@/models/Hike';

export class HikeRepository {
  /**
   * Get all hikes
   */
  async getAll(): Promise<Hike[]> {
    return await hikeDAO.getAllHikes();
  }

  /**
   * Get hike by ID
   */
  async getById(id: number): Promise<Hike | null> {
    return await hikeDAO.getHikeById(id);
  }

  /**
   * Create new hike
   */
  async create(hike: Omit<Hike, 'id' | 'createdAt'>): Promise<number> {
    return await hikeDAO.insertHike(hike as Hike);
  }

  /**
   * Update existing hike
   */
  async update(id: number, hike: Omit<Hike, 'id' | 'createdAt'>): Promise<void> {
    await hikeDAO.updateHike(id, hike as Hike);
  }

  /**
   * Delete hike
   */
  async delete(id: number): Promise<void> {
    await hikeDAO.deleteHike(id);
  }

  /**
   * Delete all hikes
   */
  async deleteAll(): Promise<void> {
    await hikeDAO.deleteAllHikes();
  }

  /**
   * Search hikes by name
   */
  async searchByName(query: string): Promise<Hike[]> {
    return await hikeDAO.searchHikesByName(query);
  }

  /**
   * Search hikes by location
   */
  async searchByLocation(query: string): Promise<Hike[]> {
    return await hikeDAO.searchHikesByLocation(query);
  }

  /**
   * Filter hikes by date range
   */
  async filterByDateRange(startDate: string, endDate: string): Promise<Hike[]> {
    return await hikeDAO.filterHikesByDateRange(startDate, endDate);
  }

  /**
   * Filter hikes by length range
   */
  async filterByLengthRange(minLength?: number, maxLength?: number): Promise<Hike[]> {
    const allHikes = await this.getAll();
    
    return allHikes.filter(hike => {
      if (minLength !== undefined && hike.length < minLength) return false;
      if (maxLength !== undefined && hike.length > maxLength) return false;
      return true;
    });
  }

  /**
   * Get statistics
   */
  async getStatistics(): Promise<{
    totalHikes: number;
    totalDistance: number;
    averageDistance: number;
  }> {
    const hikes = await this.getAll();
    const totalDistance = hikes.reduce((sum, hike) => sum + hike.length, 0);
    
    return {
      totalHikes: hikes.length,
      totalDistance,
      averageDistance: hikes.length > 0 ? totalDistance / hikes.length : 0,
    };
  }
}

// Singleton instance
export const hikeRepository = new HikeRepository();