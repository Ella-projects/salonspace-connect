// What a rental can include. Salons store the ids, so don't rename them.
export const amenityOptions = [
  { id: "backwash", label: "Backwash basin" },
  { id: "colour_products", label: "Colour and products" },
  { id: "towels_capes", label: "Towels and capes" },
  { id: "styling_tools", label: "Dryers and styling tools" },
  { id: "storage", label: "Lockable storage" },
  { id: "wifi", label: "Wi-Fi" },
  { id: "parking", label: "Parking" },
  { id: "refreshments", label: "Tea and coffee" },
] as const;

export const amenityLabel = (id: string) =>
  amenityOptions.find((option) => option.id === id)?.label ?? id;
