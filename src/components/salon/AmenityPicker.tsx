import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { amenityOptions } from "@/lib/amenities";

export function AmenityPicker({
  value,
  onChange,
}: {
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const toggle = (id: string, checked: boolean) =>
    onChange(checked ? [...value, id] : value.filter((item) => item !== id));

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {amenityOptions.map(({ id, label }) => (
        <label key={id} className="flex items-center gap-2 text-sm">
          <Checkbox checked={value.includes(id)} onCheckedChange={(checked) => toggle(id, checked === true)} />
          {label}
        </label>
      ))}
    </div>
  );
}
