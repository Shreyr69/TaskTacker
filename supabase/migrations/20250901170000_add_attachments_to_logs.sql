-- Add attachment columns to activity_logs and daily_logs tables
-- This allows users to attach files when adding remarks or daily logs

-- Add attachment column to activity_logs table
ALTER TABLE public.activity_logs 
ADD COLUMN attachment_url TEXT,
ADD COLUMN attachment_name TEXT,
ADD COLUMN attachment_type TEXT,
ADD COLUMN attachment_size BIGINT;

-- Add attachment column to daily_logs table  
ALTER TABLE public.daily_logs
ADD COLUMN attachment_url TEXT,
ADD COLUMN attachment_name TEXT,
ADD COLUMN attachment_type TEXT,
ADD COLUMN attachment_size BIGINT;

-- Create indexes for better performance when querying attachments
CREATE INDEX idx_activity_logs_attachment ON public.activity_logs(attachment_url) WHERE attachment_url IS NOT NULL;
CREATE INDEX idx_daily_logs_attachment ON public.daily_logs(attachment_url) WHERE attachment_url IS NOT NULL;
