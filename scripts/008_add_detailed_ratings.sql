-- Add detailed rating fields to wine_tastings table
ALTER TABLE wine_tastings
ADD COLUMN IF NOT EXISTS rating_farbe INTEGER CHECK (rating_farbe >= 1 AND rating_farbe <= 6),
ADD COLUMN IF NOT EXISTS rating_klarheit INTEGER CHECK (rating_klarheit >= 1 AND rating_klarheit <= 6),
ADD COLUMN IF NOT EXISTS rating_perllage INTEGER CHECK (rating_perllage >= 1 AND rating_perllage <= 6),
ADD COLUMN IF NOT EXISTS rating_mundgefuehl INTEGER CHECK (rating_mundgefuehl >= 1 AND rating_mundgefuehl <= 6),
ADD COLUMN IF NOT EXISTS rating_duft_klarheit INTEGER CHECK (rating_duft_klarheit >= 1 AND rating_duft_klarheit <= 6),
ADD COLUMN IF NOT EXISTS rating_duft_aroma INTEGER CHECK (rating_duft_aroma >= 1 AND rating_duft_aroma <= 6),
ADD COLUMN IF NOT EXISTS rating_geschmack_reintoenigk INTEGER CHECK (rating_geschmack_reintoenigk >= 1 AND rating_geschmack_reintoenigk <= 6),
ADD COLUMN IF NOT EXISTS rating_geschmack_abstimmung INTEGER CHECK (rating_geschmack_abstimmung >= 1 AND rating_geschmack_abstimmung <= 6),
ADD COLUMN IF NOT EXISTS rating_geschmack_koerper INTEGER CHECK (rating_geschmack_koerper >= 1 AND rating_geschmack_koerper <= 6),
ADD COLUMN IF NOT EXISTS rating_geschmack_nachhalt INTEGER CHECK (rating_geschmack_nachhalt >= 1 AND rating_geschmack_nachhalt <= 6),
ADD COLUMN IF NOT EXISTS gesamtnote DECIMAL(3,2);

-- Create index for gesamtnote for faster filtering
CREATE INDEX IF NOT EXISTS idx_wine_tastings_gesamtnote ON wine_tastings(gesamtnote);
