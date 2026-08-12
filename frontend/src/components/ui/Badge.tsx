interface BadgeProps {
  label: string;
  color?: string;
}

const priorityColors: Record<string, string> = {
  low: "#22c55e",
  medium: "#f59e0b",
  high: "#ef4444",
};

export function PriorityBadge({ priority }: { priority: string }) {
  const color = priorityColors[priority] ?? "#6b7280";
  return (
    <span
      className="px-2 py-0.5 rounded-full text-xs font-medium"
      style={{ backgroundColor: `${color}22`, color, border: `1px solid ${color}55` }}
    >
      {priority}
    </span>
  );
}

export function StatusBadge({ label, color }: BadgeProps) {
  return (
    <span
      className="px-2 py-0.5 rounded-full text-xs font-medium"
      style={{ backgroundColor: `${color}22`, color, border: `1px solid ${color}55` }}
    >
      {label}
    </span>
  );
}
