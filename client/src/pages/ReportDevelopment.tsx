import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ReportForm } from "@/components/report/ReportForm";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Neighborhood } from "@shared/schema";

export default function ReportDevelopment() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: neighborhoods = [], isLoading } = useQuery<Neighborhood[]>({
    queryKey: ["/api/neighborhoods"],
  });

  const submitMutation = useMutation({
    mutationFn: async (data: any) => {
      const formData = new FormData();
      
      // Add development data
      formData.append("title", data.title);
      formData.append("addressText", data.addressText);
      formData.append("neighborhoodId", data.neighborhoodId);
      formData.append("description", data.description);
      formData.append("tags", data.tags || "");
      formData.append("evidenceLinksText", data.evidenceLinksText || "");
      formData.append("meetingNoticeText", data.meetingNoticeText || "");
      
      // Add files
      data.files.forEach((file: File) => {
        formData.append("files", file);
      });

      return await apiRequest("POST", "/api/reports", formData);
    },
    onSuccess: () => {
      toast({
        title: "Report submitted successfully!",
        description: "Your report will be reviewed by moderators.",
      });
      setLocation("/");
    },
    onError: () => {
      toast({
        title: "Failed to submit report",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/3" />
          <div className="h-64 bg-muted rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">Report a Development</h1>
        <p className="text-muted-foreground">
          Help your community stay informed by reporting new developments in your
          neighborhood.
        </p>
      </div>

      <ReportForm
        neighborhoods={neighborhoods}
        onSubmit={(data) => submitMutation.mutate(data)}
        isSubmitting={submitMutation.isPending}
      />
    </div>
  );
}
