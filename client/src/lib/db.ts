import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { type Document } from '@shared/schema';

// Define the DB Schema
interface VaultDB extends DBSchema {
  [key: string]: any;
  documents: {
    key: number;
    value: Omit<Document, 'id'> & { id?: number; localId?: number; synced: boolean; createdAt: Date | null };
    indexes: { 'by-synced': boolean };
  };
}

const DB_NAME = 'public-vault-db';
const DB_VERSION = 1;

// Initialize DB
export async function initDB() {
  return openDB<VaultDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('documents')) {
        const store = db.createObjectStore('documents', { keyPath: 'localId', autoIncrement: true });
        store.createIndex('by-synced', 'synced');
      }
    },
  });
}

// Add a document locally
export async function addLocalDocument(doc: Omit<Document, 'id' | 'createdAt'>) {
  const db = await initDB();
  const newDoc = {
    ...doc,
    createdAt: new Date(),
    synced: false
  };
  return db.add('documents', newDoc);
}

// Get all documents
export async function getAllDocuments() {
  const db = await initDB();
  return db.getAll('documents');
}

// Get unsynced documents
export async function getUnsyncedDocuments() {
  const db = await initDB();
  return db.getAllFromIndex('documents', 'by-synced', false);
}

// Mark documents as synced
export async function markAsSynced(localIds: number[]) {
  const db = await initDB();
  const tx = db.transaction('documents', 'readwrite');
  await Promise.all(
    localIds.map(async (id) => {
      const doc = await tx.store.get(id);
      if (doc) {
        doc.synced = true;
        await tx.store.put(doc);
      }
    })
  );
  await tx.done;
}

// Bulk Import
export async function bulkImportDocuments(docs: any[]) {
  const db = await initDB();
  const tx = db.transaction('documents', 'readwrite');
  for (const doc of docs) {
    // Basic validation could happen here
    if (doc.name && doc.content) {
       await tx.store.add({
         ...doc,
         localId: undefined, // ensure new ID
         synced: false,
         createdAt: doc.createdAt ? new Date(doc.createdAt) : new Date()
       });
    }
  }
  await tx.done;
}

// Clear all data (for testing/reset)
export async function clearDatabase() {
  const db = await initDB();
  await db.clear('documents');
}
