import { Link } from "wouter";
import { MapPin, CheckCircle2, Calendar } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "./StatusBadge";
import type { DevelopmentWithDetails } from "@shared/schema";

interface DevelopmentCardProps {
  development: DevelopmentWithDetails;
}

export function DevelopmentCard({ development }: DevelopmentCardProps) {
  return (
    <Link href={`/dev/${development.id}`}>
      <Card
        className="p-6 hover-elevate active-elevate-2 transition-all duration-200 cursor-pointer"
        data-testid={`card-development-${development.id}`}
      >
        <div className="space-y-4">
          {/* Title and Verified Badge */}
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg font-semibold text-foreground flex-1 line-clamp-2">
              {development.title}
            </h3>
            {development.verified && (
              <div
                className="flex items-center gap-1 text-status-verified shrink-0"
                data-testid="badge-verified"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span className="text-xs font-medium">Verified</span>
              </div>
            )}
          </div>

          {/* Neighborhood */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{development.neighborhood.name}</span>
          </div>

          {/* Status */}
          <div>
            <StatusBadge status={development.status as any} />
          </div>

          {/* Tags */}
          {development.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {development.tags.map((tag, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="rounded-md bg-muted px-2.5 py-1 text-xs"
                  data-testid={`badge-tag-${tag}`}
                >
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          {/* Created Date */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2 border-t border-border">
            <Calendar className="h-3 w-3" />
            <span>
              {new Date(development.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
