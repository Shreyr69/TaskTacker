-- Drop existing admin policy and recreate properly
DROP POLICY IF EXISTS "Admins can update tasks" ON public.tasks;

-- Create admin update policy 
CREATE POLICY "Admins can update tasks"
ON public.tasks
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.user_id = auth.uid() AND profiles.role = 'admin'
  )
);