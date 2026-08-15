-- Migration: Add Subscription and Free Trial tracking
-- Please run this SQL in your Supabase SQL Editor

ALTER TABLE public.clients_data ADD COLUMN IF NOT EXISTS is_free_trial boolean DEFAULT false;
ALTER TABLE public.clients_data ADD COLUMN IF NOT EXISTS trial_end_date timestamp with time zone;
ALTER TABLE public.clients_data ADD COLUMN IF NOT EXISTS subscription_end_date timestamp with time zone;
