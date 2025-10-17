import express, { type Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import { storage } from "./storage";
import { z } from "zod";
import { randomUUID } from "crypto";
import { Parser } from "json2csv";

// Configure multer for file uploads
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, path.join(process.cwd(), "server", "uploads"));
    },
    filename: (req, file, cb) => {
      const uniqueName = `${Date.now()}-${randomUUID()}${path.extname(file.originalname)}`;
      cb(null, uniqueName);
    },
  }),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

// Validation schemas
const insertDevelopmentSchema = z.object({
  title: z.string().min(1),
  addressText: z.string().min(1),
  neighborhoodId: z.string().min(1),
  description: z.string().min(1),
  tagsJson: z.string().optional(),
  status: z.enum(["proposed", "in_review", "approved", "halted"]).optional(),
  sourceType: z.enum(["official", "community"]).optional(),
  verified: z.boolean().optional(),
});

const insertPetitionSchema = z.object({
  developmentId: z.string().min(1),
  title: z.string().min(1),
  body: z.string().min(1),
});

const insertSignatureSchema = z.object({
  petitionId: z.string().min(1),
  signerLabel: z.string().min(1),
  neighborhoodId: z.string().min(1),
  comment: z.string().optional(),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve uploaded files
  app.use("/uploads", (req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    next();
  });
  app.use("/uploads", express.static(path.join(process.cwd(), "server", "uploads")));

  // GET /api/neighborhoods
  app.get("/api/neighborhoods", async (req, res) => {
    try {
      const neighborhoods = await storage.getNeighborhoods();
      res.json(neighborhoods);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // GET /api/developments
  app.get("/api/developments", async (req, res) => {
    try {
      const developments = await storage.getDevelopments();
      res.json(developments);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // GET /api/developments/:id
  app.get("/api/developments/:id", async (req, res) => {
    try {
      const development = await storage.getDevelopment(req.params.id);
      if (!development) {
        return res.status(404).json({ error: "Development not found" });
      }
      res.json(development);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // POST /api/developments
  app.post("/api/developments", async (req, res) => {
    try {
      const data = insertDevelopmentSchema.parse(req.body);
      const development = await storage.createDevelopment(data);

      await storage.createAuditLog({
        action: "create_development",
        entity: "development",
        entityId: development.id,
        payloadJson: JSON.stringify(data),
      });

      res.json(development);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // PATCH /api/developments/:id
  app.patch("/api/developments/:id", async (req, res) => {
    try {
      const development = await storage.updateDevelopment(req.params.id, req.body);

      await storage.createAuditLog({
        action: "update_development",
        entity: "development",
        entityId: req.params.id,
        payloadJson: JSON.stringify(req.body),
      });

      res.json(development);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // POST /api/developments/:id/images
  app.post("/api/developments/:id/images", upload.array("images", 10), async (req, res) => {
    try {
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      const images = await Promise.all(
        files.map((file) =>
          storage.createDevelopmentImage({
            developmentId: req.params.id,
            path: `/uploads/${file.filename}`,
            caption: undefined,
          })
        )
      );

      res.json(images);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // POST /api/reports
  app.post("/api/reports", upload.array("files", 10), async (req, res) => {
    try {
      const { title, addressText, neighborhoodId, description, tags, evidenceLinksText, meetingNoticeText } = req.body;

      // Create development first
      const development = await storage.createDevelopment({
        title,
        addressText,
        neighborhoodId,
        description,
        tagsJson: tags ? JSON.stringify(tags.split(",").map((t: string) => t.trim()).filter(Boolean)) : "[]",
        status: "proposed",
        sourceType: "community",
        verified: false,
      });

      // Handle file uploads
      const files = (req.files as Express.Multer.File[]) || [];
      const attachmentPaths = files.map((f) => `/uploads/${f.filename}`);

      // Create images for development
      await Promise.all(
        files.map((file) =>
          storage.createDevelopmentImage({
            developmentId: development.id,
            path: `/uploads/${file.filename}`,
            caption: undefined,
          })
        )
      );

      // Create report
      const report = await storage.createReport({
        developmentId: development.id,
        evidenceLinksText: evidenceLinksText || undefined,
        meetingNoticeText: meetingNoticeText || undefined,
        attachmentPathsJson: JSON.stringify(attachmentPaths),
        approved: false,
      });

      await storage.createAuditLog({
        action: "create_report",
        entity: "report",
        entityId: report.id,
        payloadJson: JSON.stringify({ developmentId: development.id }),
      });

      res.json({ report, development });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // GET /api/reports/pending
  app.get("/api/reports/pending", async (req, res) => {
    try {
      const reports = await storage.getPendingReports();
      res.json(reports);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // POST /api/reports/:id/approve
  app.post("/api/reports/:id/approve", async (req, res) => {
    try {
      await storage.approveReport(req.params.id);

      await storage.createAuditLog({
        action: "approve_report",
        entity: "report",
        entityId: req.params.id,
        payloadJson: JSON.stringify({}),
      });

      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // POST /api/reports/:id/reject
  app.post("/api/reports/:id/reject", async (req, res) => {
    try {
      await storage.rejectReport(req.params.id);

      await storage.createAuditLog({
        action: "reject_report",
        entity: "report",
        entityId: req.params.id,
        payloadJson: JSON.stringify({}),
      });

      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // POST /api/reports/:id/merge
  app.post("/api/reports/:id/merge", async (req, res) => {
    try {
      await storage.approveReport(req.params.id);

      await storage.createAuditLog({
        action: "merge_report",
        entity: "report",
        entityId: req.params.id,
        payloadJson: JSON.stringify({}),
      });

      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // POST /api/developments/:id/petition
  app.post("/api/developments/:id/petition", async (req, res) => {
    try {
      const data = insertPetitionSchema.parse({
        ...req.body,
        developmentId: req.params.id,
      });
      const petition = await storage.createPetition(data);

      await storage.createAuditLog({
        action: "create_petition",
        entity: "petition",
        entityId: petition.id,
        payloadJson: JSON.stringify(data),
      });

      res.json(petition);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // GET /api/petitions/:id
  app.get("/api/petitions/:id", async (req, res) => {
    try {
      const petition = await storage.getPetition(req.params.id);
      if (!petition) {
        return res.status(404).json({ error: "Petition not found" });
      }
      res.json(petition);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // POST /api/petitions/:id/sign
  app.post("/api/petitions/:id/sign", async (req, res) => {
    try {
      const data = insertSignatureSchema.parse({
        ...req.body,
        petitionId: req.params.id,
      });
      const signature = await storage.createSignature(data);

      res.json(signature);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // GET /api/petitions/:id/signatures.csv
  app.get("/api/petitions/:id/signatures.csv", async (req, res) => {
    try {
      const petition = await storage.getPetition(req.params.id);
      if (!petition) {
        return res.status(404).json({ error: "Petition not found" });
      }

      const fields = ["signerLabel", "neighborhood.name", "comment", "createdAt"];
      const json2csvParser = new Parser({ fields });
      const csv = json2csvParser.parse(petition.signatures);

      res.header("Content-Type", "text/csv");
      res.header("Content-Disposition", `attachment; filename="petition-${req.params.id}-signatures.csv"`);
      res.send(csv);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // GET /api/businesses
  app.get("/api/businesses", async (req, res) => {
    try {
      const businesses = await storage.getBusinesses();
      res.json(businesses);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // POST /api/businesses
  app.post("/api/businesses", async (req, res) => {
    try {
      const business = await storage.createBusiness(req.body);

      await storage.createAuditLog({
        action: "create_business",
        entity: "business",
        entityId: business.id,
        payloadJson: JSON.stringify(req.body),
      });

      res.json(business);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // GET /api/audit-log
  app.get("/api/audit-log", async (req, res) => {
    try {
      const logs = await storage.getAuditLogs();
      res.json(logs);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
