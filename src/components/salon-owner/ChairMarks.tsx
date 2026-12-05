// One mark per chair, filled for each chair already booked
export default function ChairMarks({ taken, total }: { taken: number; total: number }) {
  const label = `${taken} of ${total} ${total === 1 ? "chair" : "chairs"} booked`;

  // Beyond a handful, marks are harder to read than the figure
  if (total > 8) {
    return <span className="text-sm tabular-nums text-muted-foreground">{taken}/{total} chairs</span>;
  }

  return (
    <span role="img" aria-label={label} title={label} className="inline-flex gap-1">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-3 w-3 rounded-t-full rounded-b-sm border ${
            i < taken ? "border-accent bg-accent" : "border-foreground/25"
          }`}
        />
      ))}
    </span>
  );
}
