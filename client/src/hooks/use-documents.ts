import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { type InsertDocument } from "@shared/schema";
import { addLocalDocument, getAllDocuments, getUnsyncedDocuments, markAsSynced, bulkImportDocuments } from "../lib/db";
import { useToast } from "@/hooks/use-toast";

export interface LocalDocument extends InsertDocument {
  localId?: number;
  synced: boolean;
  createdAt?: Date | null;
}

// 1. Hook to read documents from IndexedDB (Offline-First source of truth)
export function useDocuments() {
  return useQuery({
    queryKey: ['local-documents'],
    queryFn: async () => {
      const docs = await getAllDocuments();
      // Sort by newest first
      return docs.sort((a, b) => 
        new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
    },
    // Refresh often to reflect local changes immediately
    refetchInterval: 1000, 
  });
}

// 2. Hook to create a document (Stores in IDB first)
export function useCreateDocument() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertDocument) => {
      // 1. Save to IndexedDB
      await addLocalDocument(data);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['local-documents'] });
      toast({
        title: "Document Saved Locally",
        description: "Your file is safe in the local vault.",
      });
    },
    onError: (err) => {
      toast({
        title: "Error saving document",
        description: err.message,
        variant: "destructive",
      });
    }
  });
}

// 3. Hook to Sync to Server
export function useSyncDocuments() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async () => {
      const unsynced = await getUnsyncedDocuments();
      
      if (unsynced.length === 0) return { count: 0 };

      // Transform for API (remove localId, synced)
      const payload = unsynced.map(({ localId, synced, ...rest }) => rest);

      const res = await fetch(api.documents.sync.path, {
        method: api.documents.sync.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Sync failed");

      // Mark as synced locally
      const localIds = unsynced.map(d => d.localId).filter((id): id is number => id !== undefined);
      await markAsSynced(localIds);
      
      return { count: unsynced.length };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['local-documents'] });
      if (data.count > 0) {
        toast({
          title: "Sync Complete",
          description: `Successfully synced ${data.count} documents to the cloud.`,
        });
      } else {
        toast({
          title: "Nothing to Sync",
          description: "Your vault is already up to date.",
        });
      }
    },
    onError: () => {
      toast({
        title: "Sync Failed",
        description: "Could not reach the server. Data remains safe locally.",
        variant: "destructive",
      });
    }
  });
}

// 4. Hook to Import JSON
export function useImportDocuments() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (jsonContent: string) => {
      try {
        const data = JSON.parse(jsonContent);
        if (!Array.isArray(data)) throw new Error("Invalid format: Expected an array");
        await bulkImportDocuments(data);
        return data.length;
      } catch (e) {
        throw new Error("Failed to parse or import JSON file");
      }
    },
    onSuccess: (count) => {
      queryClient.invalidateQueries({ queryKey: ['local-documents'] });
      toast({
        title: "Import Successful",
        description: `Imported ${count} documents into your vault.`,
      });
    },
    onError: (err) => {
      toast({
        title: "Import Failed",
        description: err.message,
        variant: "destructive",
      });
    }
  });
}
