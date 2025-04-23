
import { DateRange } from "react-day-picker";
import { startOfDay, endOfDay, format, parseISO, add } from "date-fns";

export function formatDateForStorage(date: Date | undefined): string | null {
  return date ? format(date, 'yyyy-MM-dd') : null;
}

export function convertDateRangeForStorage(dateRange: DateRange | undefined): { from: string | null, to: string | null } {
  if (!dateRange) {
    return { from: null, to: null };
  }
  
  // If only start date is provided, set end date to 60 days later as default
  const from = dateRange.from ? formatDateForStorage(dateRange.from) : null;
  const to = dateRange.to ? formatDateForStorage(dateRange.to) : 
             (dateRange.from ? formatDateForStorage(add(dateRange.from, { days: 60 })) : null);
  
  return { from, to };
}

export function parseFormattedDate(dateString: string | null): Date | undefined {
  if (!dateString) return undefined;
  return parseISO(dateString);
}

export function convertStoredDateRangeToDateRange(from: string | null, to: string | null): DateRange | undefined {
  if (!from) return undefined;
  
  return {
    from: parseFormattedDate(from),
    to: parseFormattedDate(to)
  };
}
