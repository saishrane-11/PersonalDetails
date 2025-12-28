import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Upload, FileText, Loader2 } from "lucide-react";
import { useCreateDocument } from "@/hooks/use-documents";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertDocumentSchema } from "@shared/schema";

// Helper to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

// Form schema with file validation
const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  uploader: z.string().min(1, "Uploader name is required"),
});

export function CreateDocumentDialog() {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { mutate: createDocument, isPending } = useCreateDocument();
  const { toast } = useToast();

  const { register, handleSubmit, formState: { errors }, reset } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    if (!file) {
      toast({ title: "File required", description: "Please select a file to upload.", variant: "destructive" });
      return;
    }

    try {
      setIsProcessing(true);
      const base64Content = await fileToBase64(file);
      
      createDocument({
        name: data.name,
        uploader: data.uploader,
        content: base64Content,
        fileType: file.type,
      }, {
        onSuccess: () => {
          setOpen(false);
          reset();
          setFile(null);
          setIsProcessing(false);
        },
        onError: () => setIsProcessing(false)
      });
    } catch (error) {
      console.error(error);
      setIsProcessing(false);
      toast({ title: "Error", description: "Failed to process file", variant: "destructive" });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all duration-300">
          <Plus className="w-4 h-4 mr-2" />
          Add Document
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">Upload to Vault</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="uploader">Uploader Name</Label>
            <Input 
              id="uploader" 
              placeholder="Who are you?" 
              {...register("uploader")}
              className="focus-visible:ring-primary"
            />
            {errors.uploader && <p className="text-sm text-destructive">{errors.uploader.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Document Name</Label>
            <Input 
              id="name" 
              placeholder="Quarterly Report 2024" 
              {...register("name")} 
              className="focus-visible:ring-primary"
            />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>File Attachment</Label>
            <div 
              className={`
                border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors
                ${file ? 'border-primary bg-primary/5' : 'border-input hover:border-primary/50 hover:bg-muted/50'}
              `}
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleFileChange}
              />
              
              {file ? (
                <div className="flex flex-col items-center text-primary">
                  <FileText className="w-10 h-10 mb-2" />
                  <span className="font-medium">{file.name}</span>
                  <span className="text-xs opacity-70">{(file.size / 1024).toFixed(1)} KB</span>
                </div>
              ) : (
                <div className="flex flex-col items-center text-muted-foreground">
                  <Upload className="w-10 h-10 mb-2 opacity-50" />
                  <span className="font-medium">Click to select a file</span>
                  <span className="text-xs opacity-70">Any file type accepted</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button 
              type="submit" 
              disabled={isPending || isProcessing}
              className="w-full sm:w-auto"
            >
              {isPending || isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Encrypting & Storing...
                </>
              ) : (
                "Save to Vault"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
