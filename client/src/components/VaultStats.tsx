import { Database, Cloud, HardDrive } from "lucide-react";
import { type LocalDocument } from "@/hooks/use-documents";

interface VaultStatsProps {
  documents: LocalDocument[];
}

export function VaultStats({ documents }: VaultStatsProps) {
  const total = documents.length;
  const synced = documents.filter(d => d.synced).length;
  const local = total - synced;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      <div className="bg-card rounded-xl p-5 border shadow-sm flex items-center gap-4">
        <div className="p-3 rounded-full bg-blue-500/10 text-blue-600">
          <Database className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">Total Documents</p>
          <h4 className="text-2xl font-bold font-display">{total}</h4>
        </div>
      </div>
      
      <div className="bg-card rounded-xl p-5 border shadow-sm flex items-center gap-4">
        <div className="p-3 rounded-full bg-green-500/10 text-green-600">
          <Cloud className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">Synced to Cloud</p>
          <h4 className="text-2xl font-bold font-display">{synced}</h4>
        </div>
      </div>

      <div className="bg-card rounded-xl p-5 border shadow-sm flex items-center gap-4">
        <div className="p-3 rounded-full bg-amber-500/10 text-amber-600">
          <HardDrive className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">Local Only</p>
          <h4 className="text-2xl font-bold font-display">{local}</h4>
        </div>
      </div>
    </div>
  );
}
