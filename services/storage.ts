import * as SQLite from 'expo-sqlite';

export interface ScanRecord {
    id?: number;
    barcode: string;
    product_name: string;
    brand: string;
    score: number;
    analysis_json: string;
    timestamp: string;
    is_favorite?: number;
}

let db: SQLite.SQLiteDatabase | null = null;

/**
 * Ensures the database is initialized and returns the database instance.
 * Implements a guard pattern to handle cases where initialization might fail.
 */
async function getDb(): Promise<SQLite.SQLiteDatabase> {
    if (db) return db;

    try {
        db = await SQLite.openDatabaseAsync('foodscanner.db');
        await db.execAsync(`
            PRAGMA journal_mode = WAL;
            CREATE TABLE IF NOT EXISTS scans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                barcode TEXT,
                product_name TEXT,
                brand TEXT,
                score INTEGER,
                analysis_json TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                is_favorite INTEGER DEFAULT 0
            );
        `);
        return db;
    } catch (error) {
        console.error('Critical: Failed to initialize database:', error);
        throw new Error('Database initialization failed');
    }
}

// Keep initDatabase for app startup in _layout.tsx
export async function initDatabase() {
    try {
        await getDb();
        console.log('Database connection established');
    } catch (error) {
        // Handled in getDb
    }
}

export async function saveScan(record: Omit<ScanRecord, 'id' | 'timestamp' | 'is_favorite'>): Promise<number | null> {
    try {
        const connection = await getDb();
        if (!connection) {
            console.error("Database connection is undefined.");
            return null;
        }

        const result = await connection.runAsync(
            'INSERT INTO scans (barcode, product_name, brand, score, analysis_json) VALUES (?, ?, ?, ?, ?)',
            [record.barcode, record.product_name, record.brand, record.score, record.analysis_json]
        );
        return result.lastInsertRowId;
    } catch (error) {
        console.error('Error saving scan:', error);
        return null;
    }
}

export async function toggleFavorite(id: number, isFavorite: boolean) {
    try {
        const connection = await getDb();
        if (!connection) throw new Error("Connection failed");

        await connection.runAsync('UPDATE scans SET is_favorite = ? WHERE id = ?', [isFavorite ? 1 : 0, id]);
    } catch (error) {
        console.error('Error toggling favorite:', error);
    }
}

export async function getFavorites(): Promise<ScanRecord[]> {
    try {
        const connection = await getDb();
        if (!connection) return [];

        return await connection.getAllAsync<ScanRecord>('SELECT * FROM scans WHERE is_favorite = 1 ORDER BY timestamp DESC');
    } catch (error) {
        console.error('Error getting favorites:', error);
        return [];
    }
}

export async function getScans(): Promise<ScanRecord[]> {
    try {
        const connection = await getDb();
        if (!connection) return [];

        const rows = await connection.getAllAsync<ScanRecord>('SELECT * FROM scans ORDER BY timestamp DESC LIMIT 50');
        return rows;
    } catch (error) {
        console.error('Error getting scans:', error);
        return [];
    }
}

export async function getWeeklyStats(): Promise<Array<{ day: string, average: number }>> {
    try {
        const connection = await getDb();
        if (!connection) return [];

        // SQLite query to get average score per day for the last 7 days
        const query = `
            SELECT 
                date(timestamp) as date,
                AVG(score) as average
            FROM scans 
            WHERE timestamp >= date('now', '-7 days')
            GROUP BY date(timestamp)
            ORDER BY date(timestamp) ASC
        `;

        const rows = await connection.getAllAsync<{ date: string, average: number }>(query);

        // Fill in missing days with 0/null if needed or just return results
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        return rows.map(r => ({
            day: days[new Date(r.date).getDay()],
            average: Math.round(r.average)
        }));
    } catch (error) {
        console.error('Error getting weekly stats:', error);
        return [];
    }
}


export async function clearHistory() {
    try {
        const connection = await getDb();
        if (!connection) return;

        await connection.runAsync('DELETE FROM scans');
    } catch (error) {
        console.error('Error clearing history:', error);
    }
}

