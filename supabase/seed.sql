-- ============================================================
-- PlushDex Seed Data
-- Run AFTER schema.sql in: Supabase Dashboard → SQL Editor
-- ============================================================

-- ============================================================
-- POKEMON (starter set)
-- ============================================================
INSERT INTO pokemon (id, name, types, generation) VALUES
  (1, 'Bulbasaur', '{"Grass","Poison"}', 1),
  (4, 'Charmander', '{"Fire"}', 1),
  (7, 'Squirtle', '{"Water"}', 1),
  (25, 'Pikachu', '{"Electric"}', 1),
  (39, 'Jigglypuff', '{"Normal","Fairy"}', 1),
  (94, 'Gengar', '{"Ghost","Poison"}', 1),
  (131, 'Lapras', '{"Water","Ice"}', 1),
  (133, 'Eevee', '{"Normal"}', 1),
  (143, 'Snorlax', '{"Normal"}', 1),
  (150, 'Mewtwo', '{"Psychic"}', 1),
  (155, 'Cyndaquil', '{"Fire"}', 2),
  (175, 'Togepi', '{"Fairy"}', 2),
  (197, 'Umbreon', '{"Dark"}', 2),
  (258, 'Mudkip', '{"Water"}', 3),
  (393, 'Piplup', '{"Water"}', 4),
  (448, 'Lucario', '{"Fighting","Steel"}', 4),
  (778, 'Mimikyu', '{"Ghost","Fairy"}', 7),
  (906, 'Sprigatito', '{"Grass"}', 9)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- PLUSH LINES
-- ============================================================
INSERT INTO plush_lines (id, name, brand, year_start, year_end, status, price_range, size_range) VALUES
  ('sitting-cuties', 'Sitting Cuties', 'Pokémon Center', 2018, NULL, 'Active', '$10–14', '4–5"'),
  ('banpresto', 'Banpresto Pokémon Plush', 'Banpresto', 2015, NULL, 'Active', '$18–25', '6–10"'),
  ('san-ei', 'All Star Collection', 'San-ei Boeki', 2014, NULL, 'Active', '$15–30', '5–12"'),
  ('bab', 'Build-A-Bear Pokémon', 'Build-A-Bear Workshop', 2015, NULL, 'Active', '$35–50', '12–16"'),
  ('fit', 'Pokémon Fit', 'Pokémon Center Japan', 2018, NULL, 'Active', '¥1,320', '~5"'),
  ('pc-seasonal', 'Pokémon Center Seasonal', 'Pokémon Center', 2000, NULL, 'Active', '$20–45', '8–18"'),
  ('jazwares', 'Jazwares Pokémon', 'Jazwares', 2020, NULL, 'Active', '$10–25', '6–12"'),
  ('tomy', 'Takara Tomy', 'Takara Tomy', 1998, NULL, 'Active', '$10–20', '5–8"')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- PLUSH ENTRIES (Pikachu collection as starter)
-- ============================================================
INSERT INTO plush (name, pokemon_id, line_id, brand, retailer, year_released, price, currency, size, weight, materials, sku, regions, status, rarity, exclusive, last_restock, description, hang_tag_info, tush_tag_info, fake_risk_level, fake_tips, fake_known_counterfeits) VALUES
(
  'Sitting Cuties Pikachu', 25, 'sitting-cuties', 'Pokémon Center', 'Pokémon Center', 2018,
  '$11.99', 'USD', '4.5"', '3 oz', 'Polyester, polyester fiber + plastic pellet fill',
  '701-01455', '{"NA","EU"}', 'In Stock', 'Common', NULL, 'Feb 2026',
  'Part of the Sitting Cuties line covering nearly every Pokémon in the National Dex. Small bean-filled plush in a uniform seated pose.',
  'White PC hang tag with Sitting Cuties branding',
  'White tag, ''Pokémon Center Original'', code 701-01455',
  'High',
  '{"Authentic Sitting Cuties have a uniform white hang tag with the Sitting Cuties logo in blue — fakes often use a generic tag or omit it.","Check the tush tag for ''Pokémon Center Original'' text and a valid SKU (701-XXXXX format).","The pellet fill should feel fine and evenly distributed. Fakes often use chunky foam.","Authentic versions have clean, tight stitching on the face embroidery. Bootlegs have uneven eyes.","The polyester fabric should feel soft and slightly matte. Shiny or rough fabric is a counterfeit indicator."}',
  'Widely counterfeited on AliExpress and eBay. Common fakes include oversized versions, wrong color shading, and missing pellet fill.'
),
(
  'Build-A-Bear Pikachu', 25, 'bab', 'Build-A-Bear Workshop', 'Build-A-Bear Workshop', 2016,
  '$42.00', 'USD', '15"', '14 oz', 'Polyester plush, polyester fiber fill',
  '027683', '{"NA","EU","AU"}', 'In Stock', 'Common', 'Build-A-Bear', 'Jan 2026',
  'Large, huggable plush available exclusively at Build-A-Bear. Can be customized with outfits, sounds, and scents.',
  'Build-A-Bear branded tag',
  'BAB standard tag with product code',
  'Low',
  '{"Build-A-Bear plush are rarely counterfeited due to the in-store customisation model.","Authentic BAB Pikachu has a heart-shaped barcode tag sewn into the seam.","If purchasing secondhand, check for the BAB birth certificate."}',
  'Very few known counterfeits. Some generic large Pikachu plush are mislabeled as BAB on marketplaces.'
),
(
  'All Star Collection Pikachu (S)', 25, 'san-ei', 'San-ei Boeki', 'Pokémon Center, Amazon Japan', 2014,
  '$16.99', 'USD', '6"', '4 oz', 'Polyester, PP cotton fill',
  'PP01', '{"JP","NA"}', 'In Stock', 'Common', NULL, 'Mar 2026',
  'Small size from San-ei''s premium All Star Collection. Known for excellent proportions and soft materials.',
  'San-ei All Star Collection tag',
  'San-ei tag with PP01 code, ''Pokémon Center'' license text',
  'Medium',
  '{"San-ei plush use a distinctive blue-bordered hang tag with the All Star Collection logo. Fakes often have wrong blue shade.","The tush tag should read ''San-ei Co., Ltd.'' with specific PP## code.","Authentic San-ei plush have notably smooth, high-quality polyester.","Check the eye embroidery — San-ei is known for precise, symmetrical face detail."}',
  'Moderate counterfeit presence on Amazon and eBay. Fakes often ship from China with no San-ei branding.'
),
(
  'Life-Size Pikachu', 25, 'pc-seasonal', 'Pokémon Center', 'Pokémon Center (online)', 2019,
  '$449.99', 'USD', '31"', '5 lbs', 'Polyester plush, polyester fiber fill, wire frame',
  '701-15600', '{"NA"}', 'Retired', 'Grail', 'Pokémon Center', NULL,
  'Full life-size Pikachu plush with internal wire frame for posing ears and tail. One of the most sought-after Pokémon plush ever produced.',
  'Large format PC tag',
  '''Pokémon Center Original'', code 701-15600',
  'High',
  '{"Due to its grail status and high resale value ($800+), counterfeits exist. Authentic versions weigh approximately 5 lbs and have an internal wire frame.","The wire frame should allow posing of the ears and tail. If the ears are floppy, it''s not authentic.","Check the tush tag — it should read ''Pokémon Center Original'' with SKU 701-15600.","Authentic Life-Size Pikachu has a specific fabric sheen and colour. Fakes use a brighter yellow.","Request proof of original purchase if buying secondhand."}',
  'Multiple counterfeit versions exist from Chinese manufacturers. These are typically lighter, lack the wire frame, and use cheaper fabric.'
),
(
  'Jazwares Select Pikachu', 25, 'jazwares', 'Jazwares', 'Target, Walmart, Amazon', 2021,
  '$14.99', 'USD', '8"', '5 oz', 'Polyester, polyester fiber fill',
  'PKW0080', '{"NA","EU","AU"}', 'In Stock', 'Common', NULL, 'Mar 2026',
  'Mass-market retail plush available at major retailers. Solid quality at an accessible price point.',
  'Jazwares branded with Pokémon logo',
  'Jazwares tag with product code PKW0080',
  'Low',
  '{"Mass-market Jazwares plush are widely available at retail and rarely worth counterfeiting.","The hang tag should have the Jazwares logo alongside the official Pokémon branding."}',
  'Very few counterfeits. The low price point makes them uneconomical to fake.'
);

-- ============================================================
-- NEWS (sample entries)
-- ============================================================
INSERT INTO news (title, summary, body, category, pokemon_mentioned, lines_mentioned, published_at) VALUES
(
  'Sitting Cuties Wave 12 Announced — 36 New Pokémon',
  'The Pokémon Center has announced the 12th wave of Sitting Cuties, adding 36 Gen 5 Pokémon to the line.',
  '{"The Pokémon Center has officially announced Wave 12 of the beloved Sitting Cuties plush line, adding 36 new Pokémon from Generation 5.","Highlights include Zorua, Zoroark, Chandelure, Hydreigon, Volcarona, and the complete Oshawott evolution line.","Pre-orders open on March 22 at 9am PT. Each plush will retail at $11.99.","With this wave, the line reaches 898 total entries — covering every Pokémon through Generation 8."}',
  'New Release', '{"Zorua","Chandelure","Hydreigon"}', '{"Sitting Cuties"}',
  '2026-03-15T00:00:00Z'
),
(
  'Pokémon Center Restocks Sleeping Eevee & Sleeping Pikachu',
  'Two of the most requested retired plush have been restocked at their original retail prices.',
  '{"Two of the most requested retired plush have made a surprise return to the Pokémon Center website at $29.99 each.","Both were originally released in 2020 and quickly became collector favourites. They were marked as retired in late 2023.","Previous restocks sold out within 24–48 hours, so collectors are advised to act quickly."}',
  'Restock', '{"Eevee","Pikachu"}', '{"Pokémon Center Seasonal"}',
  '2026-03-12T00:00:00Z'
),
(
  'Pokémon Center Pop-Up Store Coming to Sydney in April',
  'A limited-time pop-up store in Sydney, running April 5–20 at Westfield Sydney.',
  '{"The Pokémon Company has announced a pop-up store in Sydney, running April 5–20 at Westfield Sydney.","The headline item is an exclusive Australian-themed Pikachu wearing a koala costume, AU$39.99.","The pop-up will carry Sitting Cuties, All Star Collection, and PC Seasonal plush typically only available online.","First 100 visitors each day receive a free Pokémon Center tote bag."}',
  'Event', '{"Pikachu"}', '{"Pokémon Center Seasonal"}',
  '2026-03-08T00:00:00Z'
);

-- ============================================================
-- DONE! Your database now has starter data.
-- Next: Upload plush images to Supabase Storage.
-- ============================================================
