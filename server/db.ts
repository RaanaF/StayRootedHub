import Database from "better-sqlite3";
import { randomUUID } from "crypto";
import path from "path";
import fs from "fs";

const dbPath = path.join(process.cwd(), "database.sqlite");
export const db = new Database(dbPath);

// Enable foreign keys
db.pragma("foreign_keys = ON");

// Initialize database schema
export function initializeDatabase() {
  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS neighborhoods (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS developments (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      address_text TEXT NOT NULL,
      neighborhood_id TEXT NOT NULL,
      description TEXT NOT NULL,
      tags_json TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'proposed' CHECK(status IN ('proposed','in_review','approved','halted')),
      source_type TEXT NOT NULL DEFAULT 'community' CHECK(source_type IN ('official','community')),
      verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (neighborhood_id) REFERENCES neighborhoods(id)
    );

    CREATE TABLE IF NOT EXISTS development_images (
      id TEXT PRIMARY KEY,
      development_id TEXT NOT NULL,
      path TEXT NOT NULL,
      caption TEXT,
      FOREIGN KEY (development_id) REFERENCES developments(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS petitions (
      id TEXT PRIMARY KEY,
      development_id TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (development_id) REFERENCES developments(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS signatures (
      id TEXT PRIMARY KEY,
      petition_id TEXT NOT NULL,
      signer_label TEXT NOT NULL,
      neighborhood_id TEXT NOT NULL,
      comment TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (petition_id) REFERENCES petitions(id) ON DELETE CASCADE,
      FOREIGN KEY (neighborhood_id) REFERENCES neighborhoods(id)
    );

    CREATE TABLE IF NOT EXISTS businesses (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      address_text TEXT NOT NULL,
      neighborhood_id TEXT NOT NULL,
      description TEXT,
      FOREIGN KEY (neighborhood_id) REFERENCES neighborhoods(id)
    );

    CREATE TABLE IF NOT EXISTS business_development_links (
      id TEXT PRIMARY KEY,
      business_id TEXT NOT NULL,
      development_id TEXT NOT NULL,
      FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE,
      FOREIGN KEY (development_id) REFERENCES developments(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      development_id TEXT,
      evidence_links_text TEXT,
      meeting_notice_text TEXT,
      attachment_paths_json TEXT DEFAULT '[]',
      approved INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (development_id) REFERENCES developments(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS audit_log (
      id TEXT PRIMARY KEY,
      action TEXT NOT NULL,
      entity TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tags (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      approved INTEGER NOT NULL DEFAULT 0,
      usage_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS development_tags (
      id TEXT PRIMARY KEY,
      development_id TEXT NOT NULL,
      tag_id TEXT NOT NULL,
      FOREIGN KEY (development_id) REFERENCES developments(id) ON DELETE CASCADE,
      FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
    );
  `);

  console.log("Database initialized");
}

// Seed data
export function seedDatabase() {
  const neighborhoodCount = db
    .prepare("SELECT COUNT(*) as count FROM neighborhoods")
    .get() as { count: number };

  if (neighborhoodCount.count > 0) {
    console.log("Database already seeded");
    return;
  }

  console.log("Seeding database...");

  // Seed neighborhoods
  const neighborhoods = [
    { id: randomUUID(), name: "Downtown", city: "Portland", state: "OR" },
    { id: randomUUID(), name: "Pearl District", city: "Portland", state: "OR" },
    { id: randomUUID(), name: "Hawthorne", city: "Portland", state: "OR" },
    { id: randomUUID(), name: "Alberta Arts", city: "Portland", state: "OR" },
  ];

  const insertNeighborhood = db.prepare(
    "INSERT INTO neighborhoods (id, name, city, state) VALUES (?, ?, ?, ?)"
  );

  for (const n of neighborhoods) {
    insertNeighborhood.run(n.id, n.name, n.city, n.state);
  }

  // Seed developments
  const now = new Date().toISOString();
  const developments = [
    {
      id: randomUUID(),
      title: "Proposed 15-Story Mixed-Use Tower on Main Street",
      addressText: "123 Main Street",
      neighborhoodId: neighborhoods[0].id,
      description:
        "A 15-story mixed-use development proposed for the heart of downtown. The project includes 200 residential units (only 20% affordable), ground-floor retail, and a parking garage. Community concerns include increased traffic, displacement of existing affordable housing, and loss of neighborhood character.",
      tagsJson: JSON.stringify(["housing", "displacement", "gentrification"]),
      status: "in_review",
      verified: 1,
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now,
    },
    {
      id: randomUUID(),
      title: "Luxury Condos Replace Historic Building",
      addressText: "456 Pearl Avenue",
      neighborhoodId: neighborhoods[1].id,
      description:
        "Developer plans to demolish a 100-year-old historic building to make way for luxury condominiums. The project has sparked outrage among long-time residents and preservationists. Prices are expected to start at $800,000, far beyond the reach of current neighborhood residents.",
      tagsJson: JSON.stringify(["historic preservation", "luxury housing", "displacement"]),
      status: "proposed",
      verified: 1,
      createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now,
    },
    {
      id: randomUUID(),
      title: "Community-Led Affordable Housing Project",
      addressText: "789 Hawthorne Blvd",
      neighborhoodId: neighborhoods[2].id,
      description:
        "A rare win for the community! This 50-unit apartment complex will provide permanently affordable housing for families earning 60% of area median income or less. The project is being developed in partnership with a local nonprofit and includes community spaces and services.",
      tagsJson: JSON.stringify(["affordable housing", "community-led", "victory"]),
      status: "approved",
      verified: 1,
      createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now,
    },
    {
      id: randomUUID(),
      title: "Corporate Office Tower Displaces Local Businesses",
      addressText: "321 Alberta Street",
      neighborhoodId: neighborhoods[3].id,
      description:
        "A tech company plans to build a massive office tower that will displace 8 small businesses, including a family-owned grocery store that has served the community for 40 years. The development has been halted pending community input.",
      tagsJson: JSON.stringify(["displacement", "small business", "corporate development"]),
      status: "halted",
      verified: 0,
      createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now,
    },
  ];

  const insertDevelopment = db.prepare(`
    INSERT INTO developments (
      id, title, address_text, neighborhood_id, description, tags_json, 
      status, source_type, verified, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const d of developments) {
    insertDevelopment.run(
      d.id,
      d.title,
      d.addressText,
      d.neighborhoodId,
      d.description,
      d.tagsJson,
      d.status,
      "community",
      d.verified,
      d.createdAt,
      d.updatedAt
    );
  }

  // Seed businesses
  const businesses = [
    {
      id: randomUUID(),
      name: "Rosa's Corner Cafe",
      category: "Restaurant",
      addressText: "100 Main Street",
      neighborhoodId: neighborhoods[0].id,
      description: "Family-owned cafe serving the community for 25 years",
    },
    {
      id: randomUUID(),
      name: "Pearl Books",
      category: "Retail",
      addressText: "200 Pearl Avenue",
      neighborhoodId: neighborhoods[1].id,
      description: "Independent bookstore and community gathering space",
    },
    {
      id: randomUUID(),
      name: "Hawthorne Grocery",
      category: "Grocery",
      addressText: "300 Hawthorne Blvd",
      neighborhoodId: neighborhoods[2].id,
      description: "Local grocery store with affordable prices",
    },
  ];

  const insertBusiness = db.prepare(`
    INSERT INTO businesses (id, name, category, address_text, neighborhood_id, description)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  for (const b of businesses) {
    insertBusiness.run(
      b.id,
      b.name,
      b.category,
      b.addressText,
      b.neighborhoodId,
      b.description
    );
  }

  console.log("Database seeded successfully");
}

// Create uploads directory
export function ensureUploadsDirectory() {
  const uploadsDir = path.join(process.cwd(), "server", "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
}
