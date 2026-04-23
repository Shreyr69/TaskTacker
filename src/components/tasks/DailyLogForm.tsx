import React, { useState } from 'react';
import { Plus, X, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Label } from '@/components/ui/label';
import { FileUpload } from '@/components/ui/file-upload';
import { useAuth } from '@/hooks/useAuth';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/components/ui/use-toast';

interface DailyLogFormProps {
  taskId: string;
  taskStatus: string;
  onLogAdded: () => void;
}

export const DailyLogForm: React.FC<DailyLogFormProps> = ({ taskId, taskStatus, onLogAdded }) => {
  const { profile } = useAuth();
  const { addDailyLog } = useApp();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [updateText, setUpdateText] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateText.trim()) return;

    setIsSubmitting(true);
    try {
      await addDailyLog(taskId, updateText.trim(), attachment);

      toast({
        title: 'Daily log added',
        description: 'Your work update has been recorded successfully.',
      });

      setUpdateText('');
      setAttachment(null);
      setIsOpen(false);
      onLogAdded();
    } catch (error) {
      console.error('Error adding daily log:', error);
      toast({
        title: 'Failed to add daily log',
        description: 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setUpdateText('');
    setAttachment(null);
    setIsOpen(false);
  };

  // Only show for users when task is actively being worked on
  if (profile?.role !== 'developer') {
    return null;
  }

  // Only allow daily logs when task is in progress or on hold
  // Disable when task is in testing, completed, or new status
  const canAddDailyLog = taskStatus === 'in-progress' || taskStatus === 'on-hold';
  
  if (!canAddDailyLog) {
    return null;
  }

  return (
    <div className="w-full">
      <Collapsible open={isOpen} onOpenChange={setIsOpen} className="w-full">
        <CollapsibleTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2 text-xs"
          >
            <Plus className="w-3 h-3" />
            Add Daily Log
          </Button>
        </CollapsibleTrigger>
        
        <CollapsibleContent className="mt-3 w-full">
          <div className="p-4 border rounded-lg bg-muted/30 w-full">
            <form onSubmit={handleSubmit} className="space-y-3 w-full">
              <div className="space-y-2 w-full">
                <Label className="text-sm font-medium text-foreground">
                  What did you work on today?
                </Label>
                <Textarea
                  placeholder="Describe your progress, challenges, or any updates on this task..."
                  value={updateText}
                  onChange={(e) => setUpdateText(e.target.value)}
                  className="min-h-[80px] resize-none text-sm w-full"
                  disabled={isSubmitting}
                  required
                />
              </div>

              <div className="space-y-2 w-full">
                <Label className="text-sm font-medium text-foreground">
                  Attachment (Optional)
                </Label>
                <FileUpload
                  onFileSelect={setAttachment}
                  selectedFile={attachment}
                  disabled={isSubmitting}
                />
              </div>
              
              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCancel}
                  disabled={isSubmitting}
                >
                  <X className="w-3 h-3 mr-1" />
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={!updateText.trim() || isSubmitting}
                  className="min-w-[100px]"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <Send className="w-3 h-3 mr-1" />
                      Add Log
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};
