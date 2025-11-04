-- Create countries table with predefined countries
CREATE TABLE IF NOT EXISTS countries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create wineries table with predefined wineries
CREATE TABLE IF NOT EXISTS wineries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  country TEXT,
  region TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert countries from the image
INSERT INTO countries (name) VALUES
  ('Italien'),
  ('Spanien'),
  ('Portugal'),
  ('Bulgarien'),
  ('Frankreich'),
  ('Übersee - Australien'),
  ('Übersee - Argentinien'),
  ('Übersee - UK')
ON CONFLICT (name) DO NOTHING;

-- Insert Italian wineries
INSERT INTO wineries (name, country, region) VALUES
  ('Villa Armellina', 'Italien', 'Prosecco & Frizzante'),
  ('Cantine Cobol', 'Italien', 'Schaumweine'),
  ('Cantine San Pancrazio', 'Italien', 'Apulien'),
  ('La Bollina / Scaglione / Corti&Medicos', 'Italien', 'Piemont, Ligurien, Süditalien'),
  ('Marco Lanzeretti / Luciano Arduini', 'Italien', 'Toskana & Venetien'),
  ('La Bollina', 'Italien', 'Venetien & Ligurien'),
  ('Luciano Arduini', 'Italien', 'Venetien'),
  ('ConsiMedicos', 'Italien', 'Toskana'),
  ('Marco Lanzeretti', 'Italien', 'Toskana'),
  ('Süditalien', 'Italien', 'Ligurien, Kalabrien, Apulien'),
  ('Montalbera', 'Italien', 'Piemont'),
  ('Borlatto & Chiarle', 'Italien', 'Piemont'),
  ('Ca de Monte / Tenuta Carretta / Malga', 'Italien', 'Piemont')
ON CONFLICT (name) DO NOTHING;

-- Insert Spanish wineries
INSERT INTO wineries (name, country, region) VALUES
  ('Rodriguez y Sanzo', 'Spanien', 'Toro, Castilla y León'),
  ('Bodegas Viña Herminia', 'Spanien', 'Rioja'),
  ('Bodegas José de la Cuesta', 'Spanien', 'Sherry'),
  ('Ceballero Group', 'Spanien', 'Bierzo/León & Llebre'),
  ('Aljbes', 'Spanien', 'Chinchilla de Montearagon'),
  ('Marguaryte / Gran Mu', 'Spanien', 'Carthena')
ON CONFLICT (name) DO NOTHING;

-- Insert Portuguese wineries
INSERT INTO wineries (name, country, region) VALUES
  ('Caves Messias', 'Portugal', 'Wein & Schaumwein'),
  ('Caves Messias', 'Portugal', 'Südportugal & Douro')
ON CONFLICT (name) DO NOTHING;

-- Insert Bulgarian wineries
INSERT INTO wineries (name, country, region) VALUES
  ('Edoardo Miroglio', 'Bulgarien', 'Nova Zagora/Thrakisches Tal')
ON CONFLICT (name) DO NOTHING;

-- Insert French wineries
INSERT INTO wineries (name, country, region) VALUES
  ('Hostomme', 'Frankreich', 'Champagne'),
  ('Ackerman', 'Frankreich', 'Loire – Wein & Cremant'),
  ('Caves des Papes / Clos de l''Oratoire des Papes', 'Frankreich', 'Rhône & Provence'),
  ('Vieilles Provence Expérience / Château Beaulieu', 'Frankreich', 'Rhône & Provence'),
  ('Maison Jeanjean', 'Frankreich', 'Südfrankreich'),
  ('Caves / Mas de Laval', 'Frankreich', 'Roussillon'),
  ('Orchère de la Breue', 'Frankreich', 'Loire – Normandie'),
  ('Mortier', 'Frankreich', 'Bordeaux'),
  ('Pfaff', 'Frankreich', 'Elsass – Wein & Crémant'),
  ('Pierre Segulnot & Fils', 'Frankreich', 'Cognac')
ON CONFLICT (name) DO NOTHING;

-- Insert Overseas wineries
INSERT INTO wineries (name, country, region) VALUES
  ('Redheads / Windsor Great Park', 'Übersee - UK', 'Australien und UK'),
  ('Zuccardi', 'Übersee - Argentinien', 'Argentinien')
ON CONFLICT (name) DO NOTHING;
