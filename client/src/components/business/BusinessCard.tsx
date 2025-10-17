import { MapPin, Store } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { BusinessWithNeighborhood } from "@shared/schema";

interface BusinessCardProps {
  business: BusinessWithNeighborhood;
}

export function BusinessCard({ business }: BusinessCardProps) {
  return (
    <Card
      className="p-6 hover-elevate active-elevate-2 transition-all duration-200"
      data-testid={`card-business-${business.id}`}
    >
      <div className="space-y-4">
        {/* Icon Placeholder */}
        <div className="bg-primary/10 text-primary rounded-lg p-4 w-fit">
          <Store className="h-8 w-8" />
        </div>

        {/* Name */}
        <div>
          <h3 className="text-lg font-semibold text-foreground">{business.name}</h3>
          <Badge variant="secondary" className="mt-2">
            {business.category}
          </Badge>
        </div>

        {/* Address */}
        <p className="text-sm text-muted-foreground">{business.addressText}</p>

        {/* Neighborhood */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span>{business.neighborhood.name}</span>
        </div>

        {/* Description */}
        {business.description && (
          <p className="text-sm text-foreground line-clamp-3">{business.description}</p>
        )}
      </div>
    </Card>
  );
}
