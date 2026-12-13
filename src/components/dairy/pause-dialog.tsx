import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { addDays, daysBetween, formatRange, fromLocalDate, toLocalDate } from "@/lib/dairy/dates";
import { useDairy } from "@/lib/dairy/store";

/**
 * Pick the dates to pause deliveries for.
 * Pass `householdId` to lock it to one household (customer view); leave it out to choose one (owner view).
 */
export function PauseDialog({
  open,
  onOpenChange,
  householdId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  householdId?: string;
}) {
  const { households, today, addPause } = useDairy();
  const [chosenId, setChosenId] = useState<string>("");
  const [range, setRange] = useState<DateRange | undefined>();
  const [saving, setSaving] = useState(false);

  const targetId = householdId ?? chosenId;
  const tomorrow = addDays(today, 1);
  const start = range?.from ? fromLocalDate(range.from) : undefined;
  const end = range?.to ? fromLocalDate(range.to) : start;
  const canSave = Boolean(targetId && start && end) && !saving;

  function close(next: boolean) {
    if (!next) {
      setRange(undefined);
      setChosenId("");
    }
    onOpenChange(next);
  }

  async function save() {
    if (!targetId || !start || !end) return;
    setSaving(true);
    const saved = await addPause(targetId, start, end);
    setSaving(false);
    // The store has already shown what went wrong; keep the dialog open to retry.
    if (!saved) return;
    const family = households.find((h) => h.id === targetId)?.familyName ?? "Household";
    toast.success(`Delivery paused for ${formatRange(start, end)}`, {
      description: `${family} household · these days will not be charged.`,
    });
    close(false);
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Pause delivery</DialogTitle>
          <DialogDescription>
            Choose the first and last day without milk. Paused days are never charged.
          </DialogDescription>
        </DialogHeader>

        {householdId ? null : (
          <div className="grid gap-2">
            <Label htmlFor="pause-household">Household</Label>
            <Select value={chosenId} onValueChange={setChosenId}>
              <SelectTrigger id="pause-household">
                <SelectValue placeholder="Select a household" />
              </SelectTrigger>
              <SelectContent>
                {households.filter((h) => h.active).map((h) => (
                  <SelectItem key={h.id} value={h.id}>
                    {h.familyName} · {h.litresPerDay} L/day
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="flex justify-center rounded-xl border">
          <Calendar
            mode="range"
            selected={range}
            onSelect={setRange}
            defaultMonth={toLocalDate(tomorrow)}
            disabled={{ before: toLocalDate(tomorrow) }}
          />
        </div>

        <p className="rounded-xl bg-primary-soft px-3 py-2 text-sm font-medium text-primary-strong" aria-live="polite">
          {start && end
            ? `${formatRange(start, end)} · ${daysBetween(start, end)} ${daysBetween(start, end) === 1 ? "day" : "days"} paused`
            : "Pauses can start from tomorrow."}
        </p>

        <DialogFooter>
          <Button variant="outline" onClick={() => close(false)}>
            Cancel
          </Button>
          <Button onClick={save} disabled={!canSave}>
            {saving ? "Saving…" : "Confirm pause"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
