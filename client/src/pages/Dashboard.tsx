import { useState, useRef } from "react";
import { useDocuments, useSyncDocuments, useImportDocuments, type LocalDocument } from "@/hooks/use-documents";
import { CreateDocumentDialog } from "@/components/CreateDocumentDialog";
import { DocumentCard } from "@/components/DocumentCard";
import { VaultStats } from "@/components/VaultStats";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, RefreshCw, Download, Upload, Loader2, FolderOpen } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Dashboard() {
  const { data: documents = [], isLoading } = useDocuments();
  const { mutate: sync, isPending: isSyncing } = useSyncDocuments();
  const { mutate: importJson, isPending: isImporting } = useImportDocuments();
  const [search, setSearch] = useState("");
  const [selectedUploader, setSelectedUploader] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Group by uploader
  const uploaderGroups = (documents as LocalDocument[]).reduce((acc, doc) => {
    const uploader = doc.uploader as string;
    if (!acc[uploader]) acc[uploader] = [];
    acc[uploader].push(doc);
    return acc;
  }, {} as Record<string, LocalDocument[]>);

  const filteredUploaders = Object.keys(uploaderGroups).filter(uploader =>
    uploader.toLowerCase().includes(search.toLowerCase())
  );

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(documents));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href",     dataStr);
    downloadAnchorNode.setAttribute("download", "vault_backup.json");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          importJson(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero Header */}
      <div className="relative bg-gradient-to-b from-primary/5 to-transparent pb-12 pt-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
            <div>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-2 tracking-tight">
                Secure Vault
              </h1>
              <p className="text-lg text-muted-foreground max-w-xl">
                Offline-first secure document storage. Your files stay with you, locally encrypted and ready to sync.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button 
                variant="outline" 
                onClick={handleExport}
                className="bg-background/50 backdrop-blur-sm"
              >
                <Download className="w-4 h-4 mr-2" />
                Backup
              </Button>
              <Button 
                variant="outline" 
                onClick={handleImportClick}
                disabled={isImporting}
                className="bg-background/50 backdrop-blur-sm"
              >
                {isImporting ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Upload className="w-4 h-4 mr-2" />}
                Restore
              </Button>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".json" 
                onChange={handleFileChange} 
              />
              <Button 
                variant="secondary" 
                onClick={() => sync()} 
                disabled={isSyncing}
                className="bg-primary/10 text-primary hover:bg-primary/20 border-transparent"
              >
                {isSyncing ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <RefreshCw className="w-4 h-4 mr-2" />}
                Sync Cloud
              </Button>
            </div>
          </div>

          <VaultStats documents={documents} />

          {/* Controls Bar */}
          <div className="flex flex-col md:flex-row gap-4 items-center bg-card p-2 rounded-2xl shadow-sm border">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input 
                placeholder="Search documents by name or uploader..." 
                className="pl-10 h-12 border-none shadow-none focus-visible:ring-0 bg-transparent text-lg"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="w-full md:w-auto p-1">
              <CreateDocumentDialog />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 pb-20">
        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
        ) : (
          <div className="mt-8">
            <AnimatePresence mode="wait">
              {selectedUploader ? (
                <motion.div
                  key="uploader-docs"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedUploader(null)}
                        className="-ml-2"
                      >
                        <RefreshCw className="w-4 h-4 mr-2 rotate-180" />
                        Back to Search
                      </Button>
                      <h2 className="text-3xl font-bold text-foreground">
                        Documents by {selectedUploader}
                      </h2>
                    </div>
                    <Badge variant="secondary" className="text-lg px-4 py-1">
                      {uploaderGroups[selectedUploader].length} Files
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {uploaderGroups[selectedUploader].map((doc) => (
                      <DocumentCard key={doc.localId || doc.createdAt?.toString()} doc={doc} />
                    ))}
                  </div>
                </motion.div>
              ) : search.length > 0 ? (
                <motion.div
                  key="search-results"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
                >
                  {filteredUploaders.length > 0 ? (
                    filteredUploaders.map((uploader) => (
                      <button
                        key={uploader}
                        onClick={() => setSelectedUploader(uploader)}
                        className="flex flex-col items-center justify-center p-8 bg-card border border-border rounded-2xl hover:border-primary/50 hover:bg-primary/5 transition-all group"
                      >
                        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                          <FolderOpen className="w-8 h-8 text-primary" />
                        </div>
                        <span className="text-xl font-bold text-foreground mb-1">{uploader}</span>
                        <span className="text-sm text-muted-foreground">
                          {uploaderGroups[uploader].length} documents
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="col-span-full text-center py-20 opacity-50">
                      <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-xl font-medium">No uploaders match "{search}"</h3>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="empty-state"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-24 opacity-50"
                >
                  <div className="bg-muted inline-flex p-8 rounded-full mb-6">
                    <Search className="w-16 h-16 text-muted-foreground" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Search for an Uploader</h3>
                  <p className="text-lg text-muted-foreground">
                    Enter a name above to find documents in the vault.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
