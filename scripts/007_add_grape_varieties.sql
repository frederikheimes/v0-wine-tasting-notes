-- Create grape_varieties table
CREATE TABLE IF NOT EXISTS grape_varieties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert common grape varieties
INSERT INTO grape_varieties (name) VALUES
  ('Aglianico'), ('Alicante Bouschet'), ('Aligote'), ('Alvarinho'), ('Auxerrois'),
  ('Barbera'), ('Blaufränkisch'), ('Cabernet Franc'), ('Cabernet Sauvignon'), ('Carignan'),
  ('Carmenère'), ('Catarratto'), ('Chardonnay'), ('Chasselas'), ('Chenin Blanc'),
  ('Cinsault'), ('Colombard'), ('Corvina'), ('Cortese'), ('Dornfelder'),
  ('Falanghina'), ('Fiano'), ('Gamay'), ('Garnacha'), ('Grenache'),
  ('Grüner Veltliner'), ('Malbec'), ('Merlot'), ('Montepulciano'), ('Mourvèdre'),
  ('Müller-Thurgau'), ('Nebbiolo'), ('Nero d''Avola'), ('Petit Verdot'), ('Petite Sirah'),
  ('Pinot Blanc'), ('Pinot Grigio'), ('Pinot Gris'), ('Pinot Meunier'), ('Pinot Noir'),
  ('Pinotage'), ('Primitivo'), ('Riesling'), ('Sangiovese'), ('Saperavi'),
  ('Sauvignon Blanc'), ('Sémillon'), ('Shiraz'), ('Syrah'), ('Tannat'),
  ('Tempranillo'), ('Trebbiano'), ('Verdejo'), ('Vermentino'), ('Viognier'),
  ('Zinfandel'), ('Zweigelt'), ('Cabernet Dorsa'), ('Cabernet Mitos'), ('Dornfelder'),
  ('Lemberger'), ('Trollinger'), ('Portugieser'), ('Spätburgunder'), ('Weißburgunder'),
  ('Grauburgunder'), ('Silvaner'), ('Kerner'), ('Scheurebe'), ('Bacchus'),
  ('Regent'), ('Dornfelder'), ('Acolon'), ('Morio-Muskat'), ('Huxelrebe'),
  ('Ortega'), ('Optima'), ('Siegerrebe'), ('Ehrenfelser'), ('Rieslaner'),
  ('Schönburger'), ('Reichensteiner'), ('Findling'), ('Johanniter'), ('Solaris'),
  ('Cabernet Cortis'), ('Cabernet Carbon'), ('Muscaris'), ('Souvignier Gris'), ('Sauvignac'),
  ('Bronner'), ('Helios'), ('Phoenix'), ('Prior'), ('Saphira'),
  ('Calardis Blanc'), ('Hibernal'), ('Villaris'), ('Aromera'), ('Muscaris'),
  ('Sauvignon Gris'), ('Gewürztraminer'), ('Muscat'), ('Muskateller'), ('Gelber Muskateller'),
  ('Roter Muskateller'), ('Muscat Blanc'), ('Muscat d''Alexandrie'), ('Moscato'), ('Moscatel'),
  ('Torrontés'), ('Albariño'), ('Godello'), ('Mencía'), ('Prieto Picudo'),
  ('Bobal'), ('Monastrell'), ('Graciano'), ('Mazuelo'), ('Cariñena'),
  ('Garnacha Tintorera'), ('Garnacha Blanca'), ('Macabeo'), ('Xarel·lo'), ('Parellada'),
  ('Verdejo'), ('Rueda'), ('Airén'), ('Pedro Ximénez'), ('Palomino'),
  ('Touriga Nacional'), ('Touriga Franca'), ('Tinta Roriz'), ('Tinta Barroca'), ('Tinto Cão'),
  ('Trincadeira'), ('Castelão'), ('Baga'), ('Arinto'), ('Alvarinho'),
  ('Loureiro'), ('Trajadura'), ('Avesso'), ('Azal'), ('Vinhão'),
  ('Espadeiro'), ('Alfrocheiro'), ('Jaen'), ('Rufete'), ('Bastardo'),
  ('Malvasia'), ('Moscatel'), ('Sercial'), ('Verdelho'), ('Bual'),
  ('Terrantez'), ('Tinta Negra'), ('Complexa'), ('Deliciosa'), ('Caracol')
ON CONFLICT (name) DO NOTHING;
