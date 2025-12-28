import { db } from "./db";
import { documents, type InsertDocument, type Document } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getDocuments(): Promise<Document[]>;
  createDocument(doc: InsertDocument): Promise<Document>;
  syncDocuments(docs: InsertDocument[]): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  async getDocuments(): Promise<Document[]> {
    return await db.select().from(documents);
  }

  async createDocument(doc: InsertDocument): Promise<Document> {
    const [newDoc] = await db.insert(documents).values(doc).returning();
    return newDoc;
  }

  async syncDocuments(docs: InsertDocument[]): Promise<number> {
    if (docs.length === 0) return 0;
    
    // Check for existing documents based on name, uploader, and content hash (or just name/uploader for simplicity)
    // To prevent duplicate syncing, we can check before inserting
    const existing = await this.getDocuments();
    const existingKeys = new Set(existing.map(d => `${d.name}-${d.uploader}`));

    const toInsert = docs.filter(d => !existingKeys.has(`${d.name}-${d.uploader}`));

    if (toInsert.length === 0) return 0;

    const result = await db.insert(documents).values(toInsert).returning();
    return result.length;
  }
}

export const storage = new DatabaseStorage();
