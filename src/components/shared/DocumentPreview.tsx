import React from "react";
import { cn } from "@/lib/utils";
import { Download, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface DocumentPreviewProps {
  url?: string;
  name?: string;
  className?: string;
  showControls?: boolean;
}

function inferFileKind(url?: string): 'image' | 'pdf' | 'other' {
  if (!url) return 'other';
  const lower = url.split('?')[0].toLowerCase();
  if (/(\.png|\.jpg|\.jpeg|\.gif|\.webp|\.bmp|\.svg)$/.test(lower)) return 'image';
  if (lower.endsWith('.pdf')) return 'pdf';
  // Heuristic: data URLs
  if (lower.startsWith('data:')) {
    if (lower.includes('application/pdf')) return 'pdf';
    if (lower.includes('image/')) return 'image';
  }
  return 'other';
}

const DocumentPreview: React.FC<DocumentPreviewProps> = ({ url, name, className, showControls = false }) => {
  const kind = inferFileKind(url);

  const handleDownload = async () => {
    if (!url) return;
    
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = name || `document.${kind === 'pdf' ? 'pdf' : 'jpg'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error('Download failed:', error);
      // Fallback to opening in new tab
      window.open(url, '_blank');
    }
  };

  const handleOpenNewTab = () => {
    if (url) {
      window.open(url, '_blank');
    }
  };

  if (!url) {
    return (
      <div className={cn("w-full h-full flex items-center justify-center rounded-md border", className)}>
        <span className="text-sm opacity-70">No preview available</span>
      </div>
    );
  }

  return (
    <div className={cn("relative w-full h-full", className)}>
      {/* Control buttons overlay */}
      {showControls && (
        <div className="absolute top-2 right-2 z-10 flex gap-1">
          <Button
            size="sm"
            variant="secondary"
            onClick={handleOpenNewTab}
            title="Open in New Tab"
            className="h-7 w-7 p-0"
          >
            <ExternalLink className="w-3 h-3" />
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={handleDownload}
            title="Download Document"
            className="h-7 w-7 p-0"
          >
            <Download className="w-3 h-3" />
          </Button>
        </div>
      )}

      {/* Preview content */}
      {kind === 'image' ? (
        <img
          src={url}
          alt={name || 'Document image'}
          className={cn("w-full h-full object-contain bg-muted rounded-md cursor-pointer", className)}
          onClick={handleOpenNewTab}
        />
      ) : kind === 'pdf' ? (
        <div className="w-full h-full relative">
          <iframe
            src={url}
            title={name || 'Document PDF'}
            className={cn("w-full h-full bg-muted rounded-md", className)}
          />
          {/* Clickable overlay for PDFs since iframe blocks clicks */}
          <div 
            className="absolute inset-0 cursor-pointer bg-transparent"
            onClick={handleOpenNewTab}
            title="Click to open in new tab"
          />
        </div>
      ) : (
        <div 
          className={cn("w-full h-full flex items-center justify-center rounded-md border cursor-pointer hover:bg-muted/50", className)}
          onClick={handleOpenNewTab}
        >
          <div className="text-center">
            <span className="text-sm opacity-70 block">Unsupported preview</span>
            <span className="text-xs opacity-50">Click to open</span>
          </div>
        </div>
      )}

      {/* File type indicator */}
      <div className="absolute bottom-2 left-2">
        <span className="bg-background/90 text-foreground text-xs px-2 py-1 rounded border">
          {kind.toUpperCase()}
        </span>
      </div>
    </div>
  );
};

export default DocumentPreview;
