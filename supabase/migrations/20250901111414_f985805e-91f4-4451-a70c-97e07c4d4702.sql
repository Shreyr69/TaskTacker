-- Create task-attachments storage bucket
INSERT INTO storage.buckets (id, name, public) 
VALUES ('task-attachments', 'task-attachments', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies for task attachments
CREATE POLICY "Public Access for task attachments" ON storage.objects
FOR SELECT USING (bucket_id = 'task-attachments');

CREATE POLICY "Users can upload task attachments" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'task-attachments' 
  AND auth.uid() IS NOT NULL
);

CREATE POLICY "Users can update their task attachments" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'task-attachments' 
  AND auth.uid() IS NOT NULL
);

CREATE POLICY "Users can delete their task attachments" ON storage.objects
FOR DELETE USING (
  bucket_id = 'task-attachments' 
  AND auth.uid() IS NOT NULL
);