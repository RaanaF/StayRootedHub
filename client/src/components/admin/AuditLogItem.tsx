import { Activity } from "lucide-react";
import type { AuditLog } from "@shared/schema";

interface AuditLogItemProps {
  log: AuditLog;
}

export function AuditLogItem({ log }: AuditLogItemProps) {
  const getActionColor = (action: string) => {
    if (action.includes("approve")) return "text-green-600 dark:text-green-400";
    if (action.includes("reject")) return "text-red-600 dark:text-red-400";
    if (action.includes("create")) return "text-blue-600 dark:text-blue-400";
    return "text-muted-foreground";
  };

  return (
    <div
      className="flex items-start gap-3 pb-4 border-b border-border last:border-0 last:pb-0"
      data-testid={`audit-log-${log.id}`}
    >
      <div className="bg-muted rounded-full p-2 shrink-0">
        <Activity className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm">
          <span className={`font-medium ${getActionColor(log.action)}`}>
            {log.action}
          </span>{" "}
          <span className="text-muted-foreground">on</span>{" "}
          <span className="font-medium">{log.entity}</span>
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          {new Date(log.createdAt).toLocaleString()}
        </p>
      </div>
    </div>
  );
}
