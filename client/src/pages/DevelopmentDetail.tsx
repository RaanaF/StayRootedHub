import { useParams, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, MapPin, CheckCircle2, Calendar, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/development/StatusBadge";
import { TimelineView } from "@/components/development/TimelineView";
import { PetitionPanel } from "@/components/petition/PetitionPanel";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type {
  DevelopmentWithDetails,
  PetitionWithDetails,
  Neighborhood,
  InsertPetition,
} from "@shared/schema";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RichTextDisplay } from "@/components/ui/rich-text-display";

export default function DevelopmentDetail() {
  const { id } = useParams();
  const { toast } = useToast();
  const [showCreatePetition, setShowCreatePetition] = useState(false);
  const [petitionTitle, setPetitionTitle] = useState("");
  const [petitionBody, setPetitionBody] = useState("");

  const { data: development, isLoading: loadingDev } = useQuery<DevelopmentWithDetails>({
    queryKey: ["/api/developments", id],
    enabled: !!id,
  });

  const { data: petition, isLoading: loadingPetition } = useQuery<PetitionWithDetails>({
    queryKey: ["/api/petitions", development?.petition?.id],
    enabled: !!development?.petition?.id,
  });

  const { data: neighborhoods = [] } = useQuery<Neighborhood[]>({
    queryKey: ["/api/neighborhoods"],
  });

  const createPetitionMutation = useMutation({
    mutationFn: async (data: InsertPetition) => {
      return await apiRequest("POST", `/api/developments/${id}/petition`, data);
    },
    onSuccess: () => {
      toast({ title: "Petition created successfully!" });
      setShowCreatePetition(false);
      setPetitionTitle("");
      setPetitionBody("");
      queryClient.invalidateQueries({ queryKey: ["/api/developments", id] });
    },
    onError: () => {
      toast({ title: "Failed to create petition", variant: "destructive" });
    },
  });

  const handleCreatePetition = () => {
    if (!petitionTitle || !petitionBody || !id) return;

    createPetitionMutation.mutate({
      developmentId: id,
      title: petitionTitle,
      body: petitionBody,
    });
  };

  if (loadingDev) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/4" />
          <div className="h-12 bg-muted rounded w-3/4" />
          <div className="h-64 bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (!development) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <p className="text-center text-muted-foreground">Development not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <Link href="/">
        <Button variant="ghost" className="mb-6" data-testid="button-back">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Feed
        </Button>
      </Link>

      {/* Hero Section */}
      <div className="space-y-6 mb-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-4xl font-bold mb-4" data-testid="text-development-title">
              {development.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-5 w-5" />
                <span>{development.addressText}</span>
              </div>
              <StatusBadge status={development.status as any} />
              {development.verified && (
                <div className="flex items-center gap-1 text-status-verified">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="text-sm font-medium">Verified</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Neighborhood & Date */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            <span>{development.neighborhood.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span>
              Created {new Date(development.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>
        </div>

        {/* Tags */}
        {development.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {development.tags.map((tag, index) => (
              <span
                key={index}
                className="bg-muted px-3 py-1 rounded-md text-sm"
                data-testid={`tag-${tag}`}
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Images */}
        {development.images.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {development.images.map((image) => (
              <div
                key={image.id}
                className="aspect-video bg-muted rounded-lg overflow-hidden"
              >
                <img
                  src={image.path}
                  alt={image.caption || "Development image"}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="description" className="space-y-6">
        <TabsList>
          <TabsTrigger value="description" data-testid="tab-description">
            Description
          </TabsTrigger>
          <TabsTrigger value="timeline" data-testid="tab-timeline">
            Timeline
          </TabsTrigger>
          <TabsTrigger value="why-it-matters" data-testid="tab-why-it-matters">
            Why It Matters
          </TabsTrigger>
          <TabsTrigger value="petition" data-testid="tab-petition">
            Petition
            {petition && (
              <span className="ml-2 bg-primary text-primary-foreground rounded-full px-2 py-0.5 text-xs">
                {petition.signatureCount}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="description">
          <Card className="p-6">
            <RichTextDisplay content={development.description} />
          </Card>
        </TabsContent>

        <TabsContent value="timeline">
          <Card className="p-6">
            <TimelineView development={development} />
          </Card>
        </TabsContent>

        <TabsContent value="why-it-matters">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Why This Matters</h3>
            <div className="prose prose-sm max-w-none">
              <p className="text-foreground">
                This development could significantly impact the {development.neighborhood.name}{" "}
                neighborhood. Community members have flagged concerns about:
              </p>
              <ul className="mt-4 space-y-2 text-foreground">
                <li>Potential displacement of current residents</li>
                <li>Changes to neighborhood character and affordability</li>
                <li>Impact on local small businesses</li>
                <li>Community access to decision-making processes</li>
              </ul>
              <p className="mt-4 text-foreground">
                Your voice matters. Sign the petition or submit additional information to help
                our community stay informed and organized.
              </p>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="petition">
          {!development.petition && !showCreatePetition && (
            <Card className="p-8 text-center">
              <h3 className="text-lg font-semibold mb-2">No Petition Yet</h3>
              <p className="text-muted-foreground mb-4">
                Create a petition to gather community support.
              </p>
              <Button
                onClick={() => setShowCreatePetition(true)}
                data-testid="button-create-petition"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Petition
              </Button>
            </Card>
          )}

          {!development.petition && showCreatePetition && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Create Petition</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="petition-title">Petition Title</Label>
                  <Input
                    id="petition-title"
                    value={petitionTitle}
                    onChange={(e) => setPetitionTitle(e.target.value)}
                    placeholder="e.g., Stop the Displacement of Local Residents"
                    data-testid="input-petition-title"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="petition-body">Petition Body</Label>
                  <Textarea
                    id="petition-body"
                    value={petitionBody}
                    onChange={(e) => setPetitionBody(e.target.value)}
                    placeholder="Explain why this petition matters and what you're asking for..."
                    rows={6}
                    data-testid="textarea-petition-body"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleCreatePetition}
                    disabled={
                      !petitionTitle || !petitionBody || createPetitionMutation.isPending
                    }
                    data-testid="button-submit-petition"
                  >
                    {createPetitionMutation.isPending ? "Creating..." : "Create Petition"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowCreatePetition(false)}
                    data-testid="button-cancel-petition"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {petition && !loadingPetition && (
            <PetitionPanel
              developmentId={development.id}
              petition={petition}
              neighborhoods={neighborhoods}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
