import { useState, useEffect } from "react";
import { Search, X, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Neighborhood } from "@shared/schema";

interface FilterState {
  neighborhoodIds: string[];
  statuses: string[];
  tags: string[];
  verifiedOnly: boolean;
  search: string;
}

interface DevelopmentFiltersProps {
  neighborhoods: Neighborhood[];
  availableTags: string[];
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  isMobile?: boolean;
}

export function DevelopmentFilters({
  neighborhoods,
  availableTags,
  filters,
  onChange,
  isMobile = false,
}: DevelopmentFiltersProps) {
  const [isOpen, setIsOpen] = useState(!isMobile);

  const toggleNeighborhood = (id: string) => {
    const newIds = filters.neighborhoodIds.includes(id)
      ? filters.neighborhoodIds.filter((nId) => nId !== id)
      : [...filters.neighborhoodIds, id];
    onChange({ ...filters, neighborhoodIds: newIds });
  };

  const toggleStatus = (status: string) => {
    const newStatuses = filters.statuses.includes(status)
      ? filters.statuses.filter((s) => s !== status)
      : [...filters.statuses, status];
    onChange({ ...filters, statuses: newStatuses });
  };

  const toggleTag = (tag: string) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter((t) => t !== tag)
      : [...filters.tags, tag];
    onChange({ ...filters, tags: newTags });
  };

  const clearFilters = () => {
    onChange({
      neighborhoodIds: [],
      statuses: [],
      tags: [],
      verifiedOnly: false,
      search: "",
    });
  };

  const hasActiveFilters =
    filters.neighborhoodIds.length > 0 ||
    filters.statuses.length > 0 ||
    filters.tags.length > 0 ||
    filters.verifiedOnly ||
    filters.search;

  const content = (
    <div className="space-y-6">
      {/* Search */}
      <div className="space-y-2">
        <Label htmlFor="search" className="text-sm font-medium">
          Search
        </Label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="search"
            placeholder="Search developments..."
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            className="pl-10"
            data-testid="input-search"
          />
        </div>
      </div>

      {/* Verified Only */}
      <div className="flex items-center gap-2">
        <Checkbox
          id="verified"
          checked={filters.verifiedOnly}
          onCheckedChange={(checked) =>
            onChange({ ...filters, verifiedOnly: checked as boolean })
          }
          data-testid="checkbox-verified"
        />
        <Label htmlFor="verified" className="text-sm font-medium cursor-pointer">
          Verified only
        </Label>
      </div>

      {/* Neighborhoods */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">Neighborhoods</Label>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {neighborhoods.map((n) => (
            <div key={n.id} className="flex items-center gap-2">
              <Checkbox
                id={`neighborhood-${n.id}`}
                checked={filters.neighborhoodIds.includes(n.id)}
                onCheckedChange={() => toggleNeighborhood(n.id)}
                data-testid={`checkbox-neighborhood-${n.id}`}
              />
              <Label
                htmlFor={`neighborhood-${n.id}`}
                className="text-sm cursor-pointer"
              >
                {n.name}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Status */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">Status</Label>
        <div className="space-y-2">
          {["proposed", "in_review", "approved", "halted"].map((status) => (
            <div key={status} className="flex items-center gap-2">
              <Checkbox
                id={`status-${status}`}
                checked={filters.statuses.includes(status)}
                onCheckedChange={() => toggleStatus(status)}
                data-testid={`checkbox-status-${status}`}
              />
              <Label htmlFor={`status-${status}`} className="text-sm cursor-pointer">
                {status.replace("_", " ").charAt(0).toUpperCase() +
                  status.replace("_", " ").slice(1)}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Tags */}
      {availableTags.length > 0 && (
        <div className="space-y-2">
          <Label className="text-sm font-medium">Tags</Label>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {availableTags.map((tag) => (
              <div key={tag} className="flex items-center gap-2">
                <Checkbox
                  id={`tag-${tag}`}
                  checked={filters.tags.includes(tag)}
                  onCheckedChange={() => toggleTag(tag)}
                  data-testid={`checkbox-tag-${tag}`}
                />
                <Label htmlFor={`tag-${tag}`} className="text-sm cursor-pointer">
                  {tag}
                </Label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Clear Filters */}
      {hasActiveFilters && (
        <Button
          variant="outline"
          size="sm"
          onClick={clearFilters}
          className="w-full"
          data-testid="button-clear-filters"
        >
          <X className="h-4 w-4 mr-2" />
          Clear Filters
        </Button>
      )}
    </div>
  );

  if (isMobile) {
    return (
      <div className="space-y-4">
        <Button
          variant="outline"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full"
          data-testid="button-toggle-filters"
        >
          <Filter className="h-4 w-4 mr-2" />
          {isOpen ? "Hide" : "Show"} Filters
          {hasActiveFilters && (
            <span className="ml-2 bg-primary text-primary-foreground rounded-full px-2 py-0.5 text-xs">
              Active
            </span>
          )}
        </Button>
        {isOpen && <Card className="p-4">{content}</Card>}
      </div>
    );
  }

  return (
    <Card className="p-6 sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
      <h3 className="text-lg font-semibold mb-4">Filters</h3>
      {content}
    </Card>
  );
}
