-- ============================================================================
-- Storyteller Atlas — Heritage Data Expansion, Part 2 (ADDITIVE EXTRAS)
-- Open-source, not-for-profit heritage preservation platform for India.
--
-- WHAT THIS DOES
--   Builds on supabase/seed_expansion.sql by adding more stories plus walking
--   tours, elders and oral histories for the towns it created. Like part 1 it
--   is fully ADDITIVE and safe to re-run (keys off unique slugs / `not exists`).
--
-- RUN ORDER
--   1. supabase/schema.sql            (tables + system curator)
--   2. supabase/seed_expansion.sql    (states, towns, stories, dynasties)
--   3. supabase/seed_expansion_extras.sql   <- this file
--
-- NOTE ON ELDERS & ORAL HISTORIES
--   The elder / oral-history rows below are ILLUSTRATIVE SEED PLACEHOLDERS that
--   represent the *kinds* of living tradition the atlas exists to preserve.
--   They are not records of specific named individuals and should be replaced
--   by genuine, consented community submissions over time.
-- ============================================================================

-- Abort early if part 1 hasn't run (we reference its towns by slug).
do $$
begin
  if not exists (select 1 from public.profiles
                 where id = '00000000-0000-0000-0000-000000000001') then
    raise exception 'Curator profile missing. Run supabase/schema.sql first.';
  end if;
  if not exists (select 1 from public.towns where slug = 'agra') then
    raise exception 'Expansion towns missing. Run supabase/seed_expansion.sql before this file.';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 1. More stories (author = system curator; idempotent on slug)
--    category values MUST be in theme.ts Category; era in Era.
-- ---------------------------------------------------------------------------
insert into public.stories
  (title, slug, summary, content, story_type, category, era,
   author_id, town_id, latitude, longitude, status, view_count)
select v.title, v.slug, v.summary, v.content, v.story_type, v.category, v.era,
       '00000000-0000-0000-0000-000000000001'::uuid, t.id, v.lat, v.lng, v.status, v.views
from (values
  ('The Illuminated Palace of Mysore','mysore-illuminated-palace',
   'A royal city that glows with a hundred thousand lamps each Dasara.',
   E'The Wodeyars ruled Mysore for centuries, and their Amba Vilas Palace, rebuilt in 1912 after a fire, blends Hindu, Mughal and Gothic forms in a riot of domes and stained glass. On Sundays and during festivals, nearly a hundred thousand bulbs trace its every line in light.\n\nThe ten-day Dasara festival, begun by the Vijayanagara kings and carried on by the Wodeyars, culminates in a grand procession of caparisoned elephants from the palace to Bannimantap, a spectacle that has drawn crowds for over four hundred years.',
   'documented','temple_monument','colonial','mysore',12.3052,76.6552,'published',720),

  ('The Cliff Fort of Marwar','jodhpur-mehrangarh-fort',
   'Mehrangarh, raised on a sheer rock above the Blue City of Jodhpur.',
   E'Founded in 1459 by Rao Jodha, Mehrangarh rises 120 metres on a rocky bluff above Jodhpur, its walls so seamless they seem grown from the stone. Within lie palaces of carved sandstone, and on its gates the handprints of royal widows who walked to the funeral pyre still draw quiet reverence.\n\nLegend says the hill was cleared of a hermit who cursed it with eternal drought; to lift the curse, Rao Jodha built a home and shrine for him within the fort. The deep blue houses spread below gave Jodhpur its enduring name, the Blue City.',
   'legend','folk_tale','medieval','jodhpur',26.2978,73.0188,'published',880),

  ('The Lake City of Mewar','udaipur-city-of-lakes',
   'Udaipur, where palaces of white marble float on man-made lakes.',
   E'When Chittor fell, Maharana Udai Singh II founded a new Mewar capital in 1559 in a valley of lakes ringed by the Aravalli hills. The sprawling City Palace grew along Lake Pichola over generations, and the Lake Palace seems to float upon the water itself.\n\nMewar prided itself on never fully bowing to the Mughals, and Udaipur became a refuge of Rajput art, miniature painting and courtly culture, earning its name as the most romantic of India''s royal cities.',
   'documented','temple_monument','medieval','udaipur',24.5760,73.6833,'published',760),

  ('The Golden Fort of the Thar','jaisalmer-living-fort',
   'A desert citadel of yellow sandstone that still shelters a living town.',
   E'Rising from the Thar like a sandcastle, the 12th-century Jaisalmer Fort is one of the few forts in the world still inhabited, with thousands living inside its honey-coloured walls. It grew rich as a halt on the caravan routes that carried silk, spices and indigo between India and Central Asia.\n\nThe merchants who prospered here raised intricately carved havelis whose stone screens filter the desert light. When the sun is low, the whole fort seems to turn to gold, giving it its name, the Sonar Quila.',
   'documented','trade_commerce','medieval','jaisalmer',26.9120,70.9124,'published',690),

  ('The Pearl Among Fortresses','gwalior-hill-fort',
   'A hill-fort the Mughals called the pearl in the necklace of Hind''s forts.',
   E'Gwalior Fort crowns a long sandstone plateau, its history reaching back over a thousand years through Tomar, Mughal and Scindia hands. The emperor Babur admired its rock-cut Jain colossi; the Tomar king Man Singh built the painted Man Mandir palace with its turquoise-tiled walls.\n\nIt was also a state prison and a battlefield, and in 1858 Rani Lakshmibai of Jhansi fell in its defence. Few forts in India hold so many ages in a single silhouette.',
   'documented','temple_monument','medieval','gwalior',26.2306,78.1690,'published',640),

  ('Roopmati and Baz Bahadur of Mandu','mandu-roopmati-baz-bahadur',
   'A clifftop romance between a sultan and a singing shepherdess.',
   E'In the hill citadel of Mandu, the last sultan of Malwa, Baz Bahadur, is remembered less for his rule than for his love of music and of Rani Roopmati, a shepherdess whose voice enchanted him. He built her a pavilion high on the ramparts so she could glimpse the sacred Narmada each morning.\n\nWhen Akbar''s armies took Mandu in 1561 and Baz Bahadur fled, legend says Roopmati took poison rather than be captured. Their story, sung across Malwa for centuries, still drifts through Mandu''s monsoon-washed ruins.',
   'legend','folk_tale','mughal','mandu',22.3441,75.3866,'published',810),

  ('Avanti and the Throne of Vikramaditya','ujjain-vikramaditya',
   'An ancient city of astronomers, poets and a legendary just king.',
   E'Ujjain, once the great city of Avanti, sat astride India''s prime meridian in ancient astronomy, and its observatory still tracks the heavens. It is sacred as the seat of the Mahakaleshwar jyotirlinga and hosts the Kumbh Mela on the Shipra.\n\nLegend crowns it with Vikramaditya, the ideal king whose court held the nine gems of learning, among them the poet Kalidasa. The tales of his justice, told in the Vetala and Simhasana cycles, have travelled across Asia for two thousand years.',
   'legend','mythology_legend','ancient','ujjain',23.1828,75.7682,'published',700),

  ('The Soapstone Lacework of Belur','belur-chennakeshava',
   'A Hoysala temple carved as finely as if the stone were ivory.',
   E'The Chennakeshava temple at Belur, begun in 1117 to mark a Hoysala victory, took over a century to complete. Its soft soapstone let sculptors carve with jeweller''s precision: bracket figures of dancers, friezes of elephants and horses, and pillars so fine some could be turned on a lathe.\n\nMany artisans signed their work, a rare pride of authorship in medieval India. Together with nearby Halebidu, Belur marks the dazzling high point of Hoysala art.',
   'documented','temple_monument','medieval','belur',13.1625,75.8648,'published',560),

  ('The Monolith of Bahubali','shravanabelagola-bahubali',
   'A 17-metre Jain colossus bathed in milk once every twelve years.',
   E'Atop Vindhyagiri hill at Shravanabelagola stands Gommateshwara, a 17-metre statue of the Jain sage Bahubali carved from a single granite boulder around 981 CE by the Ganga minister Chavundaraya. Serene and unadorned, vines carved climbing his legs mark the years he stood in meditation.\n\nOnce every twelve years the Mahamastakabhisheka draws hundreds of thousands of pilgrims who anoint the colossus with milk, saffron and sandalwood from scaffolding raised around it, one of the great spectacles of the Jain world.',
   'documented','temple_monument','classical','shravanabelagola',12.8554,76.4920,'published',520),

  ('The Red Cliffs of Vatapi','badami-cave-temples',
   'Where the early Chalukyas cut temples straight into sandstone.',
   E'Badami, the Chalukyan capital of Vatapi, sits between red sandstone cliffs around a green tank. In the 6th century its rulers carved four cave temples into the rock, to Shiva, Vishnu and the Jain Tirthankaras, their ceilings alive with cosmic dancers and coiled serpents.\n\nHere southern and northern architectural ideas met and mingled, and the experiments begun at Badami, Aihole and Pattadakal would shape the temple architecture of all India.',
   'documented','temple_monument','classical','badami',15.9182,75.6855,'published',480),

  ('The Lord of the Seven Hills','tirupati-venkateswara',
   'A hill shrine where pilgrims offer their hair to a debt-bound god.',
   E'On the Tirumala hills above Tirupati stands the temple of Venkateswara, among the most visited and most richly endowed shrines on earth. By legend the god took a great loan from Kubera for his wedding, and devotees still help repay it, dropping gold and coin into the temple hundi.\n\nMany also offer their hair in thanks, and the tonsured heads of pilgrims are one of the temple''s most striking sights. Day and night an unbroken river of the faithful climbs the seven hills.',
   'documented','temple_monument','medieval','tirupati',13.6833,79.3474,'published',900),

  ('The Harbour of Spices','fort-kochi-spice-harbour',
   'A Kerala port where the world came for pepper and stayed for centuries.',
   E'Pepper, called black gold, drew the world to the Malabar coast, and Kochi''s sheltered harbour became its great emporium. Arab, Chinese and Jewish traders came first; then in 1500 the Portuguese, followed by the Dutch and the British, each leaving churches, warehouses and a fort.\n\nThe cantilevered Chinese fishing nets along the shore, said to have arrived with traders from the court of Kublai Khan, still dip into the water at dusk, a living emblem of a harbour that has bargained with the whole world.',
   'documented','trade_commerce','colonial','fort-kochi',9.9658,76.2421,'published',610),

  ('The Temple City of Ekamra','bhubaneswar-lingaraja',
   'A city that once counted its Shiva temples in the hundreds.',
   E'Old Bhubaneswar, the ancient Ekamra Kshetra, is said to have held over seven hundred temples around the sacred Bindusagar tank. The grandest is the 11th-century Lingaraja, its 55-metre tower a masterwork of the Kalinga style, where Shiva is worshipped as the lord of the three worlds.\n\nThe smaller Mukteshwar and Rajarani temples nearby show the style''s delicacy, their walls dense with maidens, musicians and amorous couples. Together they trace the full flowering of Odishan temple art.',
   'documented','temple_monument','classical','bhubaneswar',20.2386,85.8336,'published',500),

  ('Plassey and the Last Nawab','murshidabad-plassey',
   'How one battle near Bengal''s capital opened India to an empire.',
   E'Murshidabad, the opulent capital of the Nawabs of Bengal, was once said to be as rich as London. In 1757 the young Nawab Siraj-ud-Daulah faced the East India Company at Plassey, but betrayal by his commander Mir Jafar turned the battle before it truly began.\n\nThe Company''s victory gave it the revenues of Bengal and set it on the road from trading house to ruling power. The Nawabs lingered on as pensioners, and Murshidabad''s palaces slowly faded, monuments to a turning point in India''s history.',
   'documented','colonial_era','colonial','murshidabad',24.1850,88.2680,'published',540),

  ('Tagore''s School Under the Open Sky','shantiniketan-tagore',
   'Where a poet built a university and taught beneath the trees.',
   E'Rabindranath Tagore, India''s first Nobel laureate, turned his father''s meditation retreat at Shantiniketan into a school in 1901, then into Visva-Bharati university. Classes were held outdoors under the trees, fusing Indian and world traditions in learning, music and art.\n\nThe spring festival of Basanta Utsav and the monsoon plantings he began are still kept, and the Bengal school of art flowered here. In 2023 Shantiniketan was inscribed as a UNESCO World Heritage Site.',
   'documented','cultural_festival','colonial','shantiniketan',23.6789,87.6831,'published',470),

  ('Ahilyabai and the Looms of Maheshwar','maheshwar-ahilyabai',
   'A widowed queen who ruled wisely and gave a town its famous weave.',
   E'After tragedy left her a widow, Ahilyabai Holkar ruled Malwa from Maheshwar for three decades in the 18th century with a fairness still remembered. From her Narmada-side capital she funded the repair of temples, wells and ghats across India, from Kashi to Somnath.\n\nShe also invited weavers to Maheshwar and helped design the first Maheshwari saris, prized for their reversible borders and light cotton-silk weave. The looms she encouraged still clatter in the town today.',
   'documented','trade_commerce','colonial','maheshwar',22.1761,75.5841,'published',520),

  ('The Monasteries of Ladakh','leh-monasteries',
   'Whitewashed gompas clinging to the high desert mountains around Leh.',
   E'Around Leh, Buddhist monasteries crown ridge after ridge of the high Himalayan desert: Hemis, hidden in a gorge and home to a great masked festival; Thiksey, rising in tiers like a small Potala; and Shey, the old royal seat with its giant golden Buddha.\n\nFor centuries these gompas were the heart of Ladakhi life, preserving scripture, medicine and art along the trans-Himalayan trade routes. Their butter-lamp halls and fluttering prayer flags still mark a living Tibetan Buddhist world.',
   'documented','temple_monument','medieval','leh',34.1526,77.5771,'published',460),

  ('The Mughal Gardens of Dal Lake','srinagar-mughal-gardens',
   'Terraced paradise gardens laid out beside Kashmir''s great lake.',
   E'The Mughals called Kashmir their paradise on earth, and along the shores of Dal Lake they built terraced gardens of running water and chinar trees. Jahangir laid out Shalimar Bagh for his queen Nur Jahan; Asaf Khan built Nishat Bagh with its twelve terraces for the signs of the zodiac.\n\nFed by mountain springs and cooled by fountains, the gardens were a vision of the Quranic paradise made real, and emperors travelled for weeks across the mountains each summer to enjoy them.',
   'documented','cultural_festival','mughal','srinagar',34.0837,74.7973,'published',500),

  ('The Terracotta Temples of Bishnupur','bishnupur-terracotta-temples',
   'Where clay tiles tell the whole Ramayana on temple walls.',
   E'Under the Malla kings, Bishnupur flourished from the 17th century as a centre of devotion, music and craft. Lacking good building stone, its artisans raised temples of brick and clad them in carved terracotta tiles depicting the Ramayana, the Mahabharata and the life of Krishna.\n\nThe Rasmancha, Jor Bangla and Shyam Rai temples show curved Bengali roofs that echo village huts in fired clay. Bishnupur also gave its name to a classical music gharana whose dhrupad still sounds in the town.',
   'documented','temple_monument','medieval','bishnupur',23.0712,87.3194,'published',430)
) as v(title, slug, summary, content, story_type, category, era, town_slug, lat, lng, status, views)
join public.towns t on t.slug = v.town_slug
on conflict (slug) do nothing;

-- tags for the new stories (idempotent)
insert into public.story_tags (story_id, tag)
select s.id, x.tag
from (values
  ('mysore-illuminated-palace','wodeyar'), ('mysore-illuminated-palace','dasara'),
  ('jodhpur-mehrangarh-fort','fort'), ('jodhpur-mehrangarh-fort','marwar'),
  ('udaipur-city-of-lakes','mewar'), ('udaipur-city-of-lakes','palace'),
  ('jaisalmer-living-fort','trade'), ('jaisalmer-living-fort','desert'),
  ('gwalior-hill-fort','fort'), ('gwalior-hill-fort','scindia'),
  ('mandu-roopmati-baz-bahadur','folklore'), ('mandu-roopmati-baz-bahadur','malwa'),
  ('ujjain-vikramaditya','astronomy'), ('ujjain-vikramaditya','kalidasa'),
  ('belur-chennakeshava','hoysala'), ('belur-chennakeshava','sculpture'),
  ('shravanabelagola-bahubali','jain'), ('shravanabelagola-bahubali','monolith'),
  ('badami-cave-temples','chalukya'), ('badami-cave-temples','caves'),
  ('tirupati-venkateswara','vishnu'), ('tirupati-venkateswara','pilgrimage'),
  ('fort-kochi-spice-harbour','spice-trade'), ('fort-kochi-spice-harbour','portuguese'),
  ('bhubaneswar-lingaraja','kalinga'), ('bhubaneswar-lingaraja','temple'),
  ('murshidabad-plassey','plassey'), ('murshidabad-plassey','colonial'),
  ('shantiniketan-tagore','tagore'), ('shantiniketan-tagore','unesco'),
  ('maheshwar-ahilyabai','holkar'), ('maheshwar-ahilyabai','weaving'),
  ('leh-monasteries','buddhism'), ('leh-monasteries','monastery'),
  ('srinagar-mughal-gardens','mughal'), ('srinagar-mughal-gardens','gardens'),
  ('bishnupur-terracotta-temples','terracotta'), ('bishnupur-terracotta-temples','malla')
) as x(story_slug, tag)
join public.stories s on s.slug = x.story_slug
where not exists (
  select 1 from public.story_tags st where st.story_id = s.id and st.tag = x.tag
);

-- ---------------------------------------------------------------------------
-- 2. Elders (illustrative seed; guarded by name + town)
-- ---------------------------------------------------------------------------
insert into public.elders (name, age, town_id, bio, is_last_witness, specialization_tags, added_by)
select v.name, v.age, t.id, v.bio, v.is_last_witness, v.tags, '00000000-0000-0000-0000-000000000001'::uuid
from (values
  ('Shyam Lal Mishra',81,'varanasi','A Ganga boatman who has rowed pilgrims to the ghats since boyhood and keeps the lore of the river''s rituals.',false,array['ganga','oral-tradition','ritual']::text[]),
  ('Bhanwar Khan',76,'jaisalmer','A Manganiyar musician of the Thar whose family has sung the genealogies and ballads of the desert for generations.',true,array['folk-music','desert','ballad']),
  ('Gokul Das',79,'bishnupur','A dhrupad singer trained in the Bishnupur gharana, keeper of a temple-music tradition under the old Malla kings.',false,array['music','dhrupad','temple']),
  ('Saroja Ammal',83,'kanchipuram','A silk weaver who learned the Kanchipuram loom as a child and remembers patterns now rarely woven.',true,array['weaving','silk','craft']),
  ('Dinanath Goswami',88,'majuli','A satra artisan of Majuli who carves and paints the traditional masks used in neo-Vaishnavite dance-dramas.',true,array['mask-making','vaishnavism','dance']),
  ('Radhabai Powar',80,'maheshwar','A handloom weaver of Maheshwar carrying on the cotton-silk weave first encouraged by queen Ahilyabai.',false,array['weaving','handloom','craft'])
) as v(name, age, town_slug, bio, is_last_witness, tags)
join public.towns t on t.slug = v.town_slug
where not exists (
  select 1 from public.elders e where e.name = v.name and e.town_id = t.id
);

-- ---------------------------------------------------------------------------
-- 3. Oral histories (guarded by title; linked to elders by name)
-- ---------------------------------------------------------------------------
insert into public.oral_histories (elder_id, interviewer_id, title, description, transcript, date_recorded)
select e.id, '00000000-0000-0000-0000-000000000001'::uuid, v.title, v.description, v.transcript, v.date_recorded::date
from (values
  ('Shyam Lal Mishra','Mornings on the Ganga',
   'A boatman recalls the unchanging rhythm of the river and its rituals.',
   E'Before the city wakes, the river is already busy. I have watched the sun rise over the far bank for sixty years, and still it is never the same twice...',
   '2025-03-02'),
  ('Bhanwar Khan','Songs the Desert Remembers',
   'A Manganiyar musician on the ballads that carry a community''s memory.',
   E'We do not write our histories; we sing them. Each patron family has its song, and when I sing it, their ancestors sit again in the courtyard...',
   '2025-01-19'),
  ('Saroja Ammal','The Loom and the Festival',
   'A weaver remembers the temple orders that once set the year''s rhythm.',
   E'When the temple festival drew near, the whole street worked late by lamplight. The silk had to be ready, and a wedding sari was a year''s pride in a single weave...',
   '2025-02-21'),
  ('Dinanath Goswami','Faces of the Satra',
   'A mask-maker on keeping a four-hundred-year-old craft alive on a river island.',
   E'Each mask begins with bamboo and clay and ends with a god''s face. The young ones are leaving the island now, and I fear who will shape these faces when I am gone...',
   '2025-04-07')
) as v(elder_name, title, description, transcript, date_recorded)
join public.elders e on e.name = v.elder_name
where not exists (
  select 1 from public.oral_histories o where o.title = v.title
);

-- ---------------------------------------------------------------------------
-- 4. Walking tours (author = curator; idempotent on slug)
-- ---------------------------------------------------------------------------
insert into public.walking_tours
  (title, slug, description, town_id, author_id, difficulty,
   distance_km, duration_minutes, heritage_score, is_featured)
select v.title, v.slug, v.description, t.id, '00000000-0000-0000-0000-000000000001'::uuid,
       v.difficulty, v.distance_km, v.duration_minutes, v.heritage_score, v.is_featured
from (values
  ('The Qutb Complex Walk','qutb-complex-walk',
   'A walk among the earliest monuments of Islamic Delhi, from the soaring Qutb Minar to the rustless Iron Pillar.',
   'delhi','easy',1.5,90,180,true),
  ('Sacred Ghats of Varanasi','varanasi-ghats-walk',
   'A dawn walk along the Ganga ghats, from the evening-aarti steps to the eternal cremation fires.',
   'varanasi','moderate',3.0,150,240,true),
  ('Royal Mysore Walk','royal-mysore-walk',
   'A stroll through the Wodeyar capital, from the illuminated palace to the hilltop Chamundeshwari temple.',
   'mysore','easy',2.5,120,160,false),
  ('Mamallapuram Shore Walk','mamallapuram-shore-walk',
   'A seaside circuit of Pallava rock-cut wonders, ending at the wave-washed Shore Temple.',
   'mahabalipuram','easy',2.0,110,170,true),
  ('Bhubaneswar Temple Trail','bhubaneswar-temple-trail',
   'A walk through the old Temple City, tracing Kalinga architecture from Lingaraja to Rajarani.',
   'bhubaneswar','moderate',3.5,160,150,false)
) as v(title, slug, description, town_slug, difficulty, distance_km, duration_minutes, heritage_score, is_featured)
join public.towns t on t.slug = v.town_slug
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- 5. Tour stops (guarded by tour + title; story_id linked where one exists)
-- ---------------------------------------------------------------------------
insert into public.tour_stops (tour_id, story_id, title, description, latitude, longitude, sequence_order, image_url)
select tr.id, s.id, v.title, v.description, v.lat, v.lng, v.seq, null
from (values
  -- Qutb Complex Walk
  ('qutb-complex-walk','Qutb Minar','The 73-metre victory tower begun in 1192, tallest brick minaret in the world.',28.5244,77.1855,1,'delhi-iron-pillar'),
  ('qutb-complex-walk','The Iron Pillar','A 4th-century Gupta pillar that has resisted rust for sixteen centuries.',28.5245,77.1853,2,'delhi-iron-pillar'),
  ('qutb-complex-walk','Alai Darwaza','The ornate 1311 gateway of red sandstone and white marble.',28.5240,77.1856,3,NULL),
  -- Varanasi Ghats Walk
  ('varanasi-ghats-walk','Dashashwamedh Ghat','The principal ghat, where the evening Ganga aarti is performed with fire and song.',25.3076,83.0104,1,NULL),
  ('varanasi-ghats-walk','Manikarnika Ghat','The great cremation ghat, where the funeral fires are said never to go out.',25.3109,83.0156,2,NULL),
  ('varanasi-ghats-walk','Kashi Vishwanath','The golden-spired temple to Shiva at the heart of the city.',25.3109,83.0107,3,NULL),
  -- Royal Mysore Walk
  ('royal-mysore-walk','Mysore Palace','The illuminated Amba Vilas Palace of the Wodeyar maharajas.',12.3052,76.6552,1,'mysore-illuminated-palace'),
  ('royal-mysore-walk','Devaraja Market','A bustling century-old market of flowers, fruit and sandalwood.',12.3110,76.6520,2,NULL),
  ('royal-mysore-walk','Chamundeshwari Temple','The hilltop shrine to the goddess who gives Mysore its name.',12.2724,76.6736,3,NULL),
  -- Mamallapuram Shore Walk
  ('mamallapuram-shore-walk','Arjuna''s Penance','A vast bas-relief carved across two boulders, among the largest in the world.',12.6168,80.1995,1,'mahabalipuram-seven-pagodas'),
  ('mamallapuram-shore-walk','Pancha Rathas','Five monolithic temple-chariots each carved from a single rock.',12.6093,80.1992,2,'mahabalipuram-seven-pagodas'),
  ('mamallapuram-shore-walk','Shore Temple','The granite seafront temple of the Pallavas, facing the Bay of Bengal.',12.6166,80.1990,3,'mahabalipuram-seven-pagodas'),
  -- Bhubaneswar Temple Trail
  ('bhubaneswar-temple-trail','Lingaraja Temple','The towering 11th-century masterwork of Kalinga architecture.',20.2386,85.8336,1,'bhubaneswar-lingaraja'),
  ('bhubaneswar-temple-trail','Mukteshwar Temple','A small 10th-century gem famed for its carved stone gateway arch.',20.2433,85.8389,2,'bhubaneswar-lingaraja'),
  ('bhubaneswar-temple-trail','Rajarani Temple','A temple of warm sandstone ringed by sculpted guardians of the directions.',20.2447,85.8419,3,'bhubaneswar-lingaraja')
) as v(tour_slug, title, description, lat, lng, seq, story_slug)
join public.walking_tours tr on tr.slug = v.tour_slug
left join public.stories s on s.slug = v.story_slug
where not exists (
  select 1 from public.tour_stops ts where ts.tour_id = tr.id and ts.title = v.title
);

-- ============================================================================
-- 6. Summary
-- ============================================================================
select 'stories'        as entity, count(*) as total from public.stories
union all select 'walking_tours',  count(*) from public.walking_tours
union all select 'tour_stops',     count(*) from public.tour_stops
union all select 'elders',         count(*) from public.elders
union all select 'oral_histories', count(*) from public.oral_histories;
-- ============================================================================
-- Done. Reload Tours, Elders and Story pages to see the new content.
-- ============================================================================
