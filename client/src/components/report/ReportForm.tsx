import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, ArrowRight, Upload, X, CheckCircle2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { Neighborhood } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { RichTextDisplay } from "@/components/ui/rich-text-display";

const formSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  addressText: z.string().min(5, "Address is required"),
  neighborhoodId: z.string().min(1, "Neighborhood is required"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  tags: z.string().optional(),
  evidenceLinksText: z.string().optional(),
  meetingNoticeText: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface ReportFormProps {
  neighborhoods: Neighborhood[];
  onSubmit: (data: FormData & { files: File[] }) => void;
  isSubmitting: boolean;
  duplicates?: Array<{ id: string; title: string; similarity: number }>;
}

export function ReportForm({
  neighborhoods,
  onSubmit,
  isSubmitting,
  duplicates = [],
}: ReportFormProps) {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [files, setFiles] = useState<File[]>([]);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      addressText: "",
      neighborhoodId: "",
      description: "",
      tags: "",
      evidenceLinksText: "",
      meetingNoticeText: "",
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files || []);
    setFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleNext = async () => {
    let fieldsToValidate: (keyof FormData)[] = [];
    
    if (step === 1) {
      fieldsToValidate = ['title', 'addressText', 'neighborhoodId'];
    } else if (step === 2) {
      fieldsToValidate = ['description', 'tags'];
    } else if (step === 3) {
      fieldsToValidate = ['evidenceLinksText', 'meetingNoticeText'];
    }
    
    const isValid = await form.trigger(fieldsToValidate);
    if (isValid) {
      setStep((s) => Math.min(s + 1, 4));
    }
  };

  const handleSubmit = (data: FormData) => {
    onSubmit({ ...data, files });
  };

  const totalSteps = 4;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          {[1, 2, 3, 4].map((num) => (
            <div key={num} className="flex items-center flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${
                  num <= step
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
                data-testid={`step-indicator-${num}`}
              >
                {num < step ? <CheckCircle2 className="h-5 w-5" /> : num}
              </div>
              {num < totalSteps && (
                <div
                  className={`h-1 flex-1 mx-2 ${
                    num < step ? "bg-primary" : "bg-muted"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            Step {step} of {totalSteps}
          </p>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(handleSubmit)}>
        {/* Step 1: Basics */}
        {step === 1 && (
          <Card className="p-6 space-y-4">
            <h3 className="text-xl font-semibold">Basic Information</h3>

            <div className="space-y-2">
              <Label htmlFor="title">Development Title *</Label>
              <Input
                id="title"
                {...form.register("title")}
                placeholder="e.g., New Apartment Complex on Main St"
                data-testid="input-title"
              />
              {form.formState.errors.title && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.title.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address *</Label>
              <Input
                id="address"
                {...form.register("addressText")}
                placeholder="123 Main Street"
                data-testid="input-address"
              />
              {form.formState.errors.addressText && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.addressText.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="neighborhood">Neighborhood *</Label>
              <Select
                value={form.watch("neighborhoodId")}
                onValueChange={(value) => form.setValue("neighborhoodId", value)}
              >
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
              {form.formState.errors.neighborhoodId && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.neighborhoodId.message}
                </p>
              )}
            </div>

            {/* Duplicates Warning */}
            {duplicates.length > 0 && (
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-700 rounded-md p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-medium text-amber-900 dark:text-amber-100 mb-2">
                      Similar developments found
                    </h4>
                    <ul className="space-y-2">
                      {duplicates.map((dup) => (
                        <li key={dup.id} className="text-sm text-amber-800 dark:text-amber-200">
                          {dup.title} ({Math.round(dup.similarity * 100)}% similar)
                        </li>
                      ))}
                    </ul>
                    <p className="text-sm text-amber-700 dark:text-amber-300 mt-2">
                      Please verify this is a new development before continuing.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </Card>
        )}

        {/* Step 2: Details */}
        {step === 2 && (
          <Card className="p-6 space-y-4">
            <h3 className="text-xl font-semibold">Development Details</h3>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Controller
                name="description"
                control={form.control}
                render={({ field }) => (
                  <RichTextEditor
                    content={field.value}
                    onChange={field.onChange}
                    placeholder="Describe the development, its impact, and why it matters to the community..."
                  />
                )}
              />
              {form.formState.errors.description && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.description.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">Tags (comma-separated, optional)</Label>
              <Input
                id="tags"
                {...form.register("tags")}
                placeholder="e.g., housing, displacement, gentrification"
                data-testid="input-tags"
              />
              <p className="text-xs text-muted-foreground">
                Separate multiple tags with commas
              </p>
            </div>
          </Card>
        )}

        {/* Step 3: Evidence */}
        {step === 3 && (
          <Card className="p-6 space-y-4">
            <h3 className="text-xl font-semibold">Evidence & Documentation</h3>

            <div className="space-y-2">
              <Label htmlFor="evidence">Evidence Links (optional)</Label>
              <Controller
                name="evidenceLinksText"
                control={form.control}
                render={({ field }) => (
                  <RichTextEditor
                    content={field.value || ''}
                    onChange={field.onChange}
                    placeholder="Add relevant links (news articles, official notices, etc.)"
                  />
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="meeting">Meeting Notice (optional)</Label>
              <Controller
                name="meetingNoticeText"
                control={form.control}
                render={({ field }) => (
                  <RichTextEditor
                    content={field.value || ''}
                    onChange={field.onChange}
                    placeholder="Information about public meetings or hearings"
                  />
                )}
              />
            </div>

            <div className="space-y-2">
              <Label>Upload Photos/Documents (optional)</Label>
              <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center hover:border-primary transition-colors">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                  data-testid="input-files"
                />
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer flex flex-col items-center"
                >
                  <Upload className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-sm font-medium">Click to upload images</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    PNG, JPG up to 10MB
                  </p>
                </label>
              </div>

              {files.length > 0 && (
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {files.map((file, index) => (
                    <div
                      key={index}
                      className="relative group border rounded-md p-2"
                      data-testid={`file-preview-${index}`}
                    >
                      <div className="flex items-center gap-2">
                        <div className="flex-1 truncate text-sm">{file.name}</div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFile(index)}
                          className="h-6 w-6"
                          data-testid={`button-remove-file-${index}`}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Step 4: Review */}
        {step === 4 && (
          <Card className="p-6 space-y-6">
            <h3 className="text-xl font-semibold">Review & Submit</h3>

            <div className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Title</Label>
                <p className="font-medium">{form.watch("title")}</p>
              </div>

              <div>
                <Label className="text-muted-foreground">Address</Label>
                <p className="font-medium">{form.watch("addressText")}</p>
              </div>

              <div>
                <Label className="text-muted-foreground">Neighborhood</Label>
                <p className="font-medium">
                  {
                    neighborhoods.find((n) => n.id === form.watch("neighborhoodId"))
                      ?.name
                  }
                </p>
              </div>

              <div>
                <Label className="text-muted-foreground">Description</Label>
                <RichTextDisplay content={form.watch("description")} />
              </div>

              {form.watch("tags") && (
                <div>
                  <Label className="text-muted-foreground">Tags</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {form
                      .watch("tags")
                      ?.split(",")
                      .map((tag, i) => (
                        <Badge key={i} variant="secondary">
                          {tag.trim()}
                        </Badge>
                      ))}
                  </div>
                </div>
              )}

              {files.length > 0 && (
                <div>
                  <Label className="text-muted-foreground">Attachments</Label>
                  <p className="text-sm">{files.length} file(s) attached</p>
                </div>
              )}
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-300 dark:border-blue-700 rounded-md p-4">
              <p className="text-sm text-blue-900 dark:text-blue-100">
                Your report will be submitted for review. Once approved by moderators, it
                will appear in the public feed.
              </p>
            </div>
          </Card>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6 gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => setStep((s) => Math.max(s - 1, 1))}
            disabled={step === 1}
            data-testid="button-previous"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>

          {step < totalSteps ? (
            <Button
              type="button"
              onClick={handleNext}
              data-testid="button-next"
            >
              Next
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button
              type="submit"
              disabled={isSubmitting}
              data-testid="button-submit-report"
            >
              {isSubmitting ? "Submitting..." : "Submit Report"}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
