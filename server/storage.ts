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
    
    // Simple sync: Insert all, ignoring duplicates (or allowing them for simplicity)
    // For a real sync, we might check IDs or use ON CONFLICT DO NOTHING
    // Since we are using an MVP approach, we'll just insert and let the server generate new IDs
    // OR we could try to preserve UUIDs if we allowed them in schema. 
    // Our schema says 'id' is serial (auto-increment server side), so new IDs will be generated.
    // This is fine for a backup sync.
    
    const result = await db.insert(documents).values(docs).returning();
    return result.length;
  }
}

export const storage = new DatabaseStorage();
