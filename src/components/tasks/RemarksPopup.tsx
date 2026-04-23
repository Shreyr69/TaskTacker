import React, { useState } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FileUpload } from '@/components/ui/file-upload';

interface RemarksPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (remarks: string, attachment: File | null) => void;
  title: string;
  description: string;
  submitButtonText: string;
  isLoading?: boolean;
  newStatus?: string; // New prop to determine status change prefix
}

export const RemarksPopup: React.FC<RemarksPopupProps> = ({
  open,
  onOpenChange,
  onSubmit,
  title,
  description,
  submitButtonText,
  isLoading = false,
  newStatus
}) => {
  const [remarks, setRemarks] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);

  // Function to create status change prefix
  const getStatusChangePrefix = (status: string | undefined): string => {
    if (!status) return '';
    
    switch (status) {
      case 'in-progress':
        return 'Task in progress: ';
      case 'on-hold':
        return 'Task on hold: ';
      case 'testing':
        return 'Task in review: ';
      case 'completed':
        return 'Task completed: ';
      case 'new':
        return 'Task created: ';
      default:
        return `Task ${status}: `;
    }
  };

  const handleSubmit = () => {
    // If user entered custom remarks, prepend status change prefix
    const finalRemarks = remarks.trim() 
      ? `${getStatusChangePrefix(newStatus)}${remarks.trim()}`
      : remarks; // Keep empty if no custom remarks (default message will be used)
    
    onSubmit(finalRemarks, attachment);
    setRemarks('');
    setAttachment(null);
  };

  const handleCancel = () => {
    setRemarks('');
    setAttachment(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="remarks" className="text-sm font-medium">
              Remarks (Optional)
            </Label>
            <Textarea
              id="remarks"
              placeholder="Enter any additional remarks about this status change..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="min-h-[100px] resize-none"
              disabled={isLoading}
            />
            <p className="text-xs text-muted-foreground">
              If left blank, a default message will be used.
            </p>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">
              Attachment (Optional)
            </Label>
            <FileUpload
              onFileSelect={setAttachment}
              selectedFile={attachment}
              disabled={isLoading}
            />
          </div>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              {description}
            </AlertDescription>
          </Alert>

          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isLoading}
              className="min-w-[100px]"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {submitButtonText}
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

