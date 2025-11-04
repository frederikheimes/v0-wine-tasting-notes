-- Add special_features and description to wineries table
ALTER TABLE wineries ADD COLUMN IF NOT EXISTS special_features TEXT;
ALTER TABLE wineries ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE wineries ADD COLUMN IF NOT EXISTS country_id UUID REFERENCES countries(id);

-- Update existing wineries to link to countries
UPDATE wineries w
SET country_id = c.id
FROM countries c
WHERE w.country = c.name;

-- Remove argumente_weingut from wine_tastings and rename besonderheiten
ALTER TABLE wine_tastings DROP COLUMN IF EXISTS argumente_weingut;

-- Change lieferant to winery_id (foreign key to wineries)
ALTER TABLE wine_tastings ADD COLUMN IF NOT EXISTS winery_id UUID REFERENCES wineries(id);

-- Migrate existing lieferant data to winery_id
UPDATE wine_tastings wt
SET winery_id = w.id
FROM wineries w
WHERE wt.lieferant = w.name;

-- Now we can drop the old lieferant column
ALTER TABLE wine_tastings DROP COLUMN IF EXISTS lieferant;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_wineries_country_id ON wineries(country_id);
CREATE INDEX IF NOT EXISTS idx_wine_tastings_winery_id ON wine_tastings(winery_id);
