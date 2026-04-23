-- Fix RLS policy to allow developers to claim unassigned tasks
DROP POLICY IF EXISTS "Coordinators and assignees can update tasks" ON public.tasks;

CREATE POLICY "Task update permissions" 
ON public.tasks 
FOR UPDATE 
USING (
  -- Coordinators can update any task
  (EXISTS (SELECT 1 FROM profiles WHERE profiles.user_id = auth.uid() AND profiles.role = 'coordinator')) 
  OR 
  -- Assignees can update their assigned tasks
  (assignee_id = auth.uid()) 
  OR 
  -- Developers can claim unassigned tasks (for task claiming)
  (assignee_id IS NULL AND EXISTS (SELECT 1 FROM profiles WHERE profiles.user_id = auth.uid() AND profiles.role = 'developer'))
);