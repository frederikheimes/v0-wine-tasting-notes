-- Updated to use country_id instead of country string
-- Seed all countries and wineries from the provided list

-- Insert Countries (if not already exists)
INSERT INTO countries (name) VALUES
  ('Italien'),
  ('Spanien'),
  ('Portugal'),
  ('Bulgarien'),
  ('Frankreich'),
  ('Übersee')
ON CONFLICT (name) DO NOTHING;

-- Insert Italian Wineries with country_id
INSERT INTO wineries (name, country_id, region) 
SELECT 
  winery_name,
  (SELECT id FROM countries WHERE name = 'Italien'),
  winery_region
FROM (VALUES
  ('Villa Armellina', 'Prosecco & Frizzante'),
  ('Cantine Cobol', 'Schaumweine'),
  ('Cantine San Pancrazio', 'Apulien'),
  ('La Bollina', 'Piemont'),
  ('Marco Lanzeretti / Luciano Arduini', 'Venetien'),
  ('Luciano Arduini', 'Venetien'),
  ('ConsiMedicos', 'Toskana'),
  ('Marco Lanzeretti', 'Toskana'),
  ('Süditalien', 'Ligurien'),
  ('Montalbera', 'Piemont'),
  ('Borlatto & Chiarle', 'Piemont'),
  ('Ca'' de Monte / Tenuta Carretta / Malga', 'Piemont')
) AS t(winery_name, winery_region)
ON CONFLICT DO NOTHING;

-- Insert Spanish Wineries
INSERT INTO wineries (name, country_id, region) 
SELECT 
  winery_name,
  (SELECT id FROM countries WHERE name = 'Spanien'),
  winery_region
FROM (VALUES
  ('Rodriguez y Sanzo', 'Toro'),
  ('Bodegas Viña Herminia', 'Rioja'),
  ('Bodegas José de la Cuesta', 'Sherry'),
  ('Ceballero Group', 'Bierzo/León & Llebre'),
  ('Aljbes', 'Chinchilla de Montearagon'),
  ('Marguaryte / Gran Mu', 'Carthena')
) AS t(winery_name, winery_region)
ON CONFLICT DO NOTHING;

-- Insert Portuguese Wineries
INSERT INTO wineries (name, country_id, region) 
SELECT 
  winery_name,
  (SELECT id FROM countries WHERE name = 'Portugal'),
  winery_region
FROM (VALUES
  ('Caves Messias', 'Douro')
) AS t(winery_name, winery_region)
ON CONFLICT DO NOTHING;

-- Insert Bulgarian Wineries
INSERT INTO wineries (name, country_id, region) 
SELECT 
  winery_name,
  (SELECT id FROM countries WHERE name = 'Bulgarien'),
  winery_region
FROM (VALUES
  ('Edoardo Miroglio', 'Nova Zagora/Thrakisches Tal')
) AS t(winery_name, winery_region)
ON CONFLICT DO NOTHING;

-- Insert French Wineries
INSERT INTO wineries (name, country_id, region) 
SELECT 
  winery_name,
  (SELECT id FROM countries WHERE name = 'Frankreich'),
  winery_region
FROM (VALUES
  ('Hostomme', 'Champagne'),
  ('Ackerman', 'Loire'),
  ('Caves des Papes / Clos de l''Oratoire des Papes', 'Rhône & Provence'),
  ('Vieilles Provence Expérience / Château Beaulieu', 'Rhône & Provence'),
  ('Maison Jeanjean', 'Südfrankreich'),
  ('Caves / Mas de Laval', 'Roussillon'),
  ('Orchère de la Breue', 'Normandie'),
  ('Mortier', 'Bordeaux'),
  ('Pfaff', 'Elsass'),
  ('Pierre Segulnot & Fils', 'Cognac')
) AS t(winery_name, winery_region)
ON CONFLICT DO NOTHING;

-- Insert Overseas Wineries
INSERT INTO wineries (name, country_id, region) 
SELECT 
  winery_name,
  (SELECT id FROM countries WHERE name = 'Übersee'),
  winery_region
FROM (VALUES
  ('Redheads / Windsor Great Park', 'UK'),
  ('Zuccardi', 'Argentinien')
) AS t(winery_name, winery_region)
ON CONFLICT DO NOTHING;
