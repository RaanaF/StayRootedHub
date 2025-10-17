import { Card } from "@/components/ui/card";

export function DevelopmentCardSkeleton() {
  return (
    <Card className="p-6">
      <div className="space-y-4 animate-pulse">
        <div className="h-6 bg-muted rounded w-3/4" />
        <div className="h-4 bg-muted rounded w-1/2" />
        <div className="h-8 bg-muted rounded-full w-24" />
        <div className="flex gap-2">
          <div className="h-6 bg-muted rounded w-20" />
          <div className="h-6 bg-muted rounded w-20" />
        </div>
        <div className="h-4 bg-muted rounded w-1/3" />
      </div>
    </Card>
  );
}

export function BusinessCardSkeleton() {
  return (
    <Card className="p-6">
      <div className="space-y-4 animate-pulse">
        <div className="h-16 w-16 bg-muted rounded-lg" />
        <div className="h-6 bg-muted rounded w-2/3" />
        <div className="h-4 bg-muted rounded w-1/2" />
        <div className="h-4 bg-muted rounded w-full" />
      </div>
    </Card>
  );
}
