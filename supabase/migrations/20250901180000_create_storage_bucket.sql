-- Create storage bucket for task attachments
-- This bucket will store files uploaded with remarks and daily logs

-- Create the storage bucket only if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'task-attachments') THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES (
      'task-attachments',
      'task-attachments',
      true,
      10485760, -- 10MB limit
      ARRAY[
        'image/jpeg',
        'image/png', 
        'image/gif',
        'image/webp',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
        'application/rtf'
      ]
    );
  END IF;
END $$;

-- Create storage policies for the bucket (only if they don't exist)
DO $$
BEGIN
  -- Policy for viewing all task attachments
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can view all task attachments') THEN
    CREATE POLICY "Users can view all task attachments" ON storage.objects
    FOR SELECT USING (bucket_id = 'task-attachments');
  END IF;

  -- Policy for authenticated users to upload task attachments
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Authenticated users can upload task attachments') THEN
    CREATE POLICY "Authenticated users can upload task attachments" ON storage.objects
    FOR INSERT WITH CHECK (
      bucket_id = 'task-attachments' 
      AND auth.role() = 'authenticated'
    );
  END IF;

  -- Policy for users to update their own task attachments
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can update their own task attachments') THEN
    CREATE POLICY "Users can update their own task attachments" ON storage.objects
    FOR UPDATE USING (
      bucket_id = 'task-attachments' 
      AND auth.uid()::text = (storage.foldername(name))[1]
    );
  END IF;

  -- Policy for users to delete their own task attachments
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can delete their own task attachments') THEN
    CREATE POLICY "Users can delete their own task attachments" ON storage.objects
    FOR DELETE USING (
      bucket_id = 'task-attachments' 
      AND auth.uid()::text = (storage.foldername(name))[1]
    );
  END IF;
END $$;
