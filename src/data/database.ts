import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'bloom.db';
const SCHEMA_VERSION = 1;

/**
 * Opens and migrates Bloom's on-device database. Data never leaves the phone.
 * To change the schema: add a `if (version < N)` step below and bump SCHEMA_VERSION.
 * Never delete the database to fix a migration: it holds her history.
 */
export async function migrateDatabase(db: SQLiteDatabase) {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if (row === null) throw new Error('Could not read the database schema version');
  const version = row.user_version;
  if (version > SCHEMA_VERSION) throw new Error('Database is newer than this app supports');
  if (version === SCHEMA_VERSION) return;

  await db.withTransactionAsync(async () => {
    if (version < 1) {
      await db.execAsync(`
        CREATE TABLE periods (
          id INTEGER PRIMARY KEY NOT NULL,
          start_date TEXT NOT NULL UNIQUE,
          end_date TEXT,
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
      `);
    }
    await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION}`);
  });
}
