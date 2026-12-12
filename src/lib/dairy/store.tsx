import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import { computeBill, pausePhase, recordKey, type Bill } from "./billing";
import { addDays, todayInIndia } from "./dates";
import { buildSampleData } from "./sample-data";
import type { DairyData, DeliveryOutcome, Household, ISODate, Pause } from "./types";

/**
 * The single place the UI reads and writes dairy data.
 * For now it holds sample data in memory; when the database is connected,
 * only this file changes (reads become queries, the actions become mutations).
 */
interface DairyStore extends DairyData {
  today: ISODate;
  /** Running bill for the current month, per household id. */
  bills: Record<string, Bill>;
  getHousehold: (id: string) => Household | undefined;
  /** Record today's delivery outcome, or pass null to set it back to pending. */
  markDelivery: (householdId: string, outcome: DeliveryOutcome | null) => void;
  addPause: (householdId: string, startDate: ISODate, endDate: ISODate) => void;
  /** Cancel an upcoming pause, or end an active one so deliveries resume from today. */
  endPause: (pauseId: string) => void;
}

const DairyContext = createContext<DairyStore | null>(null);

export function DairyProvider({ children }: { children: ReactNode }) {
  const [today] = useState(todayInIndia);
  const [data, setData] = useState<DairyData>(() => buildSampleData(today));

  const markDelivery = useCallback(
    (householdId: string, outcome: DeliveryOutcome | null) => {
      setData((prev) => {
        const household = prev.households.find((h) => h.id === householdId);
        if (!household) return prev;
        const key = recordKey(householdId, today);
        const records = { ...prev.records };
        if (outcome === null) {
          delete records[key];
        } else {
          records[key] = {
            householdId,
            date: today,
            outcome,
            litres: outcome === "delivered" ? household.litresPerDay : 0,
          };
        }
        return { ...prev, records };
      });
    },
    [today],
  );

  const addPause = useCallback((householdId: string, startDate: ISODate, endDate: ISODate) => {
    setData((prev) => ({
      ...prev,
      pauses: [
        ...prev.pauses,
        { id: `pause-${householdId}-${startDate}-${prev.pauses.length}`, householdId, startDate, endDate },
      ],
    }));
  }, []);

  const endPause = useCallback(
    (pauseId: string) => {
      setData((prev) => {
        const pauses: Pause[] = [];
        for (const pause of prev.pauses) {
          if (pause.id !== pauseId) {
            pauses.push(pause);
            continue;
          }
          const phase = pausePhase(pause, today);
          // An active pause keeps the days already skipped and stops from today.
          if (phase === "active" && pause.startDate < today) {
            pauses.push({ ...pause, endDate: addDays(today, -1) });
          } else if (phase === "ended") {
            pauses.push(pause);
          }
        }
        return { ...prev, pauses };
      });
    },
    [today],
  );

  const store = useMemo<DairyStore>(() => {
    const bills: Record<string, Bill> = {};
    for (const household of data.households) {
      bills[household.id] = computeBill(household, today, data.pauses, data.records);
    }
    return {
      ...data,
      today,
      bills,
      getHousehold: (id) => data.households.find((h) => h.id === id),
      markDelivery,
      addPause,
      endPause,
    };
  }, [data, today, markDelivery, addPause, endPause]);

  return <DairyContext.Provider value={store}>{children}</DairyContext.Provider>;
}

export function useDairy(): DairyStore {
  const store = useContext(DairyContext);
  if (!store) throw new Error("useDairy must be used inside <DairyProvider>");
  return store;
}
