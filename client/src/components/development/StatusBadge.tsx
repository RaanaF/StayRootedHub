import { Badge } from "@/components/ui/badge";

type Status = "proposed" | "in_review" | "approved" | "halted";

interface StatusBadgeProps {
  status: Status;
}

const statusConfig = {
  proposed: {
    label: "Proposed",
    className: "bg-status-proposed/10 text-amber-800 dark:text-amber-200 border-status-proposed/20",
  },
  in_review: {
    label: "In Review",
    className: "bg-status-in-review/10 text-blue-800 dark:text-blue-200 border-status-in-review/20",
  },
  approved: {
    label: "Approved",
    className: "bg-status-approved/10 text-green-800 dark:text-green-200 border-status-approved/20",
  },
  halted: {
    label: "Halted",
    className: "bg-status-halted/10 text-red-800 dark:text-red-200 border-status-halted/20",
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <Badge
      variant="outline"
      className={`${config.className} rounded-full px-3 py-1 text-xs font-medium`}
      data-testid={`badge-status-${status}`}
    >
      {config.label}
    </Badge>
  );
}
