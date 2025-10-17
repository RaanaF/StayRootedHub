import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Plus, Building2, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DevelopmentCard } from "@/components/development/DevelopmentCard";
import { DevelopmentFilters } from "@/components/development/DevelopmentFilters";
import { DevelopmentCardSkeleton } from "@/components/ui/loading-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { cacheDevelopments, getCachedDevelopments } from "@/lib/offline";
import type { DevelopmentWithDetails, Neighborhood } from "@shared/schema";

interface FilterState {
  neighborhoodIds: string[];
  statuses: string[];
  tags: string[];
  verifiedOnly: boolean;
  search: string;
}

export default function Home() {
  const [filters, setFilters] = useState<FilterState>({
    neighborhoodIds: [],
    statuses: [],
    tags: [],
    verifiedOnly: false,
    search: "",
  });
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [cachedDevs, setCachedDevs] = useState<DevelopmentWithDetails[]>([]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Load cached developments on mount
    getCachedDevelopments().then(cached => {
      if (cached.length > 0) {
        setCachedDevs(cached);
      }
    });

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const { data: neighborhoods = [], isLoading: loadingNeighborhoods } = useQuery<
    Neighborhood[]
  >({
    queryKey: ["/api/neighborhoods"],
  });

  const { data: developments = cachedDevs, isLoading: loadingDevelopments } = useQuery<
    DevelopmentWithDetails[]
  >({
    queryKey: ["/api/developments"],
    enabled: isOnline,
  });

  // Cache developments when fetched
  useEffect(() => {
    if (developments.length > 0 && isOnline) {
      cacheDevelopments(developments);
    }
  }, [developments, isOnline]);

  // Get all unique tags
  const availableTags = useMemo(() => {
    const tags = new Set<string>();
    developments.forEach((dev) => {
      dev.tags.forEach((tag) => tags.add(tag));
    });
    return Array.from(tags).sort();
  }, [developments]);

  // Filter developments
  const filteredDevelopments = useMemo(() => {
    return developments.filter((dev) => {
      // Neighborhood filter
      if (
        filters.neighborhoodIds.length > 0 &&
        !filters.neighborhoodIds.includes(dev.neighborhoodId)
      ) {
        return false;
      }

      // Status filter
      if (filters.statuses.length > 0 && !filters.statuses.includes(dev.status)) {
        return false;
      }

      // Tags filter
      if (
        filters.tags.length > 0 &&
        !filters.tags.some((tag) => dev.tags.includes(tag))
      ) {
        return false;
      }

      // Verified filter
      if (filters.verifiedOnly && !dev.verified) {
        return false;
      }

      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchesTitle = dev.title.toLowerCase().includes(searchLower);
        const matchesAddress = dev.addressText.toLowerCase().includes(searchLower);
        const matchesDescription = dev.description.toLowerCase().includes(searchLower);
        const matchesNeighborhood = dev.neighborhood.name
          .toLowerCase()
          .includes(searchLower);

        if (!matchesTitle && !matchesAddress && !matchesDescription && !matchesNeighborhood) {
          return false;
        }
      }

      return true;
    });
  }, [developments, filters]);

  const isLoading = loadingNeighborhoods || loadingDevelopments;

  return (
    <div>
      {/* Mission Statement Banner */}
      <div className="bg-primary/5 border-b border-border py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Track Developments. Organize Action. Fight Displacement.
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            StayRooted helps residents track neighborhood developments, submit community
            reports, and organize petitions to protect our communities from displacement.
          </p>
          <div className="mt-6">
            <Link href="/report">
              <Button size="lg" data-testid="button-report-development">
                <Plus className="h-5 w-5 mr-2" />
                Report a Development
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Offline Indicator */}
        {!isOnline && (
          <div className="mb-6 bg-muted border border-border rounded-md p-4 flex items-center gap-3">
            <WifiOff className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="font-medium">You're offline</p>
              <p className="text-sm text-muted-foreground">
                Showing cached developments. Some features may be limited.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters - Desktop */}
          <div className="hidden lg:block">
            {!isLoading && (
              <DevelopmentFilters
                neighborhoods={neighborhoods}
                availableTags={availableTags}
                filters={filters}
                onChange={setFilters}
              />
            )}
          </div>

          {/* Developments List */}
          <div className="lg:col-span-3">
            {/* Filters - Mobile */}
            <div className="lg:hidden mb-6">
              {!isLoading && (
                <DevelopmentFilters
                  neighborhoods={neighborhoods}
                  availableTags={availableTags}
                  filters={filters}
                  onChange={setFilters}
                  isMobile
                />
              )}
            </div>

            {/* Results Count */}
            {!isLoading && (
              <div className="mb-6">
                <p className="text-sm text-muted-foreground">
                  {filteredDevelopments.length}{" "}
                  {filteredDevelopments.length === 1 ? "development" : "developments"} found
                </p>
              </div>
            )}

            {/* Loading State */}
            {isLoading && (
              <div className="space-y-6">
                {[...Array(6)].map((_, i) => (
                  <DevelopmentCardSkeleton key={i} />
                ))}
              </div>
            )}

            {/* Empty State */}
            {!isLoading && filteredDevelopments.length === 0 && (
              <EmptyState
                icon={Building2}
                title="No developments found"
                description="Try adjusting your filters or be the first to report a development in your neighborhood."
                action={
                  <Link href="/report">
                    <Button data-testid="button-report-development-empty">
                      <Plus className="h-4 w-4 mr-2" />
                      Report a Development
                    </Button>
                  </Link>
                }
              />
            )}

            {/* Development Cards */}
            {!isLoading && filteredDevelopments.length > 0 && (
              <div className="space-y-6">
                {filteredDevelopments.map((development) => (
                  <DevelopmentCard key={development.id} development={development} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
