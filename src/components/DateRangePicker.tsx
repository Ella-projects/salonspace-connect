
import * as React from "react";
import { format, isSameDay } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type SelectionMode = "single" | "range";

interface DateRangePickerProps {
  dateRange: DateRange | undefined;
  onDateRangeChange: (dateRange: DateRange | undefined) => void;
  className?: string;
  minDate?: Date;
  maxDate?: Date;
  /** Days that cannot be picked, such as ones already full */
  disabledDates?: Date[];
  /** Fixes the selection mode and hides the switcher */
  mode?: SelectionMode;
}

export function DateRangePicker({
  dateRange,
  onDateRangeChange,
  className,
  minDate,
  maxDate,
  disabledDates = [],
  mode
}: DateRangePickerProps) {
  const [chosenMode, setSelectionMode] = React.useState<SelectionMode>("range");
  const selectionMode = mode ?? chosenMode;

  const handleSelect = (selectedRange: DateRange | undefined) => {
    if (!selectedRange) {
      onDateRangeChange(undefined);
      return;
    }
    
    // Make a defensive copy to avoid mutation issues
    const newRange = {
      from: selectedRange.from ? new Date(selectedRange.from) : undefined,
      to: selectedRange.to ? new Date(selectedRange.to) : undefined,
    };
    
    onDateRangeChange(newRange);
  };

  return (
    <div className={cn("grid gap-2", className)}>
      {!mode && (
        <div className="flex gap-2 mb-1">
          <Select
            value={selectionMode}
            onValueChange={(value) => setSelectionMode(value as SelectionMode)}
          >
            <SelectTrigger className="h-8 text-xs w-[110px]">
              <SelectValue placeholder="Selection mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="single">Single date</SelectItem>
              <SelectItem value="range">Date range</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
      
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              "w-full justify-start text-left font-normal",
              !dateRange && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {dateRange?.from ? (
              selectionMode === "single" || !dateRange.to ? (
                format(dateRange.from, "LLL dd, y")
              ) : (
                <>
                  {format(dateRange.from, "LLL dd, y")} -{" "}
                  {format(dateRange.to, "LLL dd, y")}
                </>
              )
            ) : (
              <span>{selectionMode === "single" ? "Select a date" : mode ? "Select dates" : "Select availability dates"}</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          {selectionMode === "single" ? (
            <Calendar
              initialFocus
              mode="single"
              defaultMonth={dateRange?.from}
              selected={dateRange?.from}
              onSelect={(date) => handleSelect(date ? { from: date } : undefined)}
              numberOfMonths={2}
              className="pointer-events-auto"
              fromDate={minDate}
              toDate={maxDate}
              disabled={(date) =>
                (minDate && date < minDate) ||
                (maxDate && date > maxDate) ||
                disabledDates.some((day) => isSameDay(day, date))
              }
            />
          ) : (
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={dateRange?.from}
              selected={dateRange}
              onSelect={handleSelect}
              numberOfMonths={2}
              className="pointer-events-auto"
              fromDate={minDate}
              toDate={maxDate}
              disabled={(date) =>
                (minDate && date < minDate) ||
                (maxDate && date > maxDate) ||
                disabledDates.some((day) => isSameDay(day, date))
              }
            />
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}
