import { useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Shield, FileText, Activity } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PendingReportRow } from "@/components/admin/PendingReportRow";
import { AuditLogItem } from "@/components/admin/AuditLogItem";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ReportWithDevelopment, AuditLog } from "@shared/schema";

export default function Admin() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Check if moderator mode is enabled
    const isModerator = localStorage.getItem("moderator") === "true";
    if (!isModerator) {
      // Check URL params for demo=1
      const params = new URLSearchParams(window.location.search);
      if (params.get("demo") === "1") {
        localStorage.setItem("moderator", "true");
        // Force reload to update header
        window.location.href = "/admin";
      } else {
        setLocation("/");
      }
    }
  }, [setLocation]);

  const { data: pendingReports = [], isLoading: loadingReports } = useQuery<
    ReportWithDevelopment[]
  >({
    queryKey: ["/api/reports/pending"],
  });

  const { data: auditLogs = [], isLoading: loadingLogs } = useQuery<AuditLog[]>({
    queryKey: ["/api/audit-log"],
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("POST", `/api/reports/${id}/approve`, {});
    },
    onSuccess: () => {
      toast({ title: "Report approved successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/developments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/audit-log"] });
    },
    onError: () => {
      toast({ title: "Failed to approve report", variant: "destructive" });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("POST", `/api/reports/${id}/reject`, {});
    },
    onSuccess: () => {
      toast({ title: "Report rejected" });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/audit-log"] });
    },
    onError: () => {
      toast({ title: "Failed to reject report", variant: "destructive" });
    },
  });

  const mergeMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("POST", `/api/reports/${id}/merge`, {});
    },
    onSuccess: () => {
      toast({ title: "Report merged successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/audit-log"] });
    },
    onError: () => {
      toast({ title: "Failed to merge report", variant: "destructive" });
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-primary/10 text-primary rounded-full p-3">
            <Shield className="h-6 w-6" />
          </div>
          <h1 className="text-4xl font-bold">Admin Dashboard</h1>
        </div>
        <p className="text-muted-foreground">
          Manage community reports, approve developments, and monitor activity.
        </p>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="reports" className="space-y-6">
        <TabsList>
          <TabsTrigger value="reports" data-testid="tab-reports">
            <FileText className="h-4 w-4 mr-2" />
            Pending Reports
            {pendingReports.length > 0 && (
              <span className="ml-2 bg-primary text-primary-foreground rounded-full px-2 py-0.5 text-xs">
                {pendingReports.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="audit" data-testid="tab-audit">
            <Activity className="h-4 w-4 mr-2" />
            Audit Log
          </TabsTrigger>
        </TabsList>

        <TabsContent value="reports">
          {loadingReports ? (
            <Card className="p-6">
              <div className="animate-pulse space-y-4">
                <div className="h-20 bg-muted rounded" />
                <div className="h-20 bg-muted rounded" />
              </div>
            </Card>
          ) : pendingReports.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No pending reports"
              description="All reports have been reviewed."
            />
          ) : (
            <div className="space-y-4">
              {pendingReports.map((report) => (
                <PendingReportRow
                  key={report.id}
                  report={report}
                  onApprove={(id) => approveMutation.mutate(id)}
                  onReject={(id) => rejectMutation.mutate(id)}
                  onMerge={(id) => mergeMutation.mutate(id)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="audit">
          {loadingLogs ? (
            <Card className="p-6">
              <div className="animate-pulse space-y-4">
                <div className="h-16 bg-muted rounded" />
                <div className="h-16 bg-muted rounded" />
              </div>
            </Card>
          ) : auditLogs.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="No activity yet"
              description="Audit log will show recent administrative actions."
            />
          ) : (
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
              <div className="space-y-4">
                {auditLogs.slice(0, 20).map((log) => (
                  <AuditLogItem key={log.id} log={log} />
                ))}
              </div>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
