import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  colorMap?: Record<string, string>;
  labelMap?: Record<string, string>;
}

const defaultColors: Record<string, string> = {
  active: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  inactive: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
  exhausted: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  approved: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
};

export function StatusBadge({ status, colorMap, labelMap }: StatusBadgeProps) {
  const colors = colorMap || defaultColors;
  const labels = labelMap || {};

  return (
    <Badge
      variant="secondary"
      className={cn(
        "font-medium capitalize",
        colors[status] || "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
      )}
    >
      {labels[status] || status.replace(/_/g, " ")}
    </Badge>
  );
}
