import { Badge } from "@/components/ui/badge";
import { STATUS_COLORS, STATUS_LABELS, type JobStatus } from "@/lib/statuses";

export function StatusBadge({ status }: { status: JobStatus }) {
  const colors = STATUS_COLORS[status];
  return (
    <Badge style={{ backgroundColor: colors.background, color: colors.text }}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}
