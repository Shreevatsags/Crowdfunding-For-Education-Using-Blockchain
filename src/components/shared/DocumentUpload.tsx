
import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Upload, X, FileText, Trash2 } from 'lucide-react';

export interface DocumentUploadData {
  id: string;
  name: string;
  fileUrl: string;
  type: 'admission_letter' | 'id_proof' | 'fee_structure' | 'other';
}

interface DocumentUploadProps {
  documents: DocumentUploadData[];
  onDocumentsChange: (documents: DocumentUploadData[]) => void;
  className?: string;
}

const DocumentUpload: React.FC<DocumentUploadProps> = ({ 
  documents, 
  onDocumentsChange, 
  className = "" 
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [documentType, setDocumentType] = useState<'admission_letter' | 'id_proof' | 'fee_structure' | 'other'>('admission_letter');
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle file selection
  const handleFileSelect = (file: File) => {
    // Accept more file types including office documents, images, and PDFs
    const allowedTypes = /\.(pdf|jpg|jpeg|png|gif|bmp|webp|doc|docx|xls|xlsx|ppt|pptx|txt|rtf)$/i;
    
    if (!file.type.match(/\.(pdf|image|application|text)/) && !file.name.match(allowedTypes)) {
      toast({
        title: 'Invalid file type',
        description: 'Please select a document, image, or office file',
        variant: 'destructive',
      });
      return;
    }

    // Increased file size limit to 50MB
    if (file.size > 50 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Please select a file smaller than 50MB',
        variant: 'destructive',
      });
      return;
    }

    setUploading(true);

    // Create a local URL for the document (in a real app, you'd upload to a server)
    const reader = new FileReader();
    reader.onload = (e) => {
      const fileUrl = e.target?.result as string;
      
      const newDocument: DocumentUploadData = {
        id: `doc-${Date.now()}`,
        name: file.name,
        fileUrl,
        type: documentType
      };
      
      onDocumentsChange([...documents, newDocument]);
      setUploading(false);
      
      toast({
        title: 'Document uploaded',
        description: `${file.name} has been uploaded successfully`,
      });
    };
    
    reader.onerror = () => {
      setUploading(false);
      toast({
        title: 'Upload failed',
        description: 'There was an error uploading your document',
        variant: 'destructive',
      });
    };
    
    reader.readAsDataURL(file);
  };

  // Handle drag and drop
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  // Handle file input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  // Remove document
  const removeDocument = (documentId: string) => {
    const updatedDocuments = documents.filter(doc => doc.id !== documentId);
    onDocumentsChange(updatedDocuments);
    
    toast({
      title: 'Document removed',
      description: 'Document has been removed from the campaign',
    });
  };

  const getDocumentTypeName = (type: string) => {
    switch (type) {
      case 'admission_letter': return 'Admission Letter';
      case 'id_proof': return 'ID Proof';
      case 'fee_structure': return 'Fee Structure';
      case 'other': return 'Other Document';
      default: return type;
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <Label>Verification Documents</Label>
      <p className="text-sm text-gray-600 dark:text-gray-300">
        Upload documents for admin verification. Your campaign will be reviewed before going live.
      </p>
      
      {/* Document Type Selection */}
      <div className="space-y-2">
        <Label htmlFor="documentType">Document Type</Label>
        <Select value={documentType} onValueChange={(value: any) => setDocumentType(value)}>
          <SelectTrigger>
            <SelectValue placeholder="Select document type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="admission_letter">Admission Letter</SelectItem>
            <SelectItem value="id_proof">ID Proof</SelectItem>
            <SelectItem value="fee_structure">Fee Structure</SelectItem>
            <SelectItem value="other">Other Document</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          dragActive 
            ? 'border-primary bg-primary/5' 
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <Input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.gif,.bmp,.webp,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.rtf"
          onChange={handleInputChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={uploading}
        />
        
        <div className="space-y-2">
          <FileText className="w-12 h-12 mx-auto text-gray-400" />
          <div>
            <p className="text-sm font-medium">
              {uploading ? 'Uploading...' : 'Upload verification document'}
            </p>
            <p className="text-xs text-gray-500">
              Drag and drop or click to select
            </p>
            <p className="text-xs text-gray-400">
              PDF, Images, Office docs up to 50MB
            </p>
          </div>
        </div>
      </div>
      
      <Button
        type="button"
        variant="outline"
        onClick={() => fileInputRef.current?.click()}
        disabled={uploading}
        className="w-full"
      >
        <Upload className="w-4 h-4 mr-2" />
        {uploading ? 'Uploading...' : 'Choose Document'}
      </Button>

      {/* Uploaded Documents List */}
      {documents.length > 0 && (
        <div className="space-y-2">
          <Label>Uploaded Documents</Label>
          <div className="space-y-2">
            {documents.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center space-x-3">
                  <FileText className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-sm font-medium">{doc.name}</p>
                    <p className="text-xs text-gray-500">{getDocumentTypeName(doc.type)}</p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeDocument(doc.id)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentUpload;
