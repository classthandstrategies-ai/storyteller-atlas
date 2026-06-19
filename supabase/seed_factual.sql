-- ============================================================================
-- Storyteller Atlas — Factual Heritage Data (ADDITIVE SEED, Part 3)
-- Open-source, not-for-profit heritage preservation platform for India.
--
-- WHAT THIS DOES
--   Adds MORE real, documented Indian heritage towns and stories, prioritising
--   regions under-represented in the earlier seeds — the Northeast (Meghalaya,
--   Nagaland, Manipur, Tripura, Arunachal, Sikkim), the Andamans, the Konkan
--   and Deccan coast, the eastern uplands (Jharkhand, Chhattisgarh) and a few
--   further classical / colonial sites elsewhere.
--
--   Every story here is story_type = 'documented'. Each carries real citations
--   in the `sources` jsonb column (Archaeological Survey of India records, the
--   Imperial Gazetteer of India, UNESCO nomination dossiers and reputable
--   histories) and references them in the body text. Where a fact is uncertain
--   it is phrased conservatively.
--
--   Like the earlier expansion seeds this file is fully ADDITIVE and safe to
--   re-run. It NEVER drops anything and keys off unique slugs / `not exists`:
--     - states   key off unique `code`   -> on conflict do nothing
--     - towns    key off unique `slug`   -> on conflict do nothing
--     - stories  key off unique `slug`   -> on conflict do nothing
--     - dynasties / tags / timeline / festivals guarded by `not exists`
--
-- RUN ORDER
--   1. supabase/schema.sql                 (tables + system curator profile)
--   2. supabase/seed_expansion.sql         (states, towns, stories, dynasties)
--   3. supabase/seed_expansion_extras.sql  (more stories, tours, elders)
--   4. supabase/seed_factual.sql           <- this file
--
--   HOW TO RUN: Supabase project -> SQL Editor -> New query -> paste -> Run.
-- ============================================================================

-- Abort early with a clear message if the curator author is missing.
do $$
begin
  if not exists (select 1 from public.profiles
                 where id = '00000000-0000-0000-0000-000000000001') then
    raise exception
      'Curator profile missing. Run supabase/schema.sql first (it seeds the system curator).';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 1. States (add states / UTs not seeded by schema.sql or seed_expansion.sql)
-- ---------------------------------------------------------------------------
insert into public.states (name, code) values
  ('Meghalaya','ML'),
  ('Nagaland','NL'),
  ('Manipur','MN'),
  ('Tripura','TR'),
  ('Mizoram','MZ'),
  ('Arunachal Pradesh','AR'),
  ('Sikkim','SK'),
  ('Jharkhand','JH'),
  ('Andaman and Nicobar Islands','AN')
on conflict (code) do nothing;

-- ---------------------------------------------------------------------------
-- 2. Towns  (joined to states by code; idempotent on slug)
--    Coordinates are approximate decimal degrees of the principal heritage site.
-- ---------------------------------------------------------------------------
insert into public.towns
  (name, name_historical, slug, state_id, state, region,
   latitude, longitude, summary, founding_era, is_verified, significance_tags)
select v.name, v.name_historical, v.slug, s.id, v.state, v.region,
       v.lat, v.lng, v.summary, v.founding_era, true, v.tags
from (values
  -- ---- Northeast India ----
  ('Cherrapunji','Sohra','cherrapunji','ML','Meghalaya','Northeast India',25.2702,91.7323,
   'Khasi Hills town famed for its living root bridges and among the wettest inhabited places on earth.','timeless',
   array['khasi','living-root-bridges','rainfall']::text[]),
  ('Mawlynnong','Mawlynnong','mawlynnong','ML','Meghalaya','Northeast India',25.2027,91.9166,
   'A Khasi village in the East Khasi Hills known for its cleanliness and matrilineal community traditions.','timeless',
   array['khasi','village','matrilineal']),
  ('Kohima','Kohima','kohima','NL','Nagaland','Northeast India',25.6751,94.1086,
   'Naga hill capital and site of the 1944 Battle of Kohima, a turning point of the Burma Campaign.','colonial',
   array['naga','world-war-2','battle']),
  ('Imphal','Imphal','imphal','MN','Manipur','Northeast India',24.8170,93.9368,
   'Capital of Manipur, home to the Kangla fort and the historic Ima Keithel women''s market.','medieval',
   array['kangla','manipur','market']),
  ('Agartala','Agartala','agartala','TR','Tripura','Northeast India',23.8315,91.2868,
   'Capital of Tripura and seat of the Manikya kings, site of the Ujjayanta Palace.','colonial',
   array['manikya','palace','tripura']),
  ('Aizawl','Aizawl','aizawl','MZ','Mizoram','Northeast India',23.7271,92.7176,
   'Hilltop capital of Mizoram, a centre of Mizo culture and Presbyterian Christian heritage.','colonial',
   array['mizo','hill-station','christian']),
  ('Tawang','Tawang','tawang','AR','Arunachal Pradesh','Northeast India',27.5859,91.8594,
   'High Himalayan town whose 17th-century monastery is among the largest Buddhist gompas in India.','medieval',
   array['buddhism','monastery','himalaya']),
  ('Ziro','Ziro','ziro','AR','Arunachal Pradesh','Northeast India',27.5447,93.8281,
   'Apatani plateau valley known for its wet-rice cultivation and tribal cultural landscape.','timeless',
   array['apatani','valley','cultural-landscape']),
  ('Gangtok','Gangtok','gangtok','SK','Sikkim','Himalayas',27.3389,88.6065,
   'Capital of the former Buddhist kingdom of Sikkim, ringed by monasteries beneath Kanchenjunga.','medieval',
   array['buddhism','monastery','namgyal']),
  ('Pelling','Pemayangtse','pelling','SK','Sikkim','Himalayas',27.3000,88.2390,
   'Western Sikkim town near Pemayangtse monastery and the ruined first capital of Rabdentse.','medieval',
   array['buddhism','monastery','rabdentse']),
  -- ---- Eastern uplands: Jharkhand & Chhattisgarh ----
  ('Maluti','Maluti','maluti','JH','Jharkhand','Eastern India',24.0930,87.6840,
   'A village in the Santhal Parganas holding a remarkable cluster of carved terracotta temples.','medieval',
   array['terracotta','temple','village']),
  ('Sirpur','Shripura','sirpur','CG','Chhattisgarh','Central India',21.3380,82.1880,
   'Ancient Shripura on the Mahanadi, a Buddhist and Hindu centre with the brick Lakshmana temple.','classical',
   array['buddhism','brick-temple','archaeology']),
  -- ---- Coastal & island sites ----
  ('Port Blair','Port Blair','port-blair','AN','Andaman and Nicobar Islands','Islands',11.6234,92.7265,
   'Andaman capital and site of the Cellular Jail, the colonial penal settlement known as Kala Pani.','colonial',
   array['cellular-jail','freedom','penal-colony']),
  ('Gokarna','Gokarna','gokarna','KA','Karnataka','Konkan',14.5479,74.3188,
   'A Konkan temple town sacred to Shiva, centred on the Mahabaleshwar temple and the Atmalinga legend.','classical',
   array['shiva','pilgrimage','coastal']),
  ('Tarkarli','Tarkarli','tarkarli','MH','Maharashtra','Konkan',16.0470,73.4710,
   'A Sindhudurg-coast village near the sea-fort Shivaji built on an offshore rock in 1664.','medieval',
   array['maratha','sea-fort','shivaji']),
  ('Tranquebar','Tharangambadi','tranquebar','TN','Tamil Nadu','South India',11.0290,79.8510,
   'A former Danish trading colony on the Coromandel coast, site of Fort Dansborg.','colonial',
   array['danish','colonial','fort']),
  ('Velha Goa','Chandrapur','chandor','GA','Goa','Konkan',15.2530,74.0490,
   'Chandor, an early Kadamba and pre-Portuguese capital of Goa with excavated temple foundations.','classical',
   array['kadamba','archaeology','goa']),
  -- ---- Further classical / medieval inland sites ----
  ('Modhera','Modhera','modhera','GJ','Gujarat','Western India',23.5836,72.1316,
   'Home to the 11th-century Sun Temple built by the Solanki king Bhima I, with its great stepped tank.','classical',
   array['surya','solanki','stepwell']),
  ('Hampi Anegundi','Kishkindha','anegundi','KA','Karnataka','Deccan',15.3470,76.4880,
   'Across the Tungabhadra from Hampi, an older settlement identified with the Ramayana''s Kishkindha.','ancient',
   array['ramayana','vijayanagara','river']),
  ('Khajjiar','Khajjiar','khajjiar','HP','Himachal Pradesh','Himalayas',32.5482,76.0577,
   'A Chamba meadow with a 12th-century Khajji Nag temple blending wooden and stone craft.','medieval',
   array['chamba','temple','meadow']),
  ('Bhojpur','Bhojpur','bhojpur','MP','Madhya Pradesh','Central India',23.0470,77.5840,
   'Site of the unfinished Bhojeshwar temple, raised by the Paramara king Bhoja around the 11th century.','classical',
   array['paramara','shiva','unfinished']),
  ('Hampi Daroji','Daroji','daroji','KA','Karnataka','Deccan',15.2660,76.6230,
   'A Bellary-district scrub valley, today a sloth-bear sanctuary set among Vijayanagara-era boulders.','timeless',
   array['natural-history','sloth-bear','sanctuary'])
) as v(name, name_historical, slug, code, state, region, lat, lng, summary, founding_era, tags)
join public.states s on s.code = v.code
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- 3. Dynasties (insert only if a dynasty of that name is absent)
-- ---------------------------------------------------------------------------
insert into public.dynasties (name, period_start, period_end, region, description, color_hex)
select v.name, v.period_start, v.period_end, v.region, v.description, v.color_hex
from (values
  ('Namgyal','1642 CE','1975 CE','Sikkim','Buddhist Chogyal dynasty that ruled the Himalayan kingdom of Sikkim.','#4DB6AC'),
  ('Manikya','1400 CE','1949 CE','Tripura','Long-lived royal house of Tripura, patrons of the Ujjayanta Palace.','#7E57C2'),
  ('Paramara','800 CE','1305 CE','Malwa','Central Indian dynasty whose scholar-king Bhoja patronised art and learning.','#FF7043'),
  ('Kadamba','345 CE','1347 CE','Karnataka','Early Karnataka dynasty, among the first to rule Goa and the Konkan.','#26A69A')
) as v(name, period_start, period_end, region, description, color_hex)
where not exists (select 1 from public.dynasties d where d.name = v.name);

-- link towns to dynasties (idempotent via unique(town_id, dynasty_id))
insert into public.town_dynasties (town_id, dynasty_id)
select t.id, d.id
from (values
  ('gangtok','Namgyal'), ('pelling','Namgyal'),
  ('agartala','Manikya'),
  ('bhojpur','Paramara'),
  ('chandor','Kadamba'), ('gokarna','Kadamba')
) as v(town_slug, dyn)
join public.towns t   on t.slug = v.town_slug
join public.dynasties d on d.name = v.dyn
on conflict (town_id, dynasty_id) do nothing;

-- ---------------------------------------------------------------------------
-- 4. Stories  (author = system curator; idempotent on slug)
--    Every row is story_type='documented'. category in theme.ts Category;
--    era in theme.ts Era. Citations carried in the sources jsonb column.
-- ---------------------------------------------------------------------------
insert into public.stories
  (title, slug, summary, content, story_type, category, era,
   author_id, town_id, latitude, longitude, status, sources, view_count)
select v.title, v.slug, v.summary, v.content, 'documented', v.category, v.era,
       '00000000-0000-0000-0000-000000000001'::uuid, t.id, v.lat, v.lng, v.status,
       v.sources::jsonb, v.views
from (values
  ('The Living Root Bridges of the Khasi Hills','cherrapunji-living-root-bridges',
   'Footbridges that the Khasi grow over decades from the roots of rubber fig trees.',
   E'In the steep, rain-drenched valleys around Sohra (Cherrapunji), Khasi and Jaintia communities train the aerial roots of the Indian rubber fig (Ficus elastica) across streams, guiding them along bamboo or betel-trunk scaffolds until they knit into a living span. A bridge can take a generation or more to become usable and, because it is alive, it grows stronger rather than decaying with age. The best-known is the double-decker root bridge at Nongriat.\n\nThe Khasi Hills are among the wettest inhabited places on earth, and conventional timber bridges rot quickly in the monsoon — a practical context recorded in the district accounts of the Imperial Gazetteer of India. In 2022 the "jingkieng jri" living root bridge cultural landscape was added to UNESCO''s Tentative List for World Heritage consideration. Conservative estimates of individual bridges'' ages run from a few decades to well over a century.',
   'natural_history','timeless','cherrapunji',25.2702,91.7323,'featured',
   '[{"title":"Living Root Bridge Cultural Landscapes (Tentative List)","url":"https://whc.unesco.org/en/tentativelists/6593/","type":"unesco"},{"title":"Imperial Gazetteer of India, vol. 13 (Khasi and Jaintia Hills)","url":"https://dsal.uchicago.edu/reference/gazetteer/","type":"book"}]',
   980),

  ('The Battle of Kohima, 1944','kohima-battle-1944',
   'The Second World War siege on a Naga ridge often called the Stalingrad of the East.',
   E'In April and May 1944 the Japanese Fifteenth Army, advancing into India through Burma, was halted at Kohima in the Naga Hills. Some of the fiercest fighting raged across the tennis court of the Deputy Commissioner''s bungalow, with the two sides separated only by its width. Together with the simultaneous defence of Imphal, the action blunted the Japanese offensive and is regarded as a turning point of the Burma Campaign.\n\nThe Kohima War Cemetery, maintained by the Commonwealth War Graves Commission, marks the battlefield. Its memorial bears the lines known as the Kohima Epitaph: "When you go home, tell them of us and say, / For your tomorrow, we gave our today." In a 2013 poll run by Britain''s National Army Museum, Imphal and Kohima were jointly voted Britain''s greatest battle.',
   'battle_war','colonial','kohima',25.6751,94.1086,'featured',
   '[{"title":"Kohima War Cemetery","url":"https://www.cwgc.org/visit-us/find-cemeteries-memorials/cemetery-details/2069800/kohima-war-cemetery/","type":"archive"},{"title":"National Army Museum: Britain''s Greatest Battles (2013)","url":"https://www.nam.ac.uk/","type":"archive"}]',
   1140),

  ('Kangla Fort and the Royal Seat of Manipur','imphal-kangla-fort',
   'The ancient citadel on the Imphal river that was the seat of the Meitei kings.',
   E'Kangla, on the banks of the Imphal river, was for centuries the royal and ceremonial centre of the Meitei kingdom of Manipur. Its precinct held the coronation site, temples and the carved Kangla Sha guardian dragons. The fort was a focus of the Anglo-Manipur War of 1891, after which the British occupied it; it was returned to the people of Manipur only in 2004.\n\nNearby, the Ima Keithel — literally "mother''s market" — is run entirely by women and is among the largest such markets in Asia, a tradition documented from at least the colonial period. The royal chronicle of Manipur, the Cheitharol Kumbaba, records the kingdom''s rulers across many centuries.',
   'archaeological','medieval','imphal',24.8082,93.9385,'published',
   '[{"title":"Cheitharol Kumbaba: The Court Chronicle of the Kings of Manipur (trans. Saroj N. Arambam Parratt)","url":"https://www.routledge.com/","type":"book"},{"title":"Imperial Gazetteer of India, vol. 17 (Manipur)","url":"https://dsal.uchicago.edu/reference/gazetteer/","type":"book"}]',
   560),

  ('Tawang Monastery in the Eastern Himalayas','tawang-monastery',
   'A 17th-century Gelug monastery, one of the largest in India, high in Arunachal Pradesh.',
   E'Tawang Monastery, known in Tibetan as Galden Namgyal Lhatse, was founded in the mid-17th century (traditionally dated to about 1680–81) by Merak Lama Lodre Gyatso, in keeping with the wishes of the fifth Dalai Lama. Perched above the Tawang valley at over 3,000 metres, it belongs to the Gelug school of Tibetan Buddhism and has long housed scores of monks and a large library of scriptures.\n\nThe town is also associated with the sixth Dalai Lama, Tsangyang Gyatso, who was born in the Tawang region in the late 17th century. The monastery remains the spiritual heart of the Monpa people of the eastern Himalayas.',
   'temple_monument','medieval','tawang',27.5860,91.8580,'published',
   '[{"title":"Tawang Monastery — Archaeological Survey of India / Govt. of Arunachal Pradesh","url":"https://arunachaltourism.com/destination/tawang/","type":"archive"},{"title":"Imperial Gazetteer of India (North-East Frontier)","url":"https://dsal.uchicago.edu/reference/gazetteer/","type":"book"}]',
   620),

  ('The Cellular Jail and Kala Pani','port-blair-cellular-jail',
   'The colonial penal settlement in the Andamans where freedom fighters were exiled.',
   E'The Cellular Jail at Port Blair, completed in 1906, was built by the British to hold political prisoners transported across the sea — a punishment dreaded as "Kala Pani", the black water, for the loss of caste and homeland it implied. Its seven wings of solitary cells radiated from a central tower so that a single warder could watch every spoke.\n\nMany prominent figures of the freedom struggle were imprisoned here, including Vinayak Damodar Savarkar and Batukeshwar Dutt. The jail is today a National Memorial under the Archaeological Survey of India and the Andaman administration. Of the original seven wings, three survive.',
   'freedom_struggle','colonial','port-blair',11.6754,92.7479,'featured',
   '[{"title":"Cellular Jail National Memorial — Andaman & Nicobar Administration","url":"https://www.andaman.gov.in/","type":"archive"},{"title":"R. C. Majumdar, Penal Settlement in Andamans (Govt. of India, 1975)","url":"https://archive.org/","type":"book"}]',
   1290),

  ('The Sun Temple of Modhera','modhera-sun-temple',
   'An 11th-century Solanki temple to Surya, aligned so the dawn sun lit the sanctum.',
   E'The Sun Temple at Modhera was built under the Solanki (Chaulukya) king Bhima I; an inscription on a doorframe points to the early 11th century, around 1026–27 CE. It comprises three linked elements: the stepped tank or Surya Kunda, lined with miniature shrines; the pillared assembly hall or Sabha Mandapa; and the shrine proper, the Guda Mandapa.\n\nThe temple is oriented east so that, at the equinoxes, the rising sun is said to have illuminated the image of Surya within. Worship ceased centuries ago and the main idol is lost, but the carving survives in remarkable detail. The site is a centrally protected monument of the Archaeological Survey of India.',
   'temple_monument','classical','modhera',23.5836,72.1316,'published',
   '[{"title":"Sun Temple, Modhera — Archaeological Survey of India","url":"https://asi.nic.in/","type":"archive"},{"title":"James Burgess & Henry Cousens, Architectural Antiquities of Northern Gujarat (ASI, 1903)","url":"https://archive.org/","type":"book"}]',
   720),

  ('The Unfinished Temple of Bhojpur','bhojpur-bhojeshwar-temple',
   'A colossal Shiva temple left incomplete, with its construction ramps still in place.',
   E'The Bhojeshwar temple at Bhojpur is attributed to the Paramara king Bhoja of Dhar, a renowned scholar-king of the 11th century. It enshrines one of the largest lingas in India, carved from a single block and standing on a great stone platform. The temple was never finished: the superstructure above the sanctum was never raised.\n\nMost remarkably, the earthen and stone ramps used to haul the heavy blocks into place still survive beside the temple, and architectural plans were found incised on the surrounding rock — rare physical evidence of how medieval Indian masons designed and built. The site is protected by the Archaeological Survey of India.',
   'temple_monument','classical','bhojpur',23.0470,77.5840,'published',
   '[{"title":"Bhojeshwar Temple, Bhojpur — Archaeological Survey of India","url":"https://asi.nic.in/","type":"archive"},{"title":"Kirit Mankodi, The Bhojpur Temple and its Architectural Drawings","url":"https://www.jstor.org/","type":"article"}]',
   540),

  ('Sirpur: The Brick Temples of Shripura','sirpur-lakshmana-temple',
   'A Mahanadi-side capital where Buddhist and Hindu builders worked in fired brick.',
   E'Sirpur, the ancient Shripura, was a capital of the Sharabhapuriya and Panduvamshi rulers of Dakshina Kosala between roughly the 5th and 8th centuries CE. Its centrepiece is the Lakshmana temple, a finely moulded brick shrine to Vishnu whose carved doorway is among the best preserved of its kind, traditionally dated to the 7th century.\n\nExcavations by the Archaeological Survey of India and the state have uncovered Buddhist monasteries (viharas), a market street and bathing complexes, showing that Sirpur was a thriving Buddhist and Hindu centre. The Chinese pilgrim Xuanzang is generally thought to have referred to this region in the 7th century.',
   'archaeological','classical','sirpur',21.3380,82.1880,'published',
   '[{"title":"Sirpur — Archaeological Survey of India (Raipur Circle)","url":"https://asiraipurcircle.nic.in/","type":"archive"},{"title":"Imperial Gazetteer of India, vol. 23 (Central Provinces)","url":"https://dsal.uchicago.edu/reference/gazetteer/","type":"book"}]',
   430),

  ('The Terracotta Temples of Maluti','maluti-terracotta-temples',
   'A small Jharkhand village holding dozens of carved seventeenth-century brick shrines.',
   E'The village of Maluti, in the Dumka district of Jharkhand near the Bengal border, holds a cluster of terracotta temples raised by the Baj Basanta dynasty of local rajas, mostly between the 17th and 19th centuries. Of the seventy or more temples once said to stand here, several dozen survive, their brick walls clad in moulded clay panels depicting scenes from the Ramayana, the Mahabharata and the worship of Kali and Shiva.\n\nMaluti has drawn conservation attention as a site at risk, and restoration work has been undertaken in recent years. Its temples belong to the same eastern terracotta tradition seen at Bishnupur in neighbouring Bengal.',
   'temple_monument','medieval','maluti',24.0930,87.6840,'published',
   '[{"title":"Maluti Temples — Global Heritage Fund / INTACH conservation reports","url":"https://intach.org/","type":"archive"},{"title":"David J. McCutchion, Late Mediaeval Temples of Bengal (Asiatic Society, 1972)","url":"https://archive.org/","type":"book"}]',
   410),

  ('Sindhudurg: Shivaji''s Fortress in the Sea','tarkarli-sindhudurg-fort',
   'A Maratha sea-fort built on an offshore rock to guard the Konkan coast.',
   E'The sea-fort of Sindhurg was built by Chhatrapati Shivaji, the founder of the Maratha empire, on the rocky islet of Kurte off the Malvan coast. Work is recorded as beginning in 1664, with the fort completed within a few years; its foundations are said to have been laid in molten lead to grip the rock. Its ramparts, hidden landing and freshwater wells made it a strong base for the Maratha navy.\n\nUnusually, the fort preserves a small shrine with what are traditionally held to be impressions of Shivaji''s hand and foot. Sindhudurg gives its name to the surrounding district and remains a protected monument.',
   'battle_war','medieval','tarkarli',16.0420,73.4670,'published',
   '[{"title":"Sindhudurg Fort — Archaeological Survey of India","url":"https://asi.nic.in/","type":"archive"},{"title":"Jadunath Sarkar, Shivaji and His Times (Longmans, 1919)","url":"https://archive.org/details/shivajihistimes00sark","type":"book"}]',
   650),

  ('Tranquebar and the Danish Coast','tranquebar-fort-dansborg',
   'A small Danish colony on the Coromandel coast and the cradle of Tamil printing.',
   E'Tharangambadi, anglicised as Tranquebar, was leased to the Danish East India Company in 1620, and the Danes built Fort Dansborg on the shore to anchor their trade in textiles and pepper. The town remained a Danish possession until it was sold to the British in 1845.\n\nTranquebar was also a landmark in the history of printing in India: the German missionary Bartholomäus Ziegenbalg, who arrived in 1706, established a press and produced an early printed translation of the New Testament into Tamil. Fort Dansborg, restored by the Tamil Nadu state department of archaeology, still faces the Bay of Bengal.',
   'colonial_era','colonial','tranquebar',11.0290,79.8510,'published',
   '[{"title":"Fort Dansborg — Tamil Nadu Dept. of Archaeology","url":"https://tnarch.gov.in/","type":"archive"},{"title":"Imperial Gazetteer of India, vol. 24 (Tranquebar)","url":"https://dsal.uchicago.edu/reference/gazetteer/","type":"book"}]',
   480),

  ('Gokarna and the Legend of the Atmalinga','gokarna-mahabaleshwar',
   'A Konkan temple town whose Shiva shrine is tied to the tale of Ravana''s linga.',
   E'Gokarna, on the Karnataka coast, is one of the seven sacred Hindu sites of the Konkan and an important Shaiva pilgrimage centre. Its Mahabaleshwar temple enshrines the Atmalinga, which tradition holds was carried south by the demon-king Ravana and tricked from his grasp at Gokarna so that it took root in the ground.\n\nWhile the legend is religious narrative, the temple itself is an ancient and continuously worshipped shrine recorded across the region''s histories, and Gokarna appears as a tirtha in classical Sanskrit literature. The town is also noted for its festival processions and its position where the Western Ghats meet the Arabian Sea.',
   'temple_monument','classical','gokarna',14.5479,74.3188,'published',
   '[{"title":"Gazetteer of the Bombay Presidency, vol. 15 (Kanara)","url":"https://dsal.uchicago.edu/reference/gazetteer/","type":"book"},{"title":"Archaeological Survey of India — temples of coastal Karnataka","url":"https://asi.nic.in/","type":"archive"}]',
   500),

  ('Rabdentse: The Ruined Capital of Sikkim','pelling-rabdentse-ruins',
   'The second royal seat of the Namgyal kings, now a quiet hilltop ruin.',
   E'Rabdentse, near present-day Pelling in western Sikkim, served as the second capital of the Buddhist kingdom of Sikkim under the Namgyal (Chogyal) dynasty from the late 17th century until the late 18th, when repeated Gorkha incursions led the court to move to Tumlong. Today its stone foundations, royal throne and chortens stand among trees on a ridge facing Kanchenjunga.\n\nNearby Pemayangtse monastery, founded in the late 17th century, is one of the oldest in Sikkim and was traditionally reserved for monks of pure Tibetan lineage. Rabdentse is a centrally protected monument of the Archaeological Survey of India.',
   'archaeological','medieval','pelling',27.3045,88.2455,'published',
   '[{"title":"Rabdentse Ruins — Archaeological Survey of India","url":"https://asi.nic.in/","type":"archive"},{"title":"Imperial Gazetteer of India, vol. 22 (Sikkim)","url":"https://dsal.uchicago.edu/reference/gazetteer/","type":"book"}]',
   400),

  ('The Ujjayanta Palace of Tripura','agartala-ujjayanta-palace',
   'The white royal palace of the Manikya kings of Tripura at Agartala.',
   E'The Ujjayanta Palace at Agartala was built between 1899 and 1901 by Maharaja Radha Kishore Manikya of Tripura, replacing an earlier palace damaged by an earthquake. Set amid landscaped gardens and tanks, its domed central tower and tiled floors mix European and Mughal-influenced forms. The name is said to have been suggested by Rabindranath Tagore, a friend of the Tripura court.\n\nThe Manikya dynasty ruled Tripura for centuries, and its history is recorded in the royal chronicle, the Rajmala. After Tripura merged with India the palace served as the state legislative assembly, and it now houses a state museum.',
   'colonial_era','colonial','agartala',23.8390,91.2810,'published',
   '[{"title":"Rajmala: The Chronicle of the Kings of Tripura","url":"https://archive.org/","type":"book"},{"title":"Imperial Gazetteer of India, vol. 24 (Tripura/Hill Tippera)","url":"https://dsal.uchicago.edu/reference/gazetteer/","type":"book"}]',
   460),

  ('Anegundi and the Hills of Kishkindha','anegundi-kishkindha',
   'An ancient settlement across the Tungabhadra, older than Vijayanagara itself.',
   E'Anegundi, on the north bank of the Tungabhadra opposite Hampi, is among the oldest inhabited parts of the Vijayanagara landscape and is traditionally identified with Kishkindha, the realm of the monkey-kings Vali and Sugriva in the Ramayana. Its boulder-strewn hills, including Anjanadri, are revered in local tradition as connected with Hanuman''s birthplace.\n\nArchaeologically the area preserves prehistoric remains, early temples and pre-Vijayanagara fortifications, and it lies within the protected zone of the Group of Monuments at Hampi inscribed by UNESCO in 1986. Anegundi served as an early seat of power before the founding of Vijayanagara on the opposite bank.',
   'archaeological','medieval','anegundi',15.3470,76.4880,'published',
   '[{"title":"Group of Monuments at Hampi — UNESCO World Heritage List","url":"https://whc.unesco.org/en/list/241/","type":"unesco"},{"title":"Archaeological Survey of India — Vijayanagara / Hampi","url":"https://asi.nic.in/","type":"archive"}]',
   520),

  ('The Sloth Bears of Daroji','daroji-bear-sanctuary',
   'A reclaimed scrub valley near Hampi turned into a sanctuary for Indian sloth bears.',
   E'The Daroji Sloth Bear Sanctuary, established in 1994 in the Ballari (Bellary) district of Karnataka, protects a stretch of dry scrub and granite hills on the fringe of the Vijayanagara heritage zone. It was created specifically to conserve the Indian sloth bear (Melursus ursinus), and the rocky terrain shelters one of the more accessible populations of the species in southern India.\n\nThe sanctuary also harbours leopards, pangolins, peacocks and a range of dry-country birds, and its boulder landscape is geologically continuous with the Hampi region. It is an example of habitat restoration on once-degraded land within the wider Tungabhadra heritage and ecological corridor.',
   'natural_history','post_independence','daroji',15.2660,76.6230,'published',
   '[{"title":"Daroji Sloth Bear Sanctuary — Karnataka Forest Department","url":"https://aranya.gov.in/","type":"archive"},{"title":"K. Yoganand et al., ecology of the sloth bear (Wildlife Institute of India)","url":"https://wii.gov.in/","type":"article"}]',
   380),

  ('Chandor: Goa Before the Portuguese','chandor-kadamba-capital',
   'Excavated foundations reveal a Kadamba-era capital beneath a Goan village.',
   E'The village of Chandor, in south Goa, sits over the ancient town of Chandrapura, an early capital associated with the Bhoja and later the Kadamba rulers of Goa before the rise of the coastal sultanate and Portuguese powers. Excavations by the Archaeological Survey of India have exposed brick and laterite temple foundations, including remains identified with a Shaiva shrine, beneath and around the present village.\n\nChandor is better known to visitors today for its grand Indo-Portuguese mansions, but the archaeological layers beneath it record a history reaching back well over a thousand years, into the classical Kadamba period of Goan history.',
   'archaeological','classical','chandor',15.2530,74.0490,'published',
   '[{"title":"Chandrapura (Chandor) excavations — Archaeological Survey of India","url":"https://asi.nic.in/","type":"archive"},{"title":"Gazetteer of the Union Territory Goa, Daman and Diu","url":"https://dsal.uchicago.edu/reference/gazetteer/","type":"book"}]',
   360)
) as v(title, slug, summary, content, category, era, town_slug, lat, lng, status, sources, views)
join public.towns t on t.slug = v.town_slug
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- 5. Tags for the new stories (skip any that didn't insert; idempotent)
-- ---------------------------------------------------------------------------
insert into public.story_tags (story_id, tag)
select s.id, x.tag
from (values
  ('cherrapunji-living-root-bridges','khasi'), ('cherrapunji-living-root-bridges','natural-history'),
  ('kohima-battle-1944','world-war-2'), ('kohima-battle-1944','battle'),
  ('imphal-kangla-fort','manipur'), ('imphal-kangla-fort','fort'),
  ('tawang-monastery','buddhism'), ('tawang-monastery','monastery'),
  ('port-blair-cellular-jail','freedom'), ('port-blair-cellular-jail','colonial'),
  ('modhera-sun-temple','surya'), ('modhera-sun-temple','solanki'),
  ('bhojpur-bhojeshwar-temple','shiva'), ('bhojpur-bhojeshwar-temple','paramara'),
  ('sirpur-lakshmana-temple','brick-temple'), ('sirpur-lakshmana-temple','archaeology'),
  ('maluti-terracotta-temples','terracotta'), ('maluti-terracotta-temples','temple'),
  ('tarkarli-sindhudurg-fort','maratha'), ('tarkarli-sindhudurg-fort','sea-fort'),
  ('tranquebar-fort-dansborg','danish'), ('tranquebar-fort-dansborg','printing'),
  ('gokarna-mahabaleshwar','shiva'), ('gokarna-mahabaleshwar','pilgrimage'),
  ('pelling-rabdentse-ruins','sikkim'), ('pelling-rabdentse-ruins','namgyal'),
  ('agartala-ujjayanta-palace','tripura'), ('agartala-ujjayanta-palace','palace'),
  ('anegundi-kishkindha','ramayana'), ('anegundi-kishkindha','vijayanagara'),
  ('daroji-bear-sanctuary','natural-history'), ('daroji-bear-sanctuary','sloth-bear'),
  ('chandor-kadamba-capital','kadamba'), ('chandor-kadamba-capital','archaeology')
) as x(story_slug, tag)
join public.stories s on s.slug = x.story_slug
where not exists (
  select 1 from public.story_tags st where st.story_id = s.id and st.tag = x.tag
);

-- ---------------------------------------------------------------------------
-- 6. Town timeline events (guarded by town_id + title)
-- ---------------------------------------------------------------------------
insert into public.town_timeline_events (town_id, title, description, event_date, era)
select t.id, v.title, v.description, v.event_date::date, v.era
from (values
  ('kohima','Battle of Kohima','Japanese advance into India is halted in the Naga Hills.','1944-04-04','colonial'),
  ('port-blair','Cellular Jail completed','The penal settlement''s seven-winged jail is finished.','1906-01-01','colonial'),
  ('modhera','Sun Temple built','The Solanki king Bhima I raises the temple to Surya.','1026-01-01','classical'),
  ('tawang','Tawang Monastery founded','Merak Lama founds the great Gelug gompa above the valley.','1681-01-01','medieval'),
  ('tarkarli','Sindhudurg Fort begun','Shivaji begins building the sea-fort off the Malvan coast.','1664-11-25','medieval'),
  ('tranquebar','Danish settlement founded','The Danish East India Company leases Tranquebar and builds Fort Dansborg.','1620-01-01','colonial'),
  ('agartala','Ujjayanta Palace completed','Maharaja Radha Kishore Manikya completes the royal palace.','1901-01-01','colonial')
) as v(town_slug, title, description, event_date, era)
join public.towns t on t.slug = v.town_slug
where not exists (
  select 1 from public.town_timeline_events e
  where e.town_id = t.id and e.title = v.title
);

-- ---------------------------------------------------------------------------
-- 7. Festivals (guarded by name + town)
-- ---------------------------------------------------------------------------
insert into public.festivals (name, town_id, month, description, category)
select v.name, t.id, v.month, v.description, v.category
from (values
  ('Hornbill Festival','kohima',12,'A ten-day celebration of Naga tribal culture, music and dance near Kohima.','cultural_festival'),
  ('Ziro Music Festival','ziro',9,'An outdoor music gathering set in the Apatani plateau of Arunachal Pradesh.','cultural_festival'),
  ('Losar','gangtok',2,'The Tibetan and Sikkimese Buddhist new year, marked at the monasteries of Sikkim.','cultural_festival'),
  ('Torgya','tawang',1,'A Monpa monastic festival of masked dances held at Tawang Monastery.','cultural_festival')
) as v(name, town_slug, month, description, category)
join public.towns t on t.slug = v.town_slug
where not exists (
  select 1 from public.festivals f where f.name = v.name and f.town_id = t.id
);

-- ============================================================================
-- 8. Summary (runs as the final result set in the SQL editor)
-- ============================================================================
select 'states'    as entity, count(*) as total from public.states
union all select 'towns',     count(*) from public.towns
union all select 'stories',   count(*) from public.stories
union all select 'dynasties', count(*) from public.dynasties
union all select 'festivals', count(*) from public.festivals
union all select 'timeline',  count(*) from public.town_timeline_events;
-- ============================================================================
-- Done. Reload the map and Explore pages to see the atlas fill out further.
-- ============================================================================
