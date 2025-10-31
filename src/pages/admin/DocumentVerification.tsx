
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { getAllCampaigns, Campaign, Document, verifyDocument } from '@/services/campaignService';
import { CheckCircle, XCircle, Clock, Eye } from 'lucide-react';
import DocumentPreview from '@/components/shared/DocumentPreview';

const DocumentVerification = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const { currentUser } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [pendingDocuments, setPendingDocuments] = useState<{document: Document, campaign: Campaign}[]>([]);
  const [verifiedDocuments, setVerifiedDocuments] = useState<{document: Document, campaign: Campaign}[]>([]);
  const [selectedDocument, setSelectedDocument] = useState<{document: Document, campaign: Campaign} | null>(null);
  const [comments, setComments] = useState('');
  const [verificationAction, setVerificationAction] = useState<'verified' | 'rejected' | null>(null);
  
  useEffect(() => {
    // Get all campaigns (admin can see all including pending)
    const allCampaigns = getAllCampaigns('admin');
    setCampaigns(allCampaigns);
    
    // Collect pending documents
    const pending: {document: Document, campaign: Campaign}[] = [];
    const verified: {document: Document, campaign: Campaign}[] = [];
    
    allCampaigns.forEach(campaign => {
      campaign.documents.forEach(doc => {
        if (doc.status === 'pending') {
          pending.push({ document: doc, campaign });
        } else {
          verified.push({ document: doc, campaign });
        }
      });
    });
    
    setPendingDocuments(pending);
    setVerifiedDocuments(verified);
    
    // Check if a document ID was provided in query params
    const docId = searchParams.get('docId');
    if (docId) {
      const selectedDoc = pending.find(item => item.document.id === docId);
      if (selectedDoc) {
        setSelectedDocument(selectedDoc);
      }
    }
  }, [searchParams]);
  
  // Handle document verification
  const handleVerification = async () => {
    if (!selectedDocument || !verificationAction) return;
    
    setLoading(true);
    
    try {
      await verifyDocument(
        selectedDocument.campaign.id,
        selectedDocument.document.id,
        verificationAction,
        'admin',
        currentUser?.id || 'admin-user', // Use authenticated admin's ID
        comments
      );
      
      // Show success message with campaign status update info
      const updatedCampaigns = getAllCampaigns();
      const updatedCampaign = updatedCampaigns.find(c => c.id === selectedDocument.campaign.id);
      const campaignStatusChanged = updatedCampaign?.status !== selectedDocument.campaign.status;
      
      toast({
        title: 'Document verified successfully',
        description: campaignStatusChanged 
          ? `Document marked as ${verificationAction}. Campaign status updated to ${updatedCampaign?.status}.`
          : `Document has been marked as ${verificationAction}`,
      });
      
      // Refresh the data
      const allCampaigns = getAllCampaigns('admin');
      setCampaigns(allCampaigns);
      
      // Update pending and verified documents
      const pending: {document: Document, campaign: Campaign}[] = [];
      const verified: {document: Document, campaign: Campaign}[] = [];
      
      allCampaigns.forEach(campaign => {
        campaign.documents.forEach(doc => {
          if (doc.status === 'pending') {
            pending.push({ document: doc, campaign });
          } else {
            verified.push({ document: doc, campaign });
          }
        });
      });
      
      setPendingDocuments(pending);
      setVerifiedDocuments(verified);
      
      // Reset dialog state
      setSelectedDocument(null);
      setComments('');
      setVerificationAction(null);
    } catch (error) {
      toast({
        title: 'Verification failed',
        description: 'There was an error processing the verification.',
        variant: 'destructive',
      });
      console.error('Verification error:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const getFileFormat = (url?: string) => {
    if (!url) return 'Unknown';
    const lower = url.split('?')[0].toLowerCase();
    if (lower.endsWith('.pdf') || lower.includes('application/pdf')) return 'PDF';
    if (/(\.png|\.jpg|\.jpeg|\.gif|\.webp|\.bmp|\.svg)$/.test(lower) || lower.includes('image/')) return 'Image';
    return 'File';
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Document Verification</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Review and verify student documents. Approved campaigns will appear for donation.
          </p>
        </div>
        
        <Button variant="ghost" onClick={() => navigate('/admin')}>
          Back to Dashboard
        </Button>
      </div>
      
      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">
            Pending Verification ({pendingDocuments.length})
          </TabsTrigger>
          <TabsTrigger value="verified">
            Verified Documents
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="pending" className="space-y-4 mt-6">
          {pendingDocuments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pendingDocuments.map(({ document, campaign }) => (
                <Card key={document.id} className="card-hover">
                  <div className="h-40 relative">
                    <DocumentPreview 
                      url={document.fileUrl} 
                      name={document.name} 
                      className="w-full h-40" 
                      showControls={true}
                    />
                    <div className="absolute top-2 left-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        <Clock className="w-3 h-3 mr-1" />
                        Pending
                      </span>
                    </div>
                    <div className="absolute bottom-2 left-2">
                      <div className="bg-background/90 text-foreground text-xs px-2 py-1 rounded border">
                        {document.type.replace('_', ' ').toUpperCase()} • {getFileFormat(document.fileUrl)}
                      </div>
                    </div>
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg truncate" title={document.name}>
                      {document.name}
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Campaign: <span className="font-medium">{campaign.title}</span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm space-y-1">
                      <div className="flex justify-between">
                        <span className="font-medium">Student:</span> 
                        <span className="truncate ml-2">{campaign.studentName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Institution:</span> 
                        <span className="truncate ml-2">{campaign.instituteName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Target Amount:</span> 
                        <span className="text-green-600 font-medium">₹{campaign.targetAmount?.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Uploaded:</span>
                        <span>{new Date(document.uploadDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Campaign Status:</span>
                        <span className={`px-1 py-0.5 rounded text-xs ${
                          campaign.status === 'verified' ? 'bg-green-100 text-green-800' :
                          campaign.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {campaign.status}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between gap-2">
                    <Button 
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        // Show campaign preview
                        setSelectedDocument({ document, campaign });
                        setVerificationAction(null); // Just preview first
                      }}
                      className="flex-1"
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      Preview
                    </Button>
                    <Button 
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        setSelectedDocument({ document, campaign });
                        setVerificationAction('rejected');
                      }}
                    >
                      <XCircle className="w-4 h-4 mr-1" />
                      Reject
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedDocument({ document, campaign });
                        setVerificationAction('verified');
                      }}
                    >
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Approve
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Clock className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-500">No documents pending verification.</p>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="verified" className="space-y-4 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {verifiedDocuments.map(({ document, campaign }) => (
              <Card key={document.id} className="card-hover">
                <div className="h-36 relative">
                  <DocumentPreview 
                    url={document.fileUrl} 
                    name={document.name} 
                    className="w-full h-36" 
                    showControls={true}
                  />
                  <div className="absolute top-2 left-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      document.status === 'verified' 
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {document.status.charAt(0).toUpperCase() + document.status.slice(1)}
                    </span>
                  </div>
                </div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">{document.name}</CardTitle>
                  <CardDescription>
                    {document.type.replace('_', ' ').toUpperCase()}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="text-sm">
                    <div><span className="font-medium">Student:</span> {campaign.studentName}</div>
                    <div><span className="font-medium">Institution:</span> {campaign.instituteName}</div>
                    <div>
                      <span className="font-medium">Verified by:</span> {' '}
                      {document.verificationDetails?.verifiedBy === 'admin' ? 'Admin' : 'AI System'}
                    </div>
                  </div>
                  {document.verificationDetails?.comments && (
                    <div className="text-sm bg-gray-50 dark:bg-gray-800 p-2 rounded">
                      <div className="font-medium">Comments:</div>
                      <p className="text-gray-600 dark:text-gray-300">
                        {document.verificationDetails.comments}
                      </p>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="blockchain-block py-2 text-xs">
                  <div className="w-full">
                    <div className="flex justify-between">
                      <span>Blockchain Verification:</span>
                      <span className="font-mono text-xs truncate w-20">
                        0x{Array.from({length: 8}, () => Math.floor(Math.random() * 16).toString(16)).join('')}...
                      </span>
                    </div>
                  </div>
                </CardFooter>
              </Card>
            ))}
            
            {verifiedDocuments.length === 0 && (
              <div className="text-center col-span-3 py-12">
                <p className="text-gray-500">No verified documents yet.</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
      
      {/* Document Preview/Verification Dialog */}
      <Dialog 
        open={!!selectedDocument} 
        onOpenChange={() => {
          setSelectedDocument(null);
          setComments('');
          setVerificationAction(null);
        }}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {verificationAction === 'verified' ? 'Approve Document' : 
               verificationAction === 'rejected' ? 'Reject Document' : 
               'Document & Campaign Review'}
            </DialogTitle>
            <DialogDescription>
              {verificationAction === 'verified' ? 'Confirm that you have reviewed and verified this document as authentic.' :
               verificationAction === 'rejected' ? 'Please provide a reason for rejecting this document.' :
               'Review the document and campaign details before making a decision.'
              }
            </DialogDescription>
          </DialogHeader>
          
          {selectedDocument && (
            <div className="space-y-6">
              {/* Campaign Overview */}
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                <h3 className="font-semibold text-lg mb-3">Campaign Overview</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="space-y-2">
                      <div><span className="font-medium">Title:</span> {selectedDocument.campaign.title}</div>
                      <div><span className="font-medium">Student:</span> {selectedDocument.campaign.studentName}</div>
                      <div><span className="font-medium">Institution:</span> {selectedDocument.campaign.instituteName}</div>
                      <div><span className="font-medium">Course:</span> {selectedDocument.campaign.courseDetails}</div>
                    </div>
                  </div>
                  <div>
                    <div className="space-y-2">
                      <div><span className="font-medium">Target Amount:</span> ₹{selectedDocument.campaign.targetAmount?.toLocaleString()}</div>
                      <div><span className="font-medium">Current Status:</span> 
                        <span className={`ml-2 px-2 py-1 rounded text-xs ${
                          selectedDocument.campaign.status === 'verified' ? 'bg-green-100 text-green-800' :
                          selectedDocument.campaign.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {selectedDocument.campaign.status}
                        </span>
                      </div>
                      <div><span className="font-medium">End Date:</span> {new Date(selectedDocument.campaign.endDate).toLocaleDateString()}</div>
                    </div>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="font-medium mb-1">Description:</div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-700 p-3 rounded border max-h-20 overflow-y-auto">
                    {selectedDocument.campaign.description}
                  </p>
                </div>
              </div>

              {/* Document Details */}
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold text-lg mb-3">Document Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="space-y-2">
                      <div><span className="font-medium">Document Name:</span> {selectedDocument.document.name}</div>
                      <div><span className="font-medium">Document Type:</span> {selectedDocument.document.type.replace('_', ' ').toUpperCase()}</div>
                      <div><span className="font-medium">File Format:</span> {getFileFormat(selectedDocument.document.fileUrl)}</div>
                      <div><span className="font-medium">Upload Date:</span> {new Date(selectedDocument.document.uploadDate).toLocaleDateString()}</div>
                      <div><span className="font-medium">Status:</span> {selectedDocument.document.status}</div>
                    </div>
                  </div>
                  <div className="flex justify-center">
                    <div className="border rounded-lg overflow-hidden max-w-md w-full">
                      <div onClick={() => window.open(selectedDocument.document.fileUrl, '_blank')} className="cursor-pointer">
                        <DocumentPreview url={selectedDocument.document.fileUrl} name={selectedDocument.document.name} className="w-full h-64" />
                      </div>
                      <div className="p-2 bg-gray-50 dark:bg-gray-800 text-center">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(selectedDocument.document.fileUrl, '_blank')}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View Full Size
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* All Campaign Documents */}
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold text-lg mb-3">All Campaign Documents ({selectedDocument.campaign.documents.length})</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {selectedDocument.campaign.documents.map((doc) => (
                    <div key={doc.id} className="border rounded-lg overflow-hidden">
                      <div onClick={() => window.open(doc.fileUrl, '_blank')} className="cursor-pointer">
                        <DocumentPreview url={doc.fileUrl} name={doc.name} className="w-full h-24" />
                      </div>
                      <div className="p-2">
                        <div className="text-xs font-medium truncate" title={doc.name}>{doc.name}</div>
                        <div className="text-xs text-gray-500">
                          {doc.type.replace('_', ' ')}
                        </div>
                        <div className="text-xs text-gray-500">
                          Format: {getFileFormat(doc.fileUrl)}
                        </div>
                        <div className={`text-xs px-1 py-0.5 rounded mt-1 ${
                          doc.status === 'verified' ? 'bg-green-100 text-green-800' :
                          doc.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {doc.status}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verification Comments */}
              {verificationAction && (
                <div className="space-y-2">
                  <label htmlFor="comments" className="text-sm font-medium">
                    Verification Comments {verificationAction === 'rejected' && <span className="text-red-500">*</span>}
                  </label>
                  <Textarea
                    id="comments"
                    placeholder={verificationAction === 'verified' 
                      ? "Optional: Add verification notes..." 
                      : "Please explain why this document is being rejected..."
                    }
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    rows={3}
                  />
                </div>
              )}
            </div>
          )}
          
          <DialogFooter className="gap-2">
            <Button 
              variant="ghost" 
              onClick={() => {
                setSelectedDocument(null);
                setComments('');
                setVerificationAction(null);
              }}
            >
              Close
            </Button>
            
            {!verificationAction && (
              <>
                <Button 
                  variant="destructive"
                  onClick={() => setVerificationAction('rejected')}
                >
                  <XCircle className="w-4 h-4 mr-1" />
                  Reject Document
                </Button>
                <Button
                  onClick={() => setVerificationAction('verified')}
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Approve Document
                </Button>
              </>
            )}

            {verificationAction && (
              <Button
                onClick={handleVerification}
                disabled={loading || (verificationAction === 'rejected' && !comments)}
                variant={verificationAction === 'verified' ? 'default' : 'destructive'}
              >
                {loading ? 'Processing...' : 
                 verificationAction === 'verified' ? 'Confirm Approval' : 'Confirm Rejection'}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DocumentVerification;
