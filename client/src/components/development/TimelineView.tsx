import { Circle, CheckCircle2 } from "lucide-react";

interface TimelineStage {
  label: string;
  date?: string;
  status: "completed" | "current" | "future";
}

interface TimelineViewProps {
  development: {
    status: string;
    createdAt: string;
    updatedAt: string;
  };
}

export function TimelineView({ development }: TimelineViewProps) {
  const getStages = (): TimelineStage[] => {
    const stages: TimelineStage[] = [
      {
        label: "Created",
        date: development.createdAt,
        status: "completed",
      },
    ];

    if (development.status === "proposed") {
      stages.push({ label: "In Review", status: "future" });
      stages.push({ label: "Approved/Halted", status: "future" });
    } else if (development.status === "in_review") {
      stages.push({
        label: "In Review",
        date: development.updatedAt,
        status: "current",
      });
      stages.push({ label: "Approved/Halted", status: "future" });
    } else if (development.status === "approved") {
      stages.push({ label: "In Review", status: "completed" });
      stages.push({
        label: "Approved",
        date: development.updatedAt,
        status: "completed",
      });
    } else if (development.status === "halted") {
      stages.push({ label: "In Review", status: "completed" });
      stages.push({
        label: "Halted",
        date: development.updatedAt,
        status: "completed",
      });
    }

    return stages;
  };

  const stages = getStages();

  return (
    <div className="space-y-6">
      {stages.map((stage, index) => (
        <div key={index} className="flex gap-4" data-testid={`timeline-stage-${index}`}>
          {/* Icon */}
          <div className="relative flex flex-col items-center">
            <div
              className={`rounded-full p-2 ${
                stage.status === "completed"
                  ? "bg-status-approved/10 text-status-approved"
                  : stage.status === "current"
                  ? "bg-status-in-review/10 text-status-in-review"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {stage.status === "completed" ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <Circle className="h-5 w-5" />
              )}
            </div>
            {index < stages.length - 1 && (
              <div
                className={`w-0.5 flex-1 mt-2 ${
                  stage.status === "completed" ? "bg-status-approved" : "bg-muted"
                }`}
                style={{ minHeight: "2rem" }}
              />
            )}
          </div>

          {/* Content */}
          <div className="flex-1 pb-8">
            <h4
              className={`font-semibold ${
                stage.status === "future"
                  ? "text-muted-foreground"
                  : "text-foreground"
              }`}
            >
              {stage.label}
            </h4>
            {stage.date && (
              <p className="text-sm text-muted-foreground mt-1">
                {new Date(stage.date).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
