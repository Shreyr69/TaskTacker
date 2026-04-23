-- Create daily logs table for developers to log their daily work
CREATE TABLE public.daily_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  update_text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on daily_logs table
ALTER TABLE public.daily_logs ENABLE ROW LEVEL SECURITY;

-- Create policies for daily logs
CREATE POLICY "Users can view all daily logs" ON public.daily_logs FOR SELECT USING (true);
CREATE POLICY "Users can insert their own daily logs" ON public.daily_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own daily logs" ON public.daily_logs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own daily logs" ON public.daily_logs FOR DELETE USING (auth.uid() = user_id);

-- Create index for better performance when querying by task_id
CREATE INDEX idx_daily_logs_task_id ON public.daily_logs(task_id);
CREATE INDEX idx_daily_logs_user_id ON public.daily_logs(user_id);
CREATE INDEX idx_daily_logs_created_at ON public.daily_logs(created_at DESC);
