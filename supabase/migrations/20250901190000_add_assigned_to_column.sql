-- Add assigned_to column to tasks table
ALTER TABLE public.tasks 
ADD COLUMN assigned_to UUID REFERENCES public.profiles(user_id) ON DELETE SET NULL;

-- Update RLS policies to handle assigned_to visibility
-- Drop existing task select policy
DROP POLICY IF EXISTS "Users can view all tasks" ON public.tasks;

-- Create new task select policy with visibility rules:
-- 1. Admins can see all tasks
-- 2. Coordinators can see tasks they created
-- 3. Developers can see tasks assigned to them or unassigned tasks (for claiming)
CREATE POLICY "Users can view tasks based on role and assignment" ON public.tasks FOR SELECT USING (
  -- Admins can see all tasks
  EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin') OR
  -- Coordinators can see tasks they created
  (EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'coordinator') AND requester_id = auth.uid()) OR
  -- Developers can see tasks assigned to them or unassigned tasks (for claiming)
  (EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'developer') AND 
   (assigned_to = auth.uid() OR assigned_to IS NULL))
);

-- Update task insert policy to allow setting assigned_to
DROP POLICY IF EXISTS "Coordinators can create tasks" ON public.tasks;
CREATE POLICY "Coordinators can create tasks" ON public.tasks FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'coordinator')
);

-- Update task update policy to allow coordinators to update assigned tasks
DROP POLICY IF EXISTS "Coordinators and assignees can update tasks" ON public.tasks;
CREATE POLICY "Coordinators and assignees can update tasks" ON public.tasks FOR UPDATE USING (
  -- Admins can update all tasks
  EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin') OR
  -- Coordinators can update tasks they created
  (EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'coordinator') AND requester_id = auth.uid()) OR
  -- Developers can update tasks assigned to them
  (assigned_to = auth.uid() AND EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'developer'))
);

-- Update task delete policy
DROP POLICY IF EXISTS "Coordinators can delete tasks" ON public.tasks;
CREATE POLICY "Coordinators can delete tasks" ON public.tasks FOR DELETE USING (
  -- Admins can delete all tasks
  EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin') OR
  -- Coordinators can delete tasks they created
  (EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'coordinator') AND requester_id = auth.uid())
);
