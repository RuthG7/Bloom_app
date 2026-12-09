import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AppState } from 'react-native';

import {
  computeStats,
  cycleStatus,
  periodCovers,
  sortByStart,
  type CycleStatus,
  type PeriodEntry,
} from '@/domain/cycle';
import { addDays, diffDays, todayISO, type ISODate } from '@/domain/dates';

import { DATABASE_NAME, migrateDatabase } from './database';
import { deletePeriod, insertPeriod, listPeriods, updatePeriod } from './periods';

/** A start this close to an existing period is treated as moving that period's start. */
const MERGE_WINDOW = 7;
/** Longest period we accept when logging an end date. */
const MAX_PERIOD_DAYS = 14;

type CycleContextValue = {
  loaded: boolean;
  today: ISODate;
  periods: PeriodEntry[];
  status: CycleStatus | null;
  /** Returns a short, friendly message if the action can't be done. */
  startPeriodOn: (date: ISODate) => Promise<string | null>;
  endPeriodOn: (date: ISODate) => Promise<string | null>;
  removePeriod: (id: number) => Promise<void>;
};

const CycleContext = createContext<CycleContextValue | null>(null);

export function CycleDataProvider({ children }: { children: ReactNode }) {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDatabase}>
      <CycleProvider>{children}</CycleProvider>
    </SQLiteProvider>
  );
}

function CycleProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [periods, setPeriods] = useState<PeriodEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [today, setToday] = useState(todayISO);

  const refresh = useCallback(async () => {
    setPeriods(await listPeriods(db));
  }, [db]);

  useEffect(() => {
    let active = true;
    listPeriods(db).then((rows) => {
      if (!active) return;
      setPeriods(rows);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [db]);

  // Keep "today" right when the app is reopened on a later day.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setToday(todayISO());
    });
    return () => sub.remove();
  }, []);

  const status = useMemo(() => cycleStatus(periods, today), [periods, today]);

  const startPeriodOn = useCallback(
    async (date: ISODate) => {
      if (date > today) return "You can't log a period in the future.";
      if (periods.some((p) => periodCovers(p, date, today))) return null;

      const avgPeriod = computeStats(periods).averagePeriodLength;
      const sorted = sortByStart(periods);

      // Starting a few days before a logged period moves that period's start earlier.
      const nextPeriod = sorted.find((p) => p.startDate > date);
      if (nextPeriod && diffDays(date, nextPeriod.startDate) <= MERGE_WINDOW) {
        await updatePeriod(db, nextPeriod.id, date, nextPeriod.endDate);
        await refresh();
        return null;
      }

      // An earlier period left open gets an estimated end, before this new one starts.
      const previous = [...sorted].reverse().find((p) => p.startDate < date);
      if (previous && previous.endDate === null) {
        const estimatedEnd = addDays(previous.startDate, avgPeriod - 1);
        const end = [estimatedEnd, addDays(date, -1)].sort()[0];
        await updatePeriod(db, previous.id, previous.startDate, end);
      }

      // A period logged in the past, before a later one, gets an estimated end she can change.
      const end = nextPeriod ? addDays(date, avgPeriod - 1) : null;
      await insertPeriod(db, date, end);
      await refresh();
      return null;
    },
    [db, periods, refresh, today],
  );

  const endPeriodOn = useCallback(
    async (date: ISODate) => {
      if (date > today) return "You can't log a future day yet.";
      const period = [...sortByStart(periods)].reverse().find((p) => p.startDate <= date);
      if (!period) return 'Log the day your period started first.';
      if (diffDays(period.startDate, date) >= MAX_PERIOD_DAYS) {
        return 'That day is too far from the start of your last period.';
      }
      await updatePeriod(db, period.id, period.startDate, date);
      await refresh();
      return null;
    },
    [db, periods, refresh, today],
  );

  const removePeriod = useCallback(
    async (id: number) => {
      await deletePeriod(db, id);
      await refresh();
    },
    [db, refresh],
  );

  const value = useMemo(
    () => ({ loaded, today, periods, status, startPeriodOn, endPeriodOn, removePeriod }),
    [loaded, today, periods, status, startPeriodOn, endPeriodOn, removePeriod],
  );

  return <CycleContext.Provider value={value}>{children}</CycleContext.Provider>;
}

export function useCycle(): CycleContextValue {
  const ctx = useContext(CycleContext);
  if (!ctx) throw new Error('useCycle must be used inside CycleDataProvider');
  return ctx;
}
