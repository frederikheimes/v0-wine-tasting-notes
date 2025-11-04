-- Create regions table
CREATE TABLE IF NOT EXISTS regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  country TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(name, country)
);

-- Update wineries table to add country_id reference
ALTER TABLE wineries 
ADD COLUMN IF NOT EXISTS country_id UUID REFERENCES countries(id);

-- Insert all regions from the list

-- Italian regions
INSERT INTO regions (name, country) VALUES
  ('Piemont', 'Italien'),
  ('Toskana', 'Italien'),
  ('Venetien', 'Italien'),
  ('Sizilien', 'Italien'),
  ('Apulien', 'Italien'),
  ('Friaul-Julisch Venetien', 'Italien'),
  ('Lazio', 'Italien'),
  ('Sardinien', 'Italien'),
  ('Prosecco & Frizzante', 'Italien'),
  ('Schaumweine', 'Italien'),
  ('Ligurien', 'Italien'),
  ('Kalabrien', 'Italien'),
  ('Kampanien', 'Italien')
ON CONFLICT (name, country) DO NOTHING;

-- Spanish regions
INSERT INTO regions (name, country) VALUES
  ('Rioja', 'Spanien'),
  ('Ribera del Duero', 'Spanien'),
  ('Priorat', 'Spanien'),
  ('Rías Baixas', 'Spanien'),
  ('Jerez', 'Spanien'),
  ('Penedès', 'Spanien'),
  ('La Mancha', 'Spanien'),
  ('Toro', 'Spanien'),
  ('Rueda', 'Spanien'),
  ('Castilla y León', 'Spanien'),
  ('Rueda & Rias Baixas', 'Spanien'),
  ('Sherry', 'Spanien'),
  ('Bierzo/León & Llebre', 'Spanien'),
  ('Chinchilla de Montearagon', 'Spanien'),
  ('Carthena', 'Spanien')
ON CONFLICT (name, country) DO NOTHING;

-- Portuguese regions
INSERT INTO regions (name, country) VALUES
  ('Douro', 'Portugal'),
  ('Vinho Verde', 'Portugal'),
  ('Alentejo', 'Portugal'),
  ('Bairrada', 'Portugal'),
  ('Setúbal', 'Portugal'),
  ('Dão', 'Portugal'),
  ('Madeira', 'Portugal'),
  ('Trás-os-Montes', 'Portugal'),
  ('Südportugal', 'Portugal')
ON CONFLICT (name, country) DO NOTHING;

-- Bulgarian regions
INSERT INTO regions (name, country) VALUES
  ('Donauebene', 'Bulgarien'),
  ('Schwarzes Meer', 'Bulgarien'),
  ('Rosental', 'Bulgarien'),
  ('Thrakisches Tiefland', 'Bulgarien'),
  ('Struma-Tal', 'Bulgarien'),
  ('Nova Zagora/Thrakisches Tal', 'Bulgarien')
ON CONFLICT (name, country) DO NOTHING;

-- French regions
INSERT INTO regions (name, country) VALUES
  ('Bordeaux', 'Frankreich'),
  ('Burgund', 'Frankreich'),
  ('Champagne', 'Frankreich'),
  ('Loire-Tal', 'Frankreich'),
  ('Rhône-Tal', 'Frankreich'),
  ('Provence', 'Frankreich'),
  ('Languedoc', 'Frankreich'),
  ('Elsass', 'Frankreich'),
  ('Beaujolais', 'Frankreich'),
  ('Jura', 'Frankreich'),
  ('Korsika', 'Frankreich'),
  ('Loire', 'Frankreich'),
  ('Rhône & Provence', 'Frankreich'),
  ('Südfrankreich', 'Frankreich'),
  ('Roussillon', 'Frankreich'),
  ('Normandie', 'Frankreich'),
  ('Cognac', 'Frankreich')
ON CONFLICT (name, country) DO NOTHING;

-- Australian regions
INSERT INTO regions (name, country) VALUES
  ('Barossa Valley', 'Übersee - Australien'),
  ('McLaren Vale', 'Übersee - Australien'),
  ('Hunter Valley', 'Übersee - Australien'),
  ('Yarra Valley', 'Übersee - Australien'),
  ('Margaret River', 'Übersee - Australien'),
  ('Tasmanien', 'Übersee - Australien')
ON CONFLICT (name, country) DO NOTHING;

-- Argentinian regions
INSERT INTO regions (name, country) VALUES
  ('Mendoza', 'Übersee - Argentinien'),
  ('San Juan', 'Übersee - Argentinien'),
  ('La Rioja', 'Übersee - Argentinien'),
  ('Salta', 'Übersee - Argentinien'),
  ('Patagonien', 'Übersee - Argentinien')
ON CONFLICT (name, country) DO NOTHING;

-- UK regions
INSERT INTO regions (name, country) VALUES
  ('UK', 'Übersee - UK')
ON CONFLICT (name, country) DO NOTHING;
