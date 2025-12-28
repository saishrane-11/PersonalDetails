import { type LocalDocument } from "@/hooks/use-documents";
import { format } from "date-fns";
import { FileText, Download, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { motion } from "framer-motion";

interface DocumentCardProps {
  doc: LocalDocument;
}

export function DocumentCard({ doc }: DocumentCardProps) {
  const handleDownload = () => {
    // Convert base64 to blob and trigger download
    const link = document.createElement("a");
    link.href = doc.content as string;
    link.download = doc.name as string; // Browser handles extension usually or assumes based on MIME
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getFileIcon = (mimeType: string | undefined) => {
    // Simple icon logic - could be expanded
    return <FileText className="w-8 h-8 text-primary" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="group bg-card hover:bg-card/50 border border-border/50 hover:border-primary/20 rounded-xl p-5 shadow-sm hover:shadow-md transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-primary/5 rounded-lg group-hover:bg-primary/10 transition-colors">
            {getFileIcon(doc.fileType as string)}
          </div>
          <div>
            <h3 className="font-bold text-lg text-foreground line-clamp-1 group-hover:text-primary transition-colors">
              {doc.name as string}
            </h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
              <span>by {doc.uploader as string}</span>
              <span>•</span>
              <span>{format(new Date((doc.createdAt as Date) || new Date()), "MMM d, yyyy")}</span>
            </div>
          </div>
        </div>
        
        <Tooltip>
          <TooltipTrigger>
            <Badge 
              variant="outline" 
              className={`
                ${doc.synced 
                  ? "bg-green-500/10 text-green-600 border-green-200" 
                  : "bg-amber-500/10 text-amber-600 border-amber-200"}
                transition-colors
              `}
            >
              {doc.synced ? (
                <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
              ) : (
                <Clock className="w-3.5 h-3.5 mr-1" />
              )}
              {doc.synced ? "Synced" : "Local"}
            </Badge>
          </TooltipTrigger>
          <TooltipContent>
            {doc.synced ? "Backed up to cloud" : "Stored only on this device"}
          </TooltipContent>
        </Tooltip>
      </div>

      <div className="pt-4 border-t border-border/50 flex justify-between items-center">
        <span className="text-xs font-mono text-muted-foreground truncate max-w-[150px]">
          {doc.fileType as string}
        </span>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={handleDownload}
          className="text-primary hover:text-primary hover:bg-primary/5 -mr-2"
        >
          <Download className="w-4 h-4 mr-2" />
          Download
        </Button>
      </div>
    </motion.div>
  );
}
