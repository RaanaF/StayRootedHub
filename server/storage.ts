import { db } from "./db";
import { randomUUID } from "crypto";
import type {
  Neighborhood,
  Development,
  DevelopmentWithDetails,
  InsertDevelopment,
  DevelopmentImage,
  InsertDevelopmentImage,
  Petition,
  PetitionWithDetails,
  InsertPetition,
  Signature,
  InsertSignature,
  Business,
  BusinessWithNeighborhood,
  InsertBusiness,
  Report,
  ReportWithDevelopment,
  InsertReport,
  AuditLog,
  InsertAuditLog,
} from "@shared/schema";

export interface IStorage {
  // Neighborhoods
  getNeighborhoods(): Promise<Neighborhood[]>;
  getNeighborhood(id: string): Promise<Neighborhood | undefined>;

  // Developments
  getDevelopments(filters?: {
    neighborhoodId?: string;
    status?: string;
    verified?: boolean;
    search?: string;
    tags?: string[];
  }): Promise<DevelopmentWithDetails[]>;
  getDevelopment(id: string): Promise<DevelopmentWithDetails | undefined>;
  createDevelopment(data: InsertDevelopment): Promise<Development>;
  updateDevelopment(id: string, data: Partial<InsertDevelopment>): Promise<Development>;
  
  // Development Images
  createDevelopmentImage(data: InsertDevelopmentImage): Promise<DevelopmentImage>;
  
  // Petitions
  getPetition(id: string): Promise<PetitionWithDetails | undefined>;
  createPetition(data: InsertPetition): Promise<Petition>;
  
  // Signatures
  createSignature(data: InsertSignature): Promise<Signature>;
  
  // Businesses
  getBusinesses(): Promise<BusinessWithNeighborhood[]>;
  createBusiness(data: InsertBusiness): Promise<Business>;
  
  // Reports
  getPendingReports(): Promise<ReportWithDevelopment[]>;
  createReport(data: InsertReport): Promise<Report>;
  approveReport(id: string): Promise<void>;
  rejectReport(id: string): Promise<void>;
  
  // Audit Log
  createAuditLog(data: InsertAuditLog): Promise<AuditLog>;
  getAuditLogs(limit?: number): Promise<AuditLog[]>;
}

export class SQLiteStorage implements IStorage {
  // Neighborhoods
  async getNeighborhoods(): Promise<Neighborhood[]> {
    return db.prepare("SELECT * FROM neighborhoods ORDER BY name").all() as Neighborhood[];
  }

  async getNeighborhood(id: string): Promise<Neighborhood | undefined> {
    return db.prepare("SELECT * FROM neighborhoods WHERE id = ?").get(id) as Neighborhood | undefined;
  }

  // Developments
  async getDevelopments(filters?: {
    neighborhoodId?: string;
    status?: string;
    verified?: boolean;
    search?: string;
    tags?: string[];
  }): Promise<DevelopmentWithDetails[]> {
    let query = `
      SELECT d.*, n.id as n_id, n.name as n_name, n.city as n_city, n.state as n_state
      FROM developments d
      JOIN neighborhoods n ON d.neighborhood_id = n.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (filters?.neighborhoodId) {
      query += " AND d.neighborhood_id = ?";
      params.push(filters.neighborhoodId);
    }

    if (filters?.status) {
      query += " AND d.status = ?";
      params.push(filters.status);
    }

    if (filters?.verified !== undefined) {
      query += " AND d.verified = ?";
      params.push(filters.verified ? 1 : 0);
    }

    query += " ORDER BY d.created_at DESC";

    const rows = db.prepare(query).all(...params) as any[];

    return rows.map((row) => {
      const development: DevelopmentWithDetails = {
        id: row.id,
        title: row.title,
        addressText: row.address_text,
        neighborhoodId: row.neighborhood_id,
        description: row.description,
        tagsJson: row.tags_json,
        status: row.status,
        sourceType: row.source_type,
        verified: Boolean(row.verified),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        neighborhood: {
          id: row.n_id,
          name: row.n_name,
          city: row.n_city,
          state: row.n_state,
        },
        images: this.getDevelopmentImagesSync(row.id),
        petition: this.getDevelopmentPetitionSync(row.id),
        tags: JSON.parse(row.tags_json),
      };
      return development;
    });
  }

  private getDevelopmentImagesSync(developmentId: string): DevelopmentImage[] {
    return db
      .prepare("SELECT * FROM development_images WHERE development_id = ?")
      .all(developmentId) as DevelopmentImage[];
  }

  private getDevelopmentPetitionSync(developmentId: string): Petition | undefined {
    return db
      .prepare("SELECT * FROM petitions WHERE development_id = ?")
      .get(developmentId) as Petition | undefined;
  }

  async getDevelopment(id: string): Promise<DevelopmentWithDetails | undefined> {
    const developments = await this.getDevelopments();
    return developments.find((d) => d.id === id);
  }

  async createDevelopment(data: InsertDevelopment): Promise<Development> {
    const id = randomUUID();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO developments (
        id, title, address_text, neighborhood_id, description, tags_json,
        status, source_type, verified, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      data.title,
      data.addressText,
      data.neighborhoodId,
      data.description,
      data.tagsJson || "[]",
      data.status || "proposed",
      data.sourceType || "community",
      data.verified ? 1 : 0,
      now,
      now
    );

    return {
      id,
      ...data,
      tagsJson: data.tagsJson || "[]",
      status: data.status || "proposed",
      sourceType: data.sourceType || "community",
      verified: data.verified || false,
      createdAt: now,
      updatedAt: now,
    };
  }

  async updateDevelopment(id: string, data: Partial<InsertDevelopment>): Promise<Development> {
    const now = new Date().toISOString();
    const updates: string[] = [];
    const params: any[] = [];

    if (data.title !== undefined) {
      updates.push("title = ?");
      params.push(data.title);
    }
    if (data.status !== undefined) {
      updates.push("status = ?");
      params.push(data.status);
    }
    if (data.verified !== undefined) {
      updates.push("verified = ?");
      params.push(data.verified ? 1 : 0);
    }

    updates.push("updated_at = ?");
    params.push(now);
    params.push(id);

    db.prepare(`UPDATE developments SET ${updates.join(", ")} WHERE id = ?`).run(...params);

    const updated = db.prepare("SELECT * FROM developments WHERE id = ?").get(id) as any;
    return {
      id: updated.id,
      title: updated.title,
      addressText: updated.address_text,
      neighborhoodId: updated.neighborhood_id,
      description: updated.description,
      tagsJson: updated.tags_json,
      status: updated.status,
      sourceType: updated.source_type,
      verified: Boolean(updated.verified),
      createdAt: updated.created_at,
      updatedAt: updated.updated_at,
    };
  }

  // Development Images
  async createDevelopmentImage(data: InsertDevelopmentImage): Promise<DevelopmentImage> {
    const id = randomUUID();
    db.prepare(`
      INSERT INTO development_images (id, development_id, path, caption)
      VALUES (?, ?, ?, ?)
    `).run(id, data.developmentId, data.path, data.caption || null);

    return { id, ...data };
  }

  // Petitions
  async getPetition(id: string): Promise<PetitionWithDetails | undefined> {
    const petition = db.prepare("SELECT * FROM petitions WHERE id = ?").get(id) as Petition | undefined;
    if (!petition) return undefined;

    const development = await this.getDevelopment(petition.developmentId);
    if (!development) return undefined;

    const signatures = db.prepare(`
      SELECT s.*, n.id as n_id, n.name as n_name, n.city as n_city, n.state as n_state
      FROM signatures s
      JOIN neighborhoods n ON s.neighborhood_id = n.id
      WHERE s.petition_id = ?
      ORDER BY s.created_at DESC
    `).all(id) as any[];

    return {
      ...petition,
      development,
      signatureCount: signatures.length,
      signatures: signatures.map((s) => ({
        id: s.id,
        petitionId: s.petition_id,
        signerLabel: s.signer_label,
        neighborhoodId: s.neighborhood_id,
        comment: s.comment,
        createdAt: s.created_at,
        neighborhood: {
          id: s.n_id,
          name: s.n_name,
          city: s.n_city,
          state: s.n_state,
        },
      })),
    };
  }

  async createPetition(data: InsertPetition): Promise<Petition> {
    const id = randomUUID();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO petitions (id, development_id, title, body, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, data.developmentId, data.title, data.body, now);

    return { id, ...data, createdAt: now };
  }

  // Signatures
  async createSignature(data: InsertSignature): Promise<Signature> {
    const id = randomUUID();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO signatures (id, petition_id, signer_label, neighborhood_id, comment, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, data.petitionId, data.signerLabel, data.neighborhoodId, data.comment || null, now);

    return { id, ...data, createdAt: now };
  }

  // Businesses
  async getBusinesses(): Promise<BusinessWithNeighborhood[]> {
    const rows = db.prepare(`
      SELECT b.*, n.id as n_id, n.name as n_name, n.city as n_city, n.state as n_state
      FROM businesses b
      JOIN neighborhoods n ON b.neighborhood_id = n.id
      ORDER BY b.name
    `).all() as any[];

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      category: row.category,
      addressText: row.address_text,
      neighborhoodId: row.neighborhood_id,
      description: row.description,
      neighborhood: {
        id: row.n_id,
        name: row.n_name,
        city: row.n_city,
        state: row.n_state,
      },
    }));
  }

  async createBusiness(data: InsertBusiness): Promise<Business> {
    const id = randomUUID();

    db.prepare(`
      INSERT INTO businesses (id, name, category, address_text, neighborhood_id, description)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, data.name, data.category, data.addressText, data.neighborhoodId, data.description || null);

    return { id, ...data };
  }

  // Reports
  async getPendingReports(): Promise<ReportWithDevelopment[]> {
    const rows = db.prepare(`
      SELECT r.*, d.id as d_id, d.title as d_title, d.address_text as d_address, d.description as d_description
      FROM reports r
      LEFT JOIN developments d ON r.development_id = d.id
      WHERE r.approved = 0
      ORDER BY r.created_at DESC
    `).all() as any[];

    return rows.map((row) => ({
      id: row.id,
      developmentId: row.development_id,
      evidenceLinksText: row.evidence_links_text,
      meetingNoticeText: row.meeting_notice_text,
      attachmentPathsJson: row.attachment_paths_json,
      approved: Boolean(row.approved),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      development: row.d_id
        ? {
            id: row.d_id,
            title: row.d_title,
            addressText: row.d_address,
            description: row.d_description,
          }
        : undefined,
      attachmentPaths: JSON.parse(row.attachment_paths_json || "[]"),
    })) as ReportWithDevelopment[];
  }

  async createReport(data: InsertReport): Promise<Report> {
    const id = randomUUID();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO reports (
        id, development_id, evidence_links_text, meeting_notice_text,
        attachment_paths_json, approved, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      data.developmentId || null,
      data.evidenceLinksText || null,
      data.meetingNoticeText || null,
      data.attachmentPathsJson || "[]",
      data.approved ? 1 : 0,
      now,
      now
    );

    return {
      id,
      ...data,
      attachmentPathsJson: data.attachmentPathsJson || "[]",
      approved: data.approved || false,
      createdAt: now,
      updatedAt: now,
    };
  }

  async approveReport(id: string): Promise<void> {
    const now = new Date().toISOString();
    db.prepare("UPDATE reports SET approved = 1, updated_at = ? WHERE id = ?").run(now, id);
    
    // Update associated development to verified
    const report = db.prepare("SELECT development_id FROM reports WHERE id = ?").get(id) as any;
    if (report?.development_id) {
      db.prepare("UPDATE developments SET verified = 1, updated_at = ? WHERE id = ?").run(
        now,
        report.development_id
      );
    }
  }

  async rejectReport(id: string): Promise<void> {
    db.prepare("DELETE FROM reports WHERE id = ?").run(id);
  }

  // Audit Log
  async createAuditLog(data: InsertAuditLog): Promise<AuditLog> {
    const id = randomUUID();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO audit_log (id, action, entity, entity_id, payload_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, data.action, data.entity, data.entityId, data.payloadJson, now);

    return { id, ...data, createdAt: now };
  }

  async getAuditLogs(limit: number = 50): Promise<AuditLog[]> {
    return db
      .prepare("SELECT * FROM audit_log ORDER BY created_at DESC LIMIT ?")
      .all(limit) as AuditLog[];
  }
}

export const storage = new SQLiteStorage();
