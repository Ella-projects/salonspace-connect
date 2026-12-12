// Hourly bookings use whole hours on a 24 hour clock, so 9 means 09:00 and 24 means midnight
export const hourLabel = (hour: number) => `${String(hour % 24).padStart(2, "0")}:00`;

export const hourRange = (start: number, end: number) => `${hourLabel(start)} to ${hourLabel(end)}`;
