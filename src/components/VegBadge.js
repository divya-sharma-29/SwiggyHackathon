function VegBadge({ isVeg }) {
  const color = isVeg ? "border-green-600" : "border-red-600";
  const dotColor = isVeg ? "bg-green-600" : "bg-red-600";
  const label = isVeg ? "Vegetarian" : "Non-vegetarian";

  return (
    <span
      role="img"
      aria-label={label}
      className={`inline-flex h-4 w-4 items-center justify-center rounded-sm border ${color}`}
    >
      <span className={`h-2 w-2 rounded-full ${dotColor}`} />
    </span>
  );
}

export default VegBadge;
