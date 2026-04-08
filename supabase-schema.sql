-- Procedure API Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  color TEXT,
  icon TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create procedures table
CREATE TABLE IF NOT EXISTS procedures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'archived')),
  steps JSONB DEFAULT '[]',
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by TEXT
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_procedures_status ON procedures(status);
CREATE INDEX IF NOT EXISTS idx_procedures_category ON procedures(category);
CREATE INDEX IF NOT EXISTS idx_procedures_created_at ON procedures(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_procedures_tags ON procedures USING GIN(tags);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_procedures_updated_at
  BEFORE UPDATE ON procedures
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at
  BEFORE UPDATE ON categories
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert sample categories
INSERT INTO categories (name, description, color, icon) VALUES
  ('HR', 'Human Resources procedures', '#FF5733', 'users'),
  ('IT', 'Information Technology procedures', '#3366FF', 'server'),
  ('Finance', 'Finance and Accounting procedures', '#00AA00', 'dollar-sign'),
  ('Operations', 'Operations and Logistics procedures', '#FF9900', 'cog'),
  ('Legal', 'Legal and Compliance procedures', '#9900FF', 'gavel')
ON CONFLICT (name) DO NOTHING;

-- Insert sample procedures
INSERT INTO procedures (title, description, category, status, steps, tags) VALUES
  (
    'Onboarding New Employee',
    'Standard procedure for onboarding new employees',
    'HR',
    'active',
    '[
      {"order": 1, "action": "Create email account", "result": "Email account created"},
      {"order": 2, "action": "Assign laptop", "result": "Laptop assigned"},
      {"order": 3, "action": "Setup access cards", "result": "Access cards issued"}
    ]',
    ARRAY['onboarding', 'hr']
  ),
  (
    'Server Incident Response',
    'Procedure for handling server incidents',
    'IT',
    'active',
    '[
      {"order": 1, "action": "Identify the issue", "condition": "context.severity === \"high\"", "result": "High severity issue identified"},
      {"order": 2, "action": "Notify stakeholders", "result": "Stakeholders notified"},
      {"order": 3, "action": "Implement fix", "result": "Fix implemented"}
    ]',
    ARRAY['incident', 'it', 'server']
  )
ON CONFLICT DO NOTHING;

-- Enable Row Level Security (optional - uncomment if needed)
-- ALTER TABLE procedures ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access (uncomment if RLS is enabled)
-- CREATE POLICY "Procedures are viewable by everyone"
--   ON procedures FOR SELECT
--   USING (true);

-- CREATE POLICY "Categories are viewable by everyone"
--   ON categories FOR SELECT
--   USING (true);
