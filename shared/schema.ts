import { sql } from "drizzle-orm";
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Neighborhoods
export const neighborhoods = sqliteTable("neighborhoods", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
});

export const insertNeighborhoodSchema = createInsertSchema(neighborhoods);
export type InsertNeighborhood = z.infer<typeof insertNeighborhoodSchema>;
export type Neighborhood = typeof neighborhoods.$inferSelect;

// Developments
export const developments = sqliteTable("developments", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  addressText: text("address_text").notNull(),
  neighborhoodId: text("neighborhood_id").notNull().references(() => neighborhoods.id),
  description: text("description").notNull(),
  tagsJson: text("tags_json").notNull().default("[]"),
  status: text("status").notNull().default("proposed"), // 'proposed','in_review','approved','halted'
  sourceType: text("source_type").notNull().default("community"), // 'official','community'
  verified: integer("verified", { mode: 'boolean' }).notNull().default(false),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const insertDevelopmentSchema = createInsertSchema(developments, {
  tagsJson: z.string().optional(),
  status: z.enum(["proposed", "in_review", "approved", "halted"]).optional(),
  sourceType: z.enum(["official", "community"]).optional(),
  verified: z.boolean().optional(),
}).omit({ id: true, createdAt: true, updatedAt: true });

export type InsertDevelopment = z.infer<typeof insertDevelopmentSchema>;
export type Development = typeof developments.$inferSelect;

// Development Images
export const developmentImages = sqliteTable("development_images", {
  id: text("id").primaryKey(),
  developmentId: text("development_id").notNull().references(() => developments.id, { onDelete: "cascade" }),
  path: text("path").notNull(),
  caption: text("caption"),
});

export const insertDevelopmentImageSchema = createInsertSchema(developmentImages).omit({ id: true });
export type InsertDevelopmentImage = z.infer<typeof insertDevelopmentImageSchema>;
export type DevelopmentImage = typeof developmentImages.$inferSelect;

// Petitions
export const petitions = sqliteTable("petitions", {
  id: text("id").primaryKey(),
  developmentId: text("development_id").notNull().unique().references(() => developments.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  body: text("body").notNull(),
  createdAt: text("created_at").notNull(),
});

export const insertPetitionSchema = createInsertSchema(petitions).omit({ id: true, createdAt: true });
export type InsertPetition = z.infer<typeof insertPetitionSchema>;
export type Petition = typeof petitions.$inferSelect;

// Signatures
export const signatures = sqliteTable("signatures", {
  id: text("id").primaryKey(),
  petitionId: text("petition_id").notNull().references(() => petitions.id, { onDelete: "cascade" }),
  signerLabel: text("signer_label").notNull(),
  neighborhoodId: text("neighborhood_id").notNull().references(() => neighborhoods.id),
  comment: text("comment"),
  createdAt: text("created_at").notNull(),
});

export const insertSignatureSchema = createInsertSchema(signatures).omit({ id: true, createdAt: true });
export type InsertSignature = z.infer<typeof insertSignatureSchema>;
export type Signature = typeof signatures.$inferSelect;

// Businesses
export const businesses = sqliteTable("businesses", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  addressText: text("address_text").notNull(),
  neighborhoodId: text("neighborhood_id").notNull().references(() => neighborhoods.id),
  description: text("description"),
});

export const insertBusinessSchema = createInsertSchema(businesses).omit({ id: true });
export type InsertBusiness = z.infer<typeof insertBusinessSchema>;
export type Business = typeof businesses.$inferSelect;

// Business Development Links
export const businessDevelopmentLinks = sqliteTable("business_development_links", {
  id: text("id").primaryKey(),
  businessId: text("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  developmentId: text("development_id").notNull().references(() => developments.id, { onDelete: "cascade" }),
});

export const insertBusinessDevelopmentLinkSchema = createInsertSchema(businessDevelopmentLinks).omit({ id: true });
export type InsertBusinessDevelopmentLink = z.infer<typeof insertBusinessDevelopmentLinkSchema>;
export type BusinessDevelopmentLink = typeof businessDevelopmentLinks.$inferSelect;

// Reports
export const reports = sqliteTable("reports", {
  id: text("id").primaryKey(),
  developmentId: text("development_id").references(() => developments.id, { onDelete: "cascade" }),
  evidenceLinksText: text("evidence_links_text"),
  meetingNoticeText: text("meeting_notice_text"),
  attachmentPathsJson: text("attachment_paths_json").default("[]"),
  approved: integer("approved", { mode: 'boolean' }).notNull().default(false),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const insertReportSchema = createInsertSchema(reports, {
  attachmentPathsJson: z.string().optional(),
  approved: z.boolean().optional(),
}).omit({ id: true, createdAt: true, updatedAt: true });

export type InsertReport = z.infer<typeof insertReportSchema>;
export type Report = typeof reports.$inferSelect;

// Audit Log
export const auditLog = sqliteTable("audit_log", {
  id: text("id").primaryKey(),
  action: text("action").notNull(),
  entity: text("entity").notNull(),
  entityId: text("entity_id").notNull(),
  payloadJson: text("payload_json").notNull(),
  createdAt: text("created_at").notNull(),
});

export const insertAuditLogSchema = createInsertSchema(auditLog).omit({ id: true, createdAt: true });
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLog.$inferSelect;

// Tags
export const tags = sqliteTable("tags", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
  approved: integer("approved", { mode: 'boolean' }).notNull().default(false),
  usageCount: integer("usage_count").notNull().default(0),
  createdAt: text("created_at").notNull(),
});

export const insertTagSchema = createInsertSchema(tags, {
  approved: z.boolean().optional(),
  usageCount: z.number().optional(),
}).omit({ id: true, createdAt: true });
export type InsertTag = z.infer<typeof insertTagSchema>;
export type Tag = typeof tags.$inferSelect;

// Development Tags (many-to-many relationship)
export const developmentTags = sqliteTable("development_tags", {
  id: text("id").primaryKey(),
  developmentId: text("development_id").notNull().references(() => developments.id, { onDelete: "cascade" }),
  tagId: text("tag_id").notNull().references(() => tags.id, { onDelete: "cascade" }),
});

export const insertDevelopmentTagSchema = createInsertSchema(developmentTags).omit({ id: true });
export type InsertDevelopmentTag = z.infer<typeof insertDevelopmentTagSchema>;
export type DevelopmentTag = typeof developmentTags.$inferSelect;

// Extended types with relations for frontend use
export type DevelopmentWithDetails = Development & {
  neighborhood: Neighborhood;
  images: DevelopmentImage[];
  petition?: Petition;
  tags: string[];
};

export type PetitionWithDetails = Petition & {
  development: Development;
  signatureCount: number;
  signatures: (Signature & { neighborhood: Neighborhood })[];
};

export type BusinessWithNeighborhood = Business & {
  neighborhood: Neighborhood;
};

export type ReportWithDevelopment = Report & {
  development?: Development;
  attachmentPaths: string[];
};
