-- 003_farm_seed.sql
-- SAMPLE DATA for a demo project.
-- Farm names and towns come from public sources. Coordinates are approximate town centres.
-- Prices and stock are fictional. Not affiliated with any farm.
BEGIN;

-- Categories: "Fruit" is the parent of the four fruit categories
INSERT INTO categories (name) VALUES ('Fruit'), ('Eggs'), ('Honey');

INSERT INTO categories (name, parent_id)
SELECT v.name, c.id
FROM (VALUES ('Apples'), ('Peaches & Nectarines'), ('Cherries'), ('Strawberries')) AS v(name)
CROSS JOIN categories c
WHERE c.name = 'Fruit';

-- Farms (stored in the "stores" table)
INSERT INTO stores (name, suburb, state, postcode, latitude, longitude, description) VALUES
  ('Bilpin Fruit Bowl',          'Bilpin',        'NSW', '2758', -33.515000, 150.525000, 'Apples, peaches and nectarines in season. Farm shop with homemade jam and local honey.'),
  ('Pine Crest Orchard',         'Bilpin',        'NSW', '2758', -33.505000, 150.535000, 'Stone fruit, apples, pears and persimmons.'),
  ('Shields Orchard',            'Bilpin',        'NSW', '2758', -33.520000, 150.510000, 'Apples. Selling its own fruit since 1955.'),
  ('Darkes Glenbernie Orchard',  'Bilpin',        'NSW', '2758', -33.500000, 150.515000, 'Apples (Jan to Apr), peaches and nectarines (from Nov).'),
  ('Canoelands Orchard',         'Canoelands',    'NSW', '2157', -33.570000, 150.980000, 'Free range eggs, fruit and veg market, peaches and nectarines.'),
  ('Llandilo Farm Fresh Eggs',   'Llandilo',      'NSW', '2747', -33.680000, 150.740000, 'Family egg farm selling directly to the public since 1963.'),
  ('Cedar Creek Orchard',        'Thirlmere',     'NSW', '2572', -34.190000, 150.570000, 'Yellow nectarines and peaches.'),
  ('Bowral Honey Farm',          'Bowral',        'NSW', '2576', -34.480000, 150.420000, 'Honey tasting and local honey for sale.'),
  ('Mouat''s Farm',              'Batlow',        'NSW', '2730', -35.520000, 148.150000, 'Apples, cherries, free range eggs, homemade jam and local honey.'),
  ('Wilgro Orchards',            'Batlow',        'NSW', '2730', -35.530000, 148.140000, 'Seasonal apples and cherries.'),
  ('Hilltops Honey',             'Young',         'NSW', '2594', -34.310000, 148.300000, 'Third generation beekeepers. Raw honey and beeswax products.'),
  ('Boorowa Bees',               'Boorowa',       'NSW', '2586', -34.440000, 148.720000, 'Family run. Own hives plus raw honey from local beekeepers.'),
  ('Hilltops Free Range',        'Boorowa',       'NSW', '2586', -34.450000, 148.710000, 'Eggs straight from the farm.'),
  ('Holbrook Paddock Eggs',      'Holbrook',      'NSW', '2644', -35.730000, 147.310000, 'Free range eggs from hens kept on open paddocks with a mobile system.'),
  ('Ricardoes',                  'Port Macquarie','NSW', '2444', -31.430000, 152.910000, 'Hydroponic strawberries and tomatoes, with pick-your-own all year.');

-- Products (shared by farms; each farm stocks some of them)
INSERT INTO products (sku, name, description, category_id, price_cents)
SELECT v.sku, v.name, v.descr, c.id, v.price
FROM (VALUES
  ('EGG-06',  'Free Range Eggs 6pk',     'Half a dozen free range eggs.',  'Eggs',                   350),
  ('EGG-12',  'Free Range Eggs 12pk',    'One dozen free range eggs.',     'Eggs',                   650),
  ('EGG-30',  'Free Range Eggs 30 tray', 'Tray of 30 eggs.',               'Eggs',                  1400),
  ('HON-250', 'Raw Honey 250g',          'Raw local honey.',               'Honey',                  700),
  ('HON-500', 'Raw Honey 500g',          'Raw local honey.',               'Honey',                 1200),
  ('APL-1KG', 'Apples 1kg',              'Crisp seasonal apples.',         'Apples',                 590),
  ('PCH-1KG', 'Peaches 1kg',             'Ripe seasonal peaches.',         'Peaches & Nectarines',   890),
  ('CHR-500', 'Cherries 500g',           'Fresh seasonal cherries.',       'Cherries',              1500),
  ('STR-250', 'Strawberries 250g',       'Fresh strawberries.',            'Strawberries',           600)
) AS v(sku, name, descr, cat, price)
JOIN categories c ON c.name = v.cat;

-- Stock per farm (fictional)
INSERT INTO inventory (store_id, product_id, quantity)
SELECT s.id, p.id, v.qty
FROM (VALUES
  ('Bilpin Fruit Bowl',         'APL-1KG', 60),
  ('Bilpin Fruit Bowl',         'PCH-1KG', 40),
  ('Bilpin Fruit Bowl',         'STR-250', 30),
  ('Bilpin Fruit Bowl',         'HON-250', 25),
  ('Pine Crest Orchard',        'APL-1KG', 50),
  ('Pine Crest Orchard',        'PCH-1KG', 35),
  ('Shields Orchard',           'APL-1KG', 70),
  ('Darkes Glenbernie Orchard', 'APL-1KG', 55),
  ('Darkes Glenbernie Orchard', 'PCH-1KG', 30),
  ('Canoelands Orchard',        'PCH-1KG', 30),
  ('Canoelands Orchard',        'EGG-12',  45),
  ('Llandilo Farm Fresh Eggs',  'EGG-06',  40),
  ('Llandilo Farm Fresh Eggs',  'EGG-12',  60),
  ('Llandilo Farm Fresh Eggs',  'EGG-30',  20),
  ('Cedar Creek Orchard',       'PCH-1KG', 45),
  ('Bowral Honey Farm',         'HON-250', 30),
  ('Bowral Honey Farm',         'HON-500', 30),
  ('Mouat''s Farm',             'APL-1KG', 60),
  ('Mouat''s Farm',             'CHR-500', 25),
  ('Mouat''s Farm',             'EGG-12',  35),
  ('Mouat''s Farm',             'HON-500', 20),
  ('Wilgro Orchards',           'APL-1KG', 50),
  ('Wilgro Orchards',           'CHR-500', 20),
  ('Hilltops Honey',            'HON-250', 30),
  ('Hilltops Honey',            'HON-500', 25),
  ('Boorowa Bees',              'HON-250', 25),
  ('Boorowa Bees',              'HON-500', 25),
  ('Hilltops Free Range',       'EGG-12',  50),
  ('Hilltops Free Range',       'EGG-30',  15),
  ('Holbrook Paddock Eggs',     'EGG-06',  30),
  ('Holbrook Paddock Eggs',     'EGG-12',  40),
  ('Ricardoes',                 'STR-250', 80)
) AS v(farm, sku, qty)
JOIN stores   s ON s.name = v.farm
JOIN products p ON p.sku  = v.sku;

COMMIT;