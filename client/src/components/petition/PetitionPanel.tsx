import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Users, Download, MessageSquare, WifiOff } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { queueSignature, getQueuedSignatures } from "@/lib/offline";
import type { PetitionWithDetails, Neighborhood, InsertSignature } from "@shared/schema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ShareButton } from "./ShareButton";

interface PetitionPanelProps {
  developmentId: string;
  petition?: PetitionWithDetails;
  neighborhoods: Neighborhood[];
}

export function PetitionPanel({
  developmentId,
  petition,
  neighborhoods,
}: PetitionPanelProps) {
  const { toast } = useToast();
  const [signerLabel, setSignerLabel] = useState("");
  const [neighborhoodId, setNeighborhoodId] = useState("");
  const [comment, setComment] = useState("");
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [queuedCount, setQueuedCount] = useState(0);

  useEffect(() => {
    const updateQueuedCount = async () => {
      const queued = await getQueuedSignatures();
      setQueuedCount(queued.filter(s => s.petitionId === petition?.id).length);
    };

    const handleOnline = () => {
      setIsOnline(true);
      // Recount after going online (sync may have happened)
      setTimeout(updateQueuedCount, 1000);
    };
    
    const handleOffline = () => setIsOnline(false);

    const handleSignaturesSynced = (event: Event) => {
      const customEvent = event as CustomEvent<{ petitionIds: string[] }>;
      if (customEvent.detail.petitionIds.includes(petition?.id || '')) {
        // Invalidate both petition and development queries to refresh signature count
        queryClient.invalidateQueries({ queryKey: ["/api/petitions", petition?.id] });
        queryClient.invalidateQueries({ queryKey: ["/api/developments", developmentId] });
        // Update queued count
        updateQueuedCount();
      }
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("signatures-synced", handleSignaturesSynced);

    // Initial count
    updateQueuedCount();

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("signatures-synced", handleSignaturesSynced);
    };
  }, [petition?.id]);

  const signMutation = useMutation({
    mutationFn: async (data: InsertSignature) => {
      if (!petition) return;
      
      // If offline, queue the signature
      if (!navigator.onLine) {
        await queueSignature({
          petitionId: data.petitionId,
          signerLabel: data.signerLabel,
          neighborhoodId: data.neighborhoodId,
          comment: data.comment,
        });
        
        // Register background sync if available
        if ('serviceWorker' in navigator && 'sync' in ServiceWorkerRegistration.prototype) {
          const registration = await navigator.serviceWorker.ready;
          await registration.sync.register('sync-signatures');
        }
        
        return { queued: true };
      }
      
      return await apiRequest("POST", `/api/petitions/${petition.id}/sign`, data);
    },
    onSuccess: (result) => {
      if (result?.queued) {
        toast({ 
          title: "Signature queued", 
          description: "Your signature will be submitted when you're back online." 
        });
        setQueuedCount(prev => prev + 1);
      } else {
        toast({ title: "Signature added successfully!" });
      }
      setSignerLabel("");
      setNeighborhoodId("");
      setComment("");
      queryClient.invalidateQueries({ queryKey: ["/api/petitions", petition?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/developments", developmentId] });
    },
    onError: () => {
      toast({ title: "Failed to add signature", variant: "destructive" });
    },
  });

  const handleSign = () => {
    if (!signerLabel || !neighborhoodId || !petition) return;

    signMutation.mutate({
      petitionId: petition.id,
      signerLabel,
      neighborhoodId,
      comment: comment || undefined,
    });
  };

  const handleExport = () => {
    if (!petition) return;
    window.open(`/api/petitions/${petition.id}/signatures.csv`, "_blank");
  };

  if (!petition) {
    return (
      <Card className="p-8 text-center">
        <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">No Petition Yet</h3>
        <p className="text-muted-foreground mb-4">
          No petition has been created for this development.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Offline Indicator */}
      {!isOnline && (
        <div className="bg-muted border border-border rounded-md p-3 flex items-center gap-2">
          <WifiOff className="h-4 w-4 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            You're offline. Signatures will be queued and synced when you're back online.
          </p>
        </div>
      )}

      {/* Queued Signatures Alert */}
      {queuedCount > 0 && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-700 rounded-md p-3">
          <p className="text-sm text-amber-900 dark:text-amber-100">
            {queuedCount} signature{queuedCount > 1 ? 's' : ''} queued for sync
          </p>
        </div>
      )}

      {/* Petition Info */}
      <Card className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 text-primary rounded-full p-3">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-2xl font-bold" data-testid="text-signature-count">
                  {petition.signatureCount}
                </h3>
                <p className="text-sm text-muted-foreground">signatures</p>
              </div>
            </div>
            <div className="flex gap-2">
              <ShareButton
                developmentId={developmentId}
                petitionTitle={petition.title}
                developmentTitle={petition.development.title}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={handleExport}
                data-testid="button-export-csv"
                disabled={!isOnline}
              >
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-2">{petition.title}</h4>
            <p className="text-muted-foreground">{petition.body}</p>
          </div>
        </div>
      </Card>

      {/* Sign Form */}
      <Card className="p-6">
        <h4 className="font-semibold mb-4">Sign this Petition</h4>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="signer-name">Your Name or Initials</Label>
            <Input
              id="signer-name"
              placeholder="e.g., John Doe or J.D."
              value={signerLabel}
              onChange={(e) => setSignerLabel(e.target.value)}
              data-testid="input-signer-name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="neighborhood">Your Neighborhood</Label>
            <Select value={neighborhoodId} onValueChange={setNeighborhoodId}>
              <SelectTrigger id="neighborhood" data-testid="select-neighborhood">
                <SelectValue placeholder="Select neighborhood" />
              </SelectTrigger>
              <SelectContent>
                {neighborhoods.map((n) => (
                  <SelectItem key={n.id} value={n.id}>
                    {n.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="comment">Comment (optional)</Label>
            <Textarea
              id="comment"
              placeholder="Share why this matters to you..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              data-testid="textarea-comment"
            />
          </div>

          <Button
            onClick={handleSign}
            disabled={!signerLabel || !neighborhoodId || signMutation.isPending}
            className="w-full"
            data-testid="button-sign-petition"
          >
            {signMutation.isPending ? "Signing..." : "Sign Petition"}
          </Button>
        </div>
      </Card>

      {/* Recent Signatures */}
      {petition.signatures.length > 0 && (
        <Card className="p-6">
          <h4 className="font-semibold mb-4 flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Recent Signatures
          </h4>
          <div className="space-y-4">
            {petition.signatures.slice(0, 10).map((sig) => (
              <div
                key={sig.id}
                className="border-b border-border pb-4 last:border-0 last:pb-0"
                data-testid={`signature-${sig.id}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-medium">{sig.signerLabel}</p>
                    <p className="text-sm text-muted-foreground">
                      {sig.neighborhood.name}
                    </p>
                    {sig.comment && (
                      <p className="text-sm text-foreground mt-2">{sig.comment}</p>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(sig.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
