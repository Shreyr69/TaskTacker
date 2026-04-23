-- Update task-attachments bucket to be public
UPDATE storage.buckets 
SET public = true 
WHERE id = 'task-attachments';