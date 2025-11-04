-- Add new fields for wine type, quality level, and condition
ALTER TABLE wine_tastings
ADD COLUMN IF NOT EXISTS weintyp TEXT,
ADD COLUMN IF NOT EXISTS qualitaetsstufe TEXT,
ADD COLUMN IF NOT EXISTS fuellmenge INTEGER,
ADD COLUMN IF NOT EXISTS versiegelung TEXT,
ADD COLUMN IF NOT EXISTS korken TEXT;

-- Create wine_types table for predefined wine types
CREATE TABLE IF NOT EXISTS wine_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create quality_levels table for predefined quality levels
CREATE TABLE IF NOT EXISTS quality_levels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  country TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE wine_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE quality_levels ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Allow all operations on wine_types" ON wine_types
  FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on quality_levels" ON quality_levels
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Insert predefined wine types
INSERT INTO wine_types (name) VALUES
  ('Schaumwein'),
  ('Stillwein'),
  ('Likörwein'),
  ('Perlwein'),
  ('Roséwein'),
  ('Rotwein'),
  ('Weißwein')
ON CONFLICT (name) DO NOTHING;

-- Insert predefined quality levels
-- Italien
INSERT INTO quality_levels (name, country) VALUES
  ('Vino da Tavola', 'Italien'),
  ('IGT (Indicazione Geografica Tipica)', 'Italien'),
  ('DOC (Denominazione di Origine Controllata)', 'Italien'),
  ('DOCG (Denominazione di Origine Controllata e Garantita)', 'Italien'),
-- Frankreich
  ('Vin de Table / Vin de France', 'Frankreich'),
  ('Vin de Pays / IGP', 'Frankreich'),
  ('AOC / AOP', 'Frankreich'),
  ('Grand Cru / Premier Cru', 'Frankreich'),
-- Spanien
  ('Vino de Mesa', 'Spanien'),
  ('Vino de la Tierra', 'Spanien'),
  ('Denominación de Origen (DO)', 'Spanien'),
  ('Denominación de Origen Calificada (DOCa / DOCa)', 'Spanien'),
  ('Vinos de Pago', 'Spanien'),
-- Portugal
  ('Vinho de Mesa', 'Portugal'),
  ('Vinho Regional', 'Portugal'),
  ('Denominação de Origem Controlada (DOC)', 'Portugal')
ON CONFLICT (name) DO NOTHING;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_wine_tastings_weintyp ON wine_tastings(weintyp);
CREATE INDEX IF NOT EXISTS idx_wine_tastings_qualitaetsstufe ON wine_tastings(qualitaetsstufe);
CREATE INDEX IF NOT EXISTS idx_quality_levels_country ON quality_levels(country);
