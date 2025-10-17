import { useState } from "react";
import { ChevronDown, ChevronRight, Check, X, GitMerge } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { ReportWithDevelopment } from "@shared/schema";

interface PendingReportRowProps {
  report: ReportWithDevelopment;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onMerge: (id: string) => void;
}

export function PendingReportRow({
  report,
  onApprove,
  onReject,
  onMerge,
}: PendingReportRowProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card className="p-4">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-2 flex-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setExpanded(!expanded)}
              className="shrink-0 h-6 w-6"
              data-testid={`button-expand-${report.id}`}
            >
              {expanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
            <div className="flex-1">
              <h4 className="font-semibold">
                {report.development?.title || "New Development"}
              </h4>
              <p className="text-sm text-muted-foreground">
                Submitted {new Date(report.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border-green-300 dark:border-green-700 hover:bg-green-100 dark:hover:bg-green-900/30"
              onClick={() => onApprove(report.id)}
              data-testid={`button-approve-${report.id}`}
            >
              <Check className="h-4 w-4 mr-1" />
              Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border-red-300 dark:border-red-700 hover:bg-red-100 dark:hover:bg-red-900/30"
              onClick={() => onReject(report.id)}
              data-testid={`button-reject-${report.id}`}
            >
              <X className="h-4 w-4 mr-1" />
              Reject
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700 hover:bg-blue-100 dark:hover:bg-blue-900/30"
              onClick={() => onMerge(report.id)}
              data-testid={`button-merge-${report.id}`}
            >
              <GitMerge className="h-4 w-4 mr-1" />
              Merge
            </Button>
          </div>
        </div>

        {/* Expanded Content */}
        {expanded && (
          <div className="pl-8 space-y-3 border-l-2 border-muted ml-3">
            {report.development && (
              <>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Address</p>
                  <p className="text-sm">{report.development.addressText}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Description</p>
                  <p className="text-sm">{report.development.description}</p>
                </div>
              </>
            )}
            {report.evidenceLinksText && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">Evidence Links</p>
                <p className="text-sm whitespace-pre-wrap">{report.evidenceLinksText}</p>
              </div>
            )}
            {report.meetingNoticeText && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">Meeting Notice</p>
                <p className="text-sm whitespace-pre-wrap">{report.meetingNoticeText}</p>
              </div>
            )}
            {report.attachmentPaths.length > 0 && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">Attachments</p>
                <p className="text-sm">{report.attachmentPaths.length} file(s)</p>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
