import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { BrandMark } from "@/components/dairy/brand";

import {
  createPause,
  endPauseEarly,
  fetchDairyData,
  fetchRevenueHistory,
  saveDeliveryStatus,
} from "./api";
import { computeBill, recordKey, type Bill } from "./billing";
import { todayInIndia } from "./dates";
import type { DairyData, DeliveryOutcome, DeliveryStatus, Household, ISODate } from "./types";

/**
 * The single place the UI reads and writes dairy data.
 * Data lives in the database (see ./api.ts); this keeps one shared, cached copy for all
 * three portals, refreshes it after every change, and re-reads it regularly so changes
 * made on another device show up too.
 */
interface DairyStore extends DairyData {
  today: ISODate;
  /** Running bill for the current month, per household id. */
  bills: Record<string, Bill>;
  getHousehold: (id: string) => Household | undefined;
  /** Record today's delivery outcome, or pass null to set it back to pending. */
  markDelivery: (householdId: string, outcome: DeliveryOutcome | null) => void;
  /** Put today's delivery back to the status it had before the last change. */
  undoDelivery: (householdId: string) => void;
  /** Resolves true once saved; on failure shows the reason and resolves false. */
  addPause: (householdId: string, startDate: ISODate, endDate: ISODate) => Promise<boolean>;
  /** Cancel an upcoming pause, or end an active one so deliveries resume from today. */
  endPause: (pauseId: string) => Promise<boolean>;
}

const DairyContext = createContext<DairyStore | null>(null);

const REFRESH_MS = 20_000;

function dairyKey(today: ISODate) {
  return ["dairy", today] as const;
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

function StatusScreen({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4">
      <div className="flex max-w-sm flex-col items-center text-center">{children}</div>
    </div>
  );
}

export function DairyProvider({ children }: { children: ReactNode }) {
  const [today] = useState(todayInIndia);
  const queryClient = useQueryClient();
  const queryKey = dairyKey(today);
  /** Status each of today's deliveries had before its latest change, for Undo. */
  const previousStatus = useRef<Record<string, DeliveryStatus>>({});

  const query = useQuery({
    queryKey,
    queryFn: () => fetchDairyData(today),
    refetchInterval: REFRESH_MS,
    refetchOnWindowFocus: true,
  });
  const data = query.data;

  const deliveryMutation = useMutation({
    mutationFn: (input: { householdId: string; litres: number; status: DeliveryStatus }) =>
      saveDeliveryStatus(input.householdId, today, input.litres, input.status),
    // Show the change at once; roll back if the database refuses it.
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey });
      const before = queryClient.getQueryData<DairyData>(queryKey);
      if (before) {
        queryClient.setQueryData<DairyData>(queryKey, {
          ...before,
          records: {
            ...before.records,
            [recordKey(input.householdId, today)]: {
              householdId: input.householdId,
              date: today,
              status: input.status,
              litres: input.litres,
            },
          },
        });
      }
      return { before };
    },
    onError: (error, _input, context) => {
      if (context?.before) queryClient.setQueryData(queryKey, context.before);
      toast.error("Delivery not saved", { description: message(error) });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
  const saveDelivery = deliveryMutation.mutate;

  const setDelivery = useCallback(
    (householdId: string, status: DeliveryStatus, rememberPrevious: boolean) => {
      const current = queryClient.getQueryData<DairyData>(queryKey);
      const household = current?.households.find((h) => h.id === householdId);
      if (!current || !household) return;
      const record = current.records[recordKey(householdId, today)];
      if (rememberPrevious) previousStatus.current[householdId] = record?.status ?? "pending";
      else delete previousStatus.current[householdId];
      saveDelivery({ householdId, litres: record?.litres ?? household.litresPerDay, status });
    },
    // queryKey is rebuilt each render but only changes with `today`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [queryClient, today, saveDelivery],
  );

  const markDelivery = useCallback(
    (householdId: string, outcome: DeliveryOutcome | null) => setDelivery(householdId, outcome ?? "pending", true),
    [setDelivery],
  );

  const undoDelivery = useCallback(
    (householdId: string) => setDelivery(householdId, previousStatus.current[householdId] ?? "pending", false),
    [setDelivery],
  );

  const addPause = useCallback(
    async (householdId: string, startDate: ISODate, endDate: ISODate) => {
      try {
        await createPause(householdId, startDate, endDate);
        return true;
      } catch (error) {
        toast.error("Pause not saved", { description: message(error) });
        return false;
      } finally {
        await queryClient.invalidateQueries({ queryKey: dairyKey(today) });
      }
    },
    [queryClient, today],
  );

  const endPause = useCallback(
    async (pauseId: string) => {
      const pause = queryClient.getQueryData<DairyData>(dairyKey(today))?.pauses.find((p) => p.id === pauseId);
      if (!pause) return false;
      try {
        await endPauseEarly(pause, today);
        return true;
      } catch (error) {
        toast.error("Pause not updated", { description: message(error) });
        return false;
      } finally {
        await queryClient.invalidateQueries({ queryKey: dairyKey(today) });
      }
    },
    [queryClient, today],
  );

  const store = useMemo<DairyStore | null>(() => {
    if (!data) return null;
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
      undoDelivery,
      addPause,
      endPause,
    };
  }, [data, today, markDelivery, undoDelivery, addPause, endPause]);

  if (!store) {
    if (query.isError) {
      return (
        <StatusScreen>
          <BrandMark className="size-12" />
          <h1 className="mt-5 text-xl font-semibold text-foreground">We couldn't load the dairy's data</h1>
          <p className="mt-2 text-sm text-muted-foreground" role="alert">
            {message(query.error)}
          </p>
          <button
            type="button"
            onClick={() => query.refetch()}
            className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
        </StatusScreen>
      );
    }
    return (
      <StatusScreen>
        <BrandMark className="size-12 animate-pulse" />
        <p className="mt-5 text-sm font-medium text-muted-foreground" role="status">
          Loading today's data…
        </p>
      </StatusScreen>
    );
  }

  return <DairyContext.Provider value={store}>{children}</DairyContext.Provider>;
}

export function useDairy(): DairyStore {
  const store = useContext(DairyContext);
  if (!store) throw new Error("useDairy must be used inside <DairyProvider>");
  return store;
}

/** Revenue of the five months before the current one, from completed deliveries. */
export function useRevenueHistory() {
  const { today, households } = useDairy();
  const prices = useMemo(
    () => Object.fromEntries(households.map((h) => [h.id, h.pricePerLitre])),
    [households],
  );
  return useQuery({
    queryKey: ["dairy-revenue-history", today, prices],
    queryFn: () => fetchRevenueHistory(today, prices),
    staleTime: 5 * 60_000,
  });
}
