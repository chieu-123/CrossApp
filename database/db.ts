import * as SQLite from 'expo-sqlite';
import { APP_CONFIG } from '@/constants/config';

export const db = SQLite.openDatabaseSync(APP_CONFIG.DATABASE_NAME);

export const initDatabase = async (): Promise<void> => {
  try {
    console.log('🗄️ Initializing database...');
    
    // Create hikes table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS hikes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        startLocation TEXT NOT NULL,
        endLocation TEXT NOT NULL,
        startLat REAL,
        startLng REAL,
        endLat REAL,
        endLng REAL,
        length REAL,
        date TEXT NOT NULL,
        parking INTEGER NOT NULL,
        parkingFee REAL DEFAULT 0,
        difficulty TEXT NOT NULL,
        description TEXT,
        weather TEXT,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    console.log('Database initialized successfully!');
    
    // Log table info for debugging
    const result = await db.getAllAsync('SELECT * FROM sqlite_master WHERE type="table"');
    console.log('Tables:', result);
    
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
};

export const dropAllTables = async (): Promise<void> => {
  try {
    await db.execAsync('DROP TABLE IF EXISTS hikes;');
    console.log('All tables dropped');
  } catch (error) {
    console.error('Error dropping tables:', error);
    throw error;
  }
};

/**
 * Reset database (drop and recreate)
 */
export const resetDatabase = async (): Promise<void> => {
  try {
    console.log('Resetting database...');
    await dropAllTables();
    await initDatabase();
    console.log('Database reset complete!');
  } catch (error) {
    console.error('Error resetting database:', error);
    throw error;
  }
};

/**
 * Get database statistics
 */
export const getDatabaseStats = async (): Promise<{ totalHikes: number }> => {
  try {
    const result = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM hikes'
    );
    return {
      totalHikes: result?.count || 0,
    };
  } catch (error) {
    console.error('Error getting database stats:', error);
    return { totalHikes: 0 };
  }
};