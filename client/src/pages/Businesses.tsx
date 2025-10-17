import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Store } from "lucide-react";
import { BusinessCard } from "@/components/business/BusinessCard";
import { BusinessCardSkeleton } from "@/components/ui/loading-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import type { BusinessWithNeighborhood } from "@shared/schema";

export default function Businesses() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { data: businesses = [], isLoading } = useQuery<BusinessWithNeighborhood[]>({
    queryKey: ["/api/businesses"],
  });

  // Get all unique categories
  const categories = useMemo(() => {
    const cats = new Set<string>();
    businesses.forEach((b) => cats.add(b.category));
    return Array.from(cats).sort();
  }, [businesses]);

  // Filter businesses
  const filteredBusinesses = useMemo(() => {
    if (!selectedCategory) return businesses;
    return businesses.filter((b) => b.category === selectedCategory);
  }, [businesses, selectedCategory]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">Small Businesses Directory</h1>
        <p className="text-muted-foreground">
          Support local businesses that make our neighborhoods unique.
        </p>
      </div>

      {/* Category Filter */}
      {!isLoading && categories.length > 0 && (
        <div className="mb-8">
          <h3 className="text-sm font-medium text-muted-foreground mb-3">Filter by Category</h3>
          <div className="flex flex-wrap gap-2">
            <Badge
              variant={selectedCategory === null ? "default" : "outline"}
              className="cursor-pointer hover-elevate active-elevate-2"
              onClick={() => setSelectedCategory(null)}
              data-testid="badge-category-all"
            >
              All
            </Badge>
            {categories.map((cat) => (
              <Badge
                key={cat}
                variant={selectedCategory === cat ? "default" : "outline"}
                className="cursor-pointer hover-elevate active-elevate-2"
                onClick={() => setSelectedCategory(cat)}
                data-testid={`badge-category-${cat}`}
              >
                {cat}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Results Count */}
      {!isLoading && (
        <div className="mb-6">
          <p className="text-sm text-muted-foreground">
            {filteredBusinesses.length}{" "}
            {filteredBusinesses.length === 1 ? "business" : "businesses"} found
          </p>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <BusinessCardSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && filteredBusinesses.length === 0 && (
        <EmptyState
          icon={Store}
          title="No businesses found"
          description="No businesses match your selected category."
        />
      )}

      {/* Business Cards */}
      {!isLoading && filteredBusinesses.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBusinesses.map((business) => (
            <BusinessCard key={business.id} business={business} />
          ))}
        </div>
      )}
    </div>
  );
}
