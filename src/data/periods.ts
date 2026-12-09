import type { SQLiteDatabase } from 'expo-sqlite';

import type { PeriodEntry } from '@/domain/cycle';
import type { ISODate } from '@/domain/dates';

type Row = { id: number; start_date: string; end_date: string | null };

export async function listPeriods(db: SQLiteDatabase): Promise<PeriodEntry[]> {
  const rows = await db.getAllAsync<Row>(
    'SELECT id, start_date, end_date FROM periods ORDER BY start_date',
  );
  return rows.map((r) => ({ id: r.id, startDate: r.start_date, endDate: r.end_date }));
}

export async function insertPeriod(db: SQLiteDatabase, startDate: ISODate, endDate: ISODate | null) {
  await db.runAsync('INSERT INTO periods (start_date, end_date) VALUES (?, ?)', startDate, endDate);
}

export async function updatePeriod(
  db: SQLiteDatabase,
  id: number,
  startDate: ISODate,
  endDate: ISODate | null,
) {
  await db.runAsync(
    'UPDATE periods SET start_date = ?, end_date = ? WHERE id = ?',
    startDate,
    endDate,
    id,
  );
}

export async function deletePeriod(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM periods WHERE id = ?', id);
}
