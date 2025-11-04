-- Create wine_tastings table
CREATE TABLE IF NOT EXISTS wine_tastings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Weingut & Herkunft
  lieferant TEXT,
  region TEXT,
  land TEXT,
  
  -- Weingut Details
  argumente_weingut TEXT,
  besonderheiten TEXT,
  
  -- Verkostungsnotizen
  erscheinungsbild TEXT,
  geruchsbild TEXT,
  geschmacksbild TEXT,
  
  -- Produkt Details
  produkt TEXT,
  jahrgang TEXT,
  sorte TEXT,
  
  -- Bewertung
  allgemeine_bewertung INTEGER CHECK (allgemeine_bewertung >= 1 AND allgemeine_bewertung <= 5),
  notiz TEXT
);

-- Create index for faster searches
CREATE INDEX IF NOT EXISTS idx_wine_tastings_land ON wine_tastings(land);
CREATE INDEX IF NOT EXISTS idx_wine_tastings_lieferant ON wine_tastings(lieferant);
CREATE INDEX IF NOT EXISTS idx_wine_tastings_region ON wine_tastings(region);
CREATE INDEX IF NOT EXISTS idx_wine_tastings_jahrgang ON wine_tastings(jahrgang);

-- Enable Row Level Security
ALTER TABLE wine_tastings ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations for now (you can restrict this later)
CREATE POLICY "Allow all operations" ON wine_tastings
  FOR ALL
  USING (true)
  WITH CHECK (true);
