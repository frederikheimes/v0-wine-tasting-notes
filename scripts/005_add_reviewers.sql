-- Create reviewers table
CREATE TABLE IF NOT EXISTS reviewers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add reviewer_id to wine_tastings table
ALTER TABLE wine_tastings 
ADD COLUMN IF NOT EXISTS reviewer_id UUID REFERENCES reviewers(id);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_wine_tastings_reviewer ON wine_tastings(reviewer_id);

-- Enable Row Level Security
ALTER TABLE reviewers ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations
CREATE POLICY "Allow all operations" ON reviewers
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Insert predefined reviewers
INSERT INTO reviewers (name) VALUES
  ('Frederik Heimes'),
  ('Andreas Dünschede'),
  ('Bianca Mietzen'),
  ('Lydia Kämpf'),
  ('Josefa Dünschede'),
  ('José Kron'),
  ('Luisa Jaramillo'),
  ('Can von Tiedemann'),
  ('Kristin Erhard'),
  ('Caroline Luja')
ON CONFLICT (name) DO NOTHING;
