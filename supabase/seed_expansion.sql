-- ============================================================================
-- Storyteller Atlas — Heritage Data Expansion (ADDITIVE SEED)
-- Open-source, not-for-profit heritage preservation platform for India.
--
-- WHAT THIS DOES
--   Layers a large set of REAL Indian heritage towns (with accurate
--   coordinates) and sourced stories on top of whatever is already in the DB.
--   It NEVER drops anything and is safe to run repeatedly:
--     - states  key off unique `code`            -> on conflict do nothing
--     - towns   key off unique `slug`            -> on conflict do nothing
--     - stories key off unique `slug`            -> on conflict do nothing
--     - dynasties / festivals / timeline guarded -> insert only if absent
--
-- PREREQUISITE
--   Run `supabase/schema.sql` first. That creates the tables AND the system
--   curator profile (id 00000000-0000-0000-0000-000000000001) used here as the
--   author of every seeded story.
--
-- HOW TO RUN
--   Supabase project -> SQL Editor -> New query -> paste this file -> Run.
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
-- 1. States (the original schema seeded 7; add the rest of India)
-- ---------------------------------------------------------------------------
insert into public.states (name, code) values
  ('Delhi','DL'),
  ('Odisha','OD'),
  ('Bihar','BR'),
  ('Gujarat','GJ'),
  ('Punjab','PB'),
  ('Telangana','TG'),
  ('Andhra Pradesh','AP'),
  ('Kerala','KL'),
  ('Jammu and Kashmir','JK'),
  ('Ladakh','LA'),
  ('Himachal Pradesh','HP'),
  ('Uttarakhand','UK'),
  ('Assam','AS'),
  ('Goa','GA'),
  ('Haryana','HR'),
  ('Chhattisgarh','CG')
on conflict (code) do nothing;

-- ---------------------------------------------------------------------------
-- 2. Towns  (joined to states by code; idempotent on slug)
-- ---------------------------------------------------------------------------
insert into public.towns
  (name, name_historical, slug, state_id, state, region,
   latitude, longitude, summary, founding_era, is_verified, significance_tags)
select v.name, v.name_historical, v.slug, s.id, v.state, v.region,
       v.lat, v.lng, v.summary, v.founding_era, true, v.tags
from (values
  -- ---- North India: Delhi & Uttar Pradesh ----
  ('Delhi','Indraprastha','delhi','DL','Delhi','North India',28.6139,77.2090,
   'A city of seven historic capitals, from the Tomar Rajputs and Delhi Sultanate to the Mughals and the British Raj.','medieval',
   array['capital','sultanate','mughal']::text[]),
  ('Agra','Agrabana','agra','UP','Uttar Pradesh','North India',27.1767,78.0081,
   'Mughal imperial capital on the Yamuna, home to the Taj Mahal, Agra Fort and Itmad-ud-Daulah.','mughal',
   array['unesco','mughal','tomb']),
  ('Fatehpur Sikri','Vijaypur Sikri','fatehpur-sikri','UP','Uttar Pradesh','North India',27.0937,77.6610,
   'Akbar''s short-lived planned capital of red sandstone, crowned by the towering Buland Darwaza.','mughal',
   array['unesco','mughal','akbar']),
  ('Mathura','Madhura','mathura','UP','Uttar Pradesh','North India',27.4924,77.6737,
   'Birthplace of Krishna and an ancient centre of art that gave its name to the Mathura school of sculpture.','ancient',
   array['krishna','pilgrimage','sculpture']),
  ('Ayodhya','Saketa','ayodhya','UP','Uttar Pradesh','North India',26.7990,82.2040,
   'Ancient city on the Sarayu, revered as the birthplace of Rama in the Ramayana.','ancient',
   array['rama','pilgrimage','ramayana']),
  ('Sarnath','Isipatana','sarnath','UP','Uttar Pradesh','North India',25.3811,83.0244,
   'Where the Buddha preached his first sermon; the Lion Capital found here became India''s national emblem.','classical',
   array['buddhism','ashoka','archaeology']),
  ('Kushinagar','Kushavati','kushinagar','UP','Uttar Pradesh','North India',26.7406,83.8884,
   'The place of the Buddha''s parinirvana, marked by a great reclining statue and ancient stupas.','ancient',
   array['buddhism','pilgrimage','stupa']),
  ('Prayagraj','Prayaga','prayagraj','UP','Uttar Pradesh','North India',25.4358,81.8463,
   'At the Triveni Sangam of the Ganga, Yamuna and mythical Saraswati, host of the world''s largest Kumbh Mela.','ancient',
   array['kumbh','sangam','pilgrimage']),
  ('Lucknow','Lakhnau','lucknow','UP','Uttar Pradesh','North India',26.8467,80.9462,
   'Capital of the Nawabs of Awadh, famed for Bara Imambara, chikankari embroidery and the 1857 siege.','colonial',
   array['nawab','awadh','1857']),
  ('Jhansi','Balwantnagar','jhansi','UP','Uttar Pradesh','North India',25.4484,78.5685,
   'Fortress city remembered for Rani Lakshmibai''s defiance in the Revolt of 1857.','colonial',
   array['fort','1857','freedom']),
  -- ---- Rajasthan ----
  ('Udaipur','Udayapura','udaipur','RJ','Rajasthan','Rajasthan',24.5854,73.7125,
   'The City of Lakes, capital of Mewar, with the sprawling City Palace rising above Lake Pichola.','medieval',
   array['mewar','palace','lakes']),
  ('Jodhpur','Marwar','jodhpur','RJ','Rajasthan','Rajasthan',26.2389,73.0243,
   'The Blue City of Marwar, dominated by the cliff-top Mehrangarh Fort.','medieval',
   array['fort','marwar','rathore']),
  ('Jaisalmer','Jaisalmer','jaisalmer','RJ','Rajasthan','Rajasthan',26.9157,70.9083,
   'A golden sandstone fort-city in the Thar Desert, once a key Silk Road caravan stop.','medieval',
   array['fort','desert','trade']),
  ('Bikaner','Bikaner','bikaner','RJ','Rajasthan','Rajasthan',28.0229,73.3119,
   'Desert kingdom of the Rathores, known for Junagarh Fort and richly painted havelis.','medieval',
   array['fort','rathore','desert']),
  ('Chittorgarh','Chitrakuta','chittorgarh','RJ','Rajasthan','Rajasthan',24.8887,74.6269,
   'India''s largest fort and the proud heart of Mewar, scene of three legendary jauhars.','medieval',
   array['fort','mewar','jauhar']),
  ('Pushkar','Pushkara','pushkar','RJ','Rajasthan','Rajasthan',26.4899,74.5511,
   'Sacred lake town with one of the few temples dedicated to Brahma and a celebrated camel fair.','ancient',
   array['brahma','pilgrimage','fair']),
  ('Mount Abu','Arbuda','mount-abu','RJ','Rajasthan','Rajasthan',24.5926,72.7156,
   'Rajasthan''s only hill station, home to the exquisitely carved Dilwara Jain temples.','medieval',
   array['jain','dilwara','hill-station']),
  -- ---- Uttarakhand & the Himalayas ----
  ('Haridwar','Mayapuri','haridwar','UK','Uttarakhand','Himalayas',29.9457,78.1642,
   'A gateway to the Himalayas where the Ganga enters the plains; a major Kumbh Mela site.','ancient',
   array['ganga','kumbh','pilgrimage']),
  ('Rishikesh','Hrishikesh','rishikesh','UK','Uttarakhand','Himalayas',30.0869,78.2676,
   'Riverside town of ashrams and rope bridges, long a centre of yoga and meditation.','ancient',
   array['ganga','yoga','ashram']),
  ('Kedarnath','Kedar','kedarnath','UK','Uttarakhand','Himalayas',30.7352,79.0669,
   'A high Himalayan shrine to Shiva, one of the twelve jyotirlingas and a Char Dham pilgrimage.','ancient',
   array['shiva','jyotirlinga','char-dham']),
  ('Badrinath','Badari','badrinath','UK','Uttarakhand','Himalayas',30.7433,79.4938,
   'A Vishnu shrine in the Garhwal Himalayas, holiest of the Char Dham pilgrimage circuit.','ancient',
   array['vishnu','char-dham','pilgrimage']),
  ('Shimla','Shyamala','shimla','HP','Himachal Pradesh','Himalayas',31.1048,77.1734,
   'The summer capital of British India, its ridge lined with colonial-era architecture.','colonial',
   array['british','hill-station','raj']),
  ('Dharamshala','Dharamshala','dharamshala','HP','Himachal Pradesh','Himalayas',32.2190,76.3234,
   'Hill town and seat of the Tibetan government-in-exile around McLeod Ganj.','colonial',
   array['tibetan','buddhism','hill-station']),
  ('Srinagar','Srinagari','srinagar','JK','Jammu and Kashmir','Himalayas',34.0837,74.7973,
   'Kashmir''s lake city of houseboats and terraced Mughal gardens such as Shalimar Bagh.','mughal',
   array['mughal-gardens','dal-lake','kashmir']),
  ('Leh','Leh','leh','LA','Ladakh','Himalayas',34.1526,77.5771,
   'High-altitude capital of Ladakh, ringed by Buddhist monasteries and the old royal palace.','medieval',
   array['buddhism','monastery','himalaya']),
  -- ---- Punjab & Haryana ----
  ('Amritsar','Ramdaspur','amritsar','PB','Punjab','North India',31.6340,74.8723,
   'Spiritual centre of Sikhism around the Golden Temple, and site of the Jallianwala Bagh tragedy.','medieval',
   array['sikhism','golden-temple','1919']),
  ('Kurukshetra','Kurukshetra','kurukshetra','HR','Haryana','North India',29.9695,76.8783,
   'The mythic battlefield of the Mahabharata and the setting of the Bhagavad Gita.','timeless',
   array['mahabharata','gita','pilgrimage']),
  -- ---- Gujarat ----
  ('Dwarka','Dwaraka','dwarka','GJ','Gujarat','Western India',22.2403,68.9685,
   'Krishna''s legendary coastal kingdom and one of the Char Dham pilgrimage sites.','ancient',
   array['krishna','char-dham','coastal']),
  ('Somnath','Prabhas','somnath','GJ','Gujarat','Western India',20.8880,70.4012,
   'A Shiva jyotirlinga on the Arabian Sea, razed and rebuilt many times across the centuries.','medieval',
   array['shiva','jyotirlinga','temple']),
  ('Patan','Anhilwad','patan','GJ','Gujarat','Western India',23.8493,72.1262,
   'Former Solanki capital, home to the stepwell Rani ki Vav and the art of Patola weaving.','classical',
   array['unesco','stepwell','solanki']),
  ('Champaner','Champaner','champaner','GJ','Gujarat','Western India',22.4869,73.5370,
   'A UNESCO-listed pre-Mughal Islamic city beneath the hill-fort of Pavagadh.','medieval',
   array['unesco','sultanate','fort']),
  ('Ahmedabad','Karnavati','ahmedabad','GJ','Gujarat','Western India',23.0225,72.5714,
   'India''s first UNESCO World Heritage City, woven with pols, mosques and stepwells.','medieval',
   array['unesco','sultanate','heritage-city']),
  ('Lothal','Lothal','lothal','GJ','Gujarat','Western India',22.5217,72.2487,
   'A 4,500-year-old Indus Valley port with the world''s earliest known tidal dockyard.','ancient',
   array['harappan','archaeology','port']),
  ('Dholavira','Kotada','dholavira','GJ','Gujarat','Western India',23.8880,70.2120,
   'A major Harappan city of reservoirs and signboards on the salt flats of Kutch.','ancient',
   array['harappan','unesco','archaeology']),
  -- ---- Maharashtra & Konkan ----
  ('Ajanta','Ajinthya','ajanta','MH','Maharashtra','Deccan',20.5519,75.7033,
   'Thirty rock-cut Buddhist caves famed for murals that are masterpieces of classical Indian painting.','classical',
   array['unesco','buddhism','caves']),
  ('Ellora','Elapura','ellora','MH','Maharashtra','Deccan',20.0268,75.1779,
   'Caves where Buddhist, Hindu and Jain monuments meet, crowned by the monolithic Kailasa temple.','medieval',
   array['unesco','kailasa','caves']),
  ('Aurangabad','Khadki','aurangabad','MH','Maharashtra','Deccan',19.8762,75.3433,
   'Mughal-era city near Ellora, home to the Bibi ka Maqbara, often called the Deccan''s Taj.','mughal',
   array['mughal','tomb','deccan']),
  ('Elephanta','Gharapuri','elephanta','MH','Maharashtra','Konkan',18.9633,72.9315,
   'An island of rock-cut Shiva caves in Mumbai harbour, centred on the colossal Trimurti.','medieval',
   array['unesco','shiva','caves']),
  ('Mumbai','Bombay','mumbai','MH','Maharashtra','Konkan',18.9388,72.8354,
   'Island metropolis shaped by Koli fisherfolk, Portuguese and British, ringed by Victorian Gothic landmarks.','colonial',
   array['colonial','port','gateway']),
  ('Pune','Punawadi','pune','MH','Maharashtra','Deccan',18.5204,73.8567,
   'Seat of the Maratha Peshwas, centred on the Shaniwar Wada palace-fort.','medieval',
   array['maratha','peshwa','fort']),
  ('Raigad','Raigad','raigad','MH','Maharashtra','Konkan',18.2340,73.4400,
   'The hill-fort capital where Shivaji was crowned king of the Maratha empire in 1674.','medieval',
   array['maratha','shivaji','fort']),
  ('Nashik','Panchavati','nashik','MH','Maharashtra','Deccan',19.9975,73.7898,
   'A Godavari pilgrimage city tied to the Ramayana and a Kumbh Mela site.','ancient',
   array['ramayana','kumbh','pilgrimage']),
  ('Old Goa','Velha Goa','old-goa','GA','Goa','Konkan',15.5009,73.9116,
   'The Rome of the East, whose baroque churches hold the relics of St Francis Xavier.','colonial',
   array['unesco','portuguese','church']),
  -- ---- Tamil Nadu ----
  ('Mahabalipuram','Mamallapuram','mahabalipuram','TN','Tamil Nadu','South India',12.6269,80.1927,
   'Pallava port-city of monolithic rathas, cave shrines and the seafront Shore Temple.','classical',
   array['unesco','pallava','shore-temple']),
  ('Kanchipuram','Kanchi','kanchipuram','TN','Tamil Nadu','South India',12.8342,79.7036,
   'The City of a Thousand Temples and a great Pallava and Chola centre of silk and learning.','classical',
   array['temple','pallava','silk']),
  ('Chidambaram','Thillai','chidambaram','TN','Tamil Nadu','South India',11.3994,79.6936,
   'Home of the Nataraja temple, where Shiva is worshipped as the cosmic dancer.','medieval',
   array['nataraja','temple','chola']),
  ('Tiruchirappalli','Uraiyur','srirangam','TN','Tamil Nadu','South India',10.8624,78.6964,
   'On its river-island Srirangam stands the vast Ranganathaswamy temple, among the largest in the world.','medieval',
   array['vishnu','temple','srirangam']),
  ('Rameswaram','Gandhamadhana','rameswaram','TN','Tamil Nadu','South India',9.2876,79.3129,
   'Island pilgrimage town where Rama is said to have worshipped Shiva before crossing to Lanka.','ancient',
   array['ramayana','shiva','pilgrimage']),
  ('Gangaikonda Cholapuram','Gangaikonda Cholapuram','gangaikonda-cholapuram','TN','Tamil Nadu','South India',11.2065,79.4430,
   'The imperial capital raised by Rajendra Chola to mark his armies'' march to the Ganga.','medieval',
   array['unesco','chola','temple']),
  ('Kanyakumari','Cape Comorin','kanyakumari','TN','Tamil Nadu','South India',8.0883,77.5385,
   'India''s southern tip where three seas meet, watched over by the Vivekananda Rock Memorial.','timeless',
   array['coastal','pilgrimage','memorial']),
  -- ---- Karnataka ----
  ('Badami','Vatapi','badami','KA','Karnataka','Deccan',15.9149,75.6766,
   'Capital of the early Chalukyas, set among red cliffs and pioneering rock-cut cave temples.','classical',
   array['chalukya','caves','temple']),
  ('Pattadakal','Pattadakal','pattadakal','KA','Karnataka','Deccan',15.9487,75.8166,
   'A UNESCO ensemble where Chalukyan architects fused northern and southern temple styles.','classical',
   array['unesco','chalukya','temple']),
  ('Aihole','Ayyavole','aihole','KA','Karnataka','Deccan',16.0197,75.8810,
   'Called the cradle of Indian temple architecture, with over a hundred early Chalukyan shrines.','classical',
   array['chalukya','temple','archaeology']),
  ('Belur','Velapura','belur','KA','Karnataka','Deccan',13.1622,75.8648,
   'Hoysala capital whose Chennakeshava temple is a marvel of soapstone sculpture.','medieval',
   array['hoysala','temple','sculpture']),
  ('Halebidu','Dwarasamudra','halebidu','KA','Karnataka','Deccan',13.2127,75.9930,
   'The Hoysala capital after Belur, home to the lavishly carved Hoysaleswara temple.','medieval',
   array['hoysala','temple','sculpture']),
  ('Shravanabelagola','Shravanabelagola','shravanabelagola','KA','Karnataka','Deccan',12.8573,76.4895,
   'A Jain pilgrimage hill crowned by the 17-metre monolith of Gomateshwara Bahubali.','classical',
   array['jain','monolith','pilgrimage']),
  ('Mysore','Mahishuru','mysore','KA','Karnataka','South India',12.2958,76.6394,
   'The Wodeyar royal city, famed for its illuminated palace and Dasara festival.','colonial',
   array['wodeyar','palace','dasara']),
  ('Srirangapatna','Srirangapattana','srirangapatna','KA','Karnataka','South India',12.4181,76.6947,
   'The island fortress capital of Tipu Sultan, where the Anglo-Mysore wars reached their climax.','colonial',
   array['tipu','fort','battle']),
  ('Vijayapura','Bijapur','bijapur','KA','Karnataka','Deccan',16.8302,75.7100,
   'Adil Shahi capital of the Deccan, crowned by the immense dome of the Gol Gumbaz.','medieval',
   array['adil-shahi','dome','deccan']),
  -- ---- Telangana & Andhra Pradesh ----
  ('Hyderabad','Bhagyanagar','hyderabad','TG','Telangana','Deccan',17.3850,78.4867,
   'Qutb Shahi city of the Charminar and Golconda, long a heart of the global diamond trade.','medieval',
   array['qutb-shahi','charminar','golconda']),
  ('Warangal','Orugallu','warangal','TG','Telangana','Deccan',17.9689,79.5941,
   'Kakatiya capital known for its ruined fort and the carved Thousand Pillar Temple.','medieval',
   array['kakatiya','fort','temple']),
  ('Lepakshi','Lepakshi','lepakshi','AP','Andhra Pradesh','Deccan',13.8060,77.6060,
   'Vijayanagara temple town famous for its hanging pillar and a giant monolithic Nandi.','medieval',
   array['vijayanagara','temple','nandi']),
  ('Tirupati','Tirupati','tirupati','AP','Andhra Pradesh','South India',13.6288,79.4192,
   'Gateway to the hill shrine of Venkateswara at Tirumala, among the world''s most visited temples.','medieval',
   array['vishnu','pilgrimage','temple']),
  ('Amaravati','Dhanyakataka','amaravati','AP','Andhra Pradesh','South India',16.5735,80.3570,
   'Site of a great Buddhist stupa and Satavahana capital on the Krishna river.','ancient',
   array['buddhism','satavahana','stupa']),
  -- ---- Kerala ----
  ('Fort Kochi','Cochin','fort-kochi','KL','Kerala','South India',9.9658,76.2421,
   'A spice-trade harbour layered with Portuguese, Dutch and British heritage and Chinese fishing nets.','colonial',
   array['spice-trade','portuguese','harbour']),
  ('Thiruvananthapuram','Trivandrum','thiruvananthapuram','KL','Kerala','South India',8.4828,76.9476,
   'Kerala''s capital, home to the fabulously endowed Padmanabhaswamy temple to Vishnu.','medieval',
   array['vishnu','temple','travancore']),
  ('Thrissur','Vrishabhadripuram','thrissur','KL','Kerala','South India',10.5276,76.2144,
   'The cultural capital of Kerala, renowned for the spectacular Thrissur Pooram festival.','medieval',
   array['pooram','festival','temple']),
  -- ---- Odisha ----
  ('Konark','Konaditya','konark','OD','Odisha','Eastern India',19.8876,86.0945,
   'The 13th-century Sun Temple conceived as the colossal stone chariot of the sun god Surya.','medieval',
   array['unesco','sun-temple','chariot']),
  ('Puri','Purushottama','puri','OD','Odisha','Eastern India',19.8135,85.8312,
   'Coastal home of Jagannath and the thunderous Rath Yatra chariot festival.','medieval',
   array['jagannath','rath-yatra','char-dham']),
  ('Bhubaneswar','Ekamra','bhubaneswar','OD','Odisha','Eastern India',20.2961,85.8245,
   'The Temple City of India, once dotted with hundreds of Kalinga-style shrines like the Lingaraja.','classical',
   array['kalinga','temple','lingaraja']),
  -- ---- West Bengal ----
  ('Murshidabad','Muxudabad','murshidabad','WB','West Bengal','Eastern India',24.1833,88.2667,
   'Last capital of Bengal''s Nawabs, whose fall at Plassey in 1757 opened India to British rule.','colonial',
   array['nawab','plassey','colonial']),
  ('Bishnupur','Vishnupur','bishnupur','WB','West Bengal','Eastern India',23.0735,87.3194,
   'Malla kingdom capital celebrated for its ornate terracotta temples and classical music gharana.','medieval',
   array['malla','terracotta','temple']),
  ('Kolkata','Calcutta','kolkata','WB','West Bengal','Eastern India',22.5726,88.3639,
   'Former capital of British India, a city of the Victoria Memorial and the Bengal Renaissance.','colonial',
   array['colonial','renaissance','victoria-memorial']),
  ('Shantiniketan','Shantiniketan','shantiniketan','WB','West Bengal','Eastern India',23.6770,87.6820,
   'The open-air school and university founded by Rabindranath Tagore.','colonial',
   array['tagore','education','unesco']),
  -- ---- Bihar ----
  ('Bodh Gaya','Uruvela','bodh-gaya','BR','Bihar','Eastern India',24.6961,84.9911,
   'Where the Buddha attained enlightenment beneath the Bodhi tree, marked by the Mahabodhi temple.','ancient',
   array['unesco','buddhism','bodhi-tree']),
  ('Nalanda','Nalanda','nalanda','BR','Bihar','Eastern India',25.1366,85.4436,
   'A renowned ancient university whose ruins recall a great Buddhist seat of learning.','classical',
   array['unesco','university','buddhism']),
  ('Rajgir','Rajagriha','rajgir','BR','Bihar','Eastern India',25.0260,85.4200,
   'First capital of Magadha, frequented by both the Buddha and Mahavira.','ancient',
   array['magadha','buddhism','jain']),
  ('Vaishali','Vaishali','vaishali','BR','Bihar','Eastern India',25.9900,85.1300,
   'One of the world''s earliest republics and the birthplace of Mahavira.','ancient',
   array['republic','jain','archaeology']),
  ('Patna','Pataliputra','patna','BR','Bihar','Eastern India',25.5941,85.1376,
   'Built over Pataliputra, capital of the Maurya and Gupta empires on the Ganga.','ancient',
   array['maurya','gupta','capital']),
  -- ---- Madhya Pradesh & Central India ----
  ('Sanchi','Kakanaya','sanchi','MP','Madhya Pradesh','Central India',23.4795,77.7395,
   'Site of the Great Stupa commissioned by Ashoka, the finest surviving early Buddhist monument.','ancient',
   array['unesco','ashoka','stupa']),
  ('Gwalior','Gopachala','gwalior','MP','Madhya Pradesh','Central India',26.2183,78.1828,
   'A hill-fort city of Rajput and Scindia rulers, called the pearl among the fortresses of India.','medieval',
   array['fort','rajput','scindia']),
  ('Mandu','Mandavgad','mandu','MP','Madhya Pradesh','Central India',22.3667,75.4000,
   'A clifftop Malwa Sultanate citadel tied to the romance of Baz Bahadur and Rani Roopmati.','medieval',
   array['sultanate','fort','roopmati']),
  ('Ujjain','Avantika','ujjain','MP','Madhya Pradesh','Central India',23.1765,75.7885,
   'Ancient Avanti capital on the Shipra, home to the Mahakaleshwar jyotirlinga and a Kumbh Mela.','ancient',
   array['shiva','jyotirlinga','kumbh']),
  ('Bhimbetka','Bhimbetka','bhimbetka','MP','Madhya Pradesh','Central India',22.9385,77.6126,
   'Rock shelters holding prehistoric paintings spanning tens of thousands of years.','ancient',
   array['unesco','rock-art','prehistoric']),
  ('Maheshwar','Mahishmati','maheshwar','MP','Madhya Pradesh','Central India',22.1761,75.5841,
   'A Narmada-side town rebuilt by queen Ahilyabai Holkar, famed for its Maheshwari weaving.','medieval',
   array['holkar','weaving','narmada']),
  -- ---- Assam & the Northeast ----
  ('Guwahati','Pragjyotishpura','guwahati','AS','Assam','Northeast India',26.1445,91.7362,
   'Assam''s gateway city, dominated by the Kamakhya temple, a great Shakti pilgrimage.','medieval',
   array['kamakhya','shakti','brahmaputra']),
  ('Sivasagar','Rangpur','sivasagar','AS','Assam','Northeast India',26.9826,94.6377,
   'Capital of the Ahom kingdom that held off the Mughals for six centuries, ringed by tanks and temples.','medieval',
   array['ahom','tank','temple']),
  ('Majuli','Majuli','majuli','AS','Assam','Northeast India',26.9540,94.1700,
   'A vast Brahmaputra river island and the cradle of Assam''s neo-Vaishnavite satra monasteries.','medieval',
   array['satra','vaishnavism','river-island'])
) as v(name, name_historical, slug, code, state, region, lat, lng, summary, founding_era, tags)
join public.states s on s.code = v.code
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- 3. Dynasties (insert only if a dynasty of that name is absent)
-- ---------------------------------------------------------------------------
insert into public.dynasties (name, period_start, period_end, region, description, color_hex)
select v.name, v.period_start, v.period_end, v.region, v.description, v.color_hex
from (values
  ('Maurya','322 BCE','185 BCE','North India','India''s first great empire, spread across the subcontinent under Ashoka.','#6D4C41'),
  ('Gupta','320 CE','550 CE','North India','A classical golden age of science, mathematics and Sanskrit literature.','#8E24AA'),
  ('Satavahana','230 BCE','220 CE','Deccan','Early Deccan power and patron of Amaravati''s Buddhist art.','#00897B'),
  ('Pallava','275 CE','897 CE','Tamil Nadu','South Indian dynasty that pioneered the rock-cut temples of Mahabalipuram.','#1E88E5'),
  ('Chalukya','543 CE','753 CE','Deccan','Builders of Badami, Aihole and Pattadakal who shaped temple architecture.','#43A047'),
  ('Rashtrakuta','753 CE','982 CE','Deccan','Deccan empire responsible for the monolithic Kailasa temple at Ellora.','#5E35B1'),
  ('Pandya','600 BCE','1650 CE','Tamil Nadu','Ancient Tamil dynasty of Madurai, renowned for pearls and temple patronage.','#C0CA33'),
  ('Hoysala','1026 CE','1343 CE','Karnataka','Karnataka dynasty famed for the star-shaped, intricately carved temples of Belur and Halebidu.','#00ACC1'),
  ('Kakatiya','1163 CE','1323 CE','Telangana','Telugu dynasty centred on Warangal, builders of forts and stepwells.','#F4511E'),
  ('Qutb Shahi','1518 CE','1687 CE','Deccan','Founders of Hyderabad and the Charminar, rulers of Golconda.','#3949AB'),
  ('Adil Shahi','1489 CE','1686 CE','Deccan','Bijapur sultanate that raised the Gol Gumbaz.','#7CB342'),
  ('Maratha','1674 CE','1818 CE','Maharashtra','Empire founded by Shivaji that rose to challenge the Mughals across India.','#FB8C00'),
  ('Ahom','1228 CE','1826 CE','Assam','Dynasty that ruled Assam for six centuries and repelled repeated Mughal invasions.','#00695C'),
  ('Wodeyar','1399 CE','1950 CE','Karnataka','Royal house of Mysore, patrons of art, music and the Dasara festival.','#D81B60'),
  ('Holkar','1731 CE','1948 CE','Central India','Maratha clan of Indore; queen Ahilyabai rebuilt temples across India.','#8D6E63')
) as v(name, period_start, period_end, region, description, color_hex)
where not exists (select 1 from public.dynasties d where d.name = v.name);

-- link towns to dynasties (idempotent via unique(town_id, dynasty_id))
insert into public.town_dynasties (town_id, dynasty_id)
select t.id, d.id
from (values
  ('mahabalipuram','Pallava'), ('kanchipuram','Pallava'),
  ('badami','Chalukya'), ('pattadakal','Chalukya'), ('aihole','Chalukya'),
  ('ellora','Rashtrakuta'),
  ('belur','Hoysala'), ('halebidu','Hoysala'),
  ('madurai','Pandya'),
  ('sanchi','Maurya'), ('patna','Maurya'), ('vaishali','Maurya'),
  ('nalanda','Gupta'),
  ('amaravati','Satavahana'),
  ('warangal','Kakatiya'),
  ('hyderabad','Qutb Shahi'),
  ('bijapur','Adil Shahi'),
  ('pune','Maratha'), ('raigad','Maratha'),
  ('sivasagar','Ahom'),
  ('mysore','Wodeyar'),
  ('maheshwar','Holkar')
) as v(town_slug, dyn)
join public.towns t   on t.slug = v.town_slug
join public.dynasties d on d.name = v.dyn
on conflict (town_id, dynasty_id) do nothing;

-- ---------------------------------------------------------------------------
-- 4. Stories  (author = system curator; idempotent on slug)
--    category values MUST be in theme.ts Category; era in Era.
-- ---------------------------------------------------------------------------
insert into public.stories
  (title, slug, summary, content, story_type, category, era,
   author_id, town_id, latitude, longitude, status, view_count)
select v.title, v.slug, v.summary, v.content, v.story_type, v.category, v.era,
       '00000000-0000-0000-0000-000000000001'::uuid, t.id, v.lat, v.lng, v.status, v.views
from (values
  ('The Taj Mahal: A Tomb of Eternal Love','taj-mahal-eternal-love',
   'How grief for Mumtaz Mahal raised the world''s most famous monument to love.',
   E'When Mumtaz Mahal died in 1631, the Mughal emperor Shah Jahan resolved to build a mausoleum that the world would never forget. For over two decades, tens of thousands of artisans laboured on the white-marble Taj Mahal, inlaying it with semiprecious stone and crowning it with a perfectly proportioned dome reflected in the Yamuna.\n\nMore than a tomb, the Taj is a meditation in stone on paradise, its symmetry and calligraphy drawn from Quranic visions of the garden of the afterlife. Shah Jahan himself was later laid to rest beside his queen.',
   'documented','temple_monument','mughal','agra',27.1751,78.0421,'featured',2100),

  ('The Iron Pillar That Never Rusts','delhi-iron-pillar',
   'A 1,600-year-old pillar in Delhi that has defied corrosion for centuries.',
   E'In the courtyard of the Qutb complex stands a seven-metre iron pillar raised in the Gupta era, around the 4th century CE. Despite sixteen centuries of monsoon and heat, it has scarcely rusted, a feat that has puzzled metallurgists and drawn visitors for generations.\n\nModern study credits a protective film of iron phosphate formed by the ancient smiths'' technique, but for most who stand before it the pillar remains a quiet marvel of early Indian ironworking, overshadowed yet outlasting the soaring Qutb Minar beside it.',
   'documented','archaeological','classical','delhi',28.5245,77.1855,'published',880),

  ('The Sun Temple of Konark: A Chariot in Stone','konark-sun-chariot',
   'A 13th-century temple built as the colossal chariot of the sun god.',
   E'King Narasimhadeva I of the Eastern Ganga dynasty conceived the Konark temple as a gigantic chariot for Surya, drawn by seven straining horses with twelve pairs of intricately carved stone wheels that double as sundials.\n\nLegend holds that twelve hundred artisans toiled for twelve years, and that the master builder''s young son Dharmapada solved the final riddle of setting the crowning stone. Though the great tower has fallen, the surviving hall remains one of the supreme achievements of Kalinga architecture.',
   'documented','temple_monument','medieval','konark',19.8876,86.0945,'featured',1540),

  ('The Rath Yatra of Jagannath','puri-rath-yatra',
   'The thunderous chariot festival that gave the world the word juggernaut.',
   E'Each summer the deities of the Jagannath temple at Puri leave their sanctum and ride through the streets on three towering wooden chariots, hauled by thousands of devotees. The chariots are built anew every year from the timber of specific trees, then dismantled when the festival ends.\n\nSo overwhelming was the sight to early European travellers that the temple''s chariot, the Jagannath, gave English the word "juggernaut" for an unstoppable force.',
   'documented','cultural_festival','medieval','puri',19.8048,85.8180,'published',760),

  ('The Painted Caves of Ajanta','ajanta-painted-caves',
   'Buddhist monasteries whose murals slept in the forest for a thousand years.',
   E'Carved into a horseshoe cliff above the Waghora river, the thirty caves of Ajanta were cut by Buddhist monks between the 2nd century BCE and the 5th century CE. Their walls glow with murals of the Buddha''s past lives, painted with a delicacy unmatched in the ancient world.\n\nAbandoned and swallowed by jungle, they lay forgotten until 1819, when a British officer named John Smith, out hunting tiger, glimpsed an arch through the foliage and rediscovered a lost masterpiece of human art.',
   'documented','archaeological','classical','ajanta',20.5519,75.7033,'featured',1320),

  ('Kailasa: The Temple Carved From the Top Down','ellora-kailasa',
   'A single rock cut downward into the largest monolithic structure on earth.',
   E'At Ellora, the Rashtrakuta king Krishna I ordered a temple to Shiva''s mountain home, Kailasa, carved not built. Beginning at the top of a basalt cliff, sculptors chiselled downward and inward, removing some 200,000 tonnes of rock to free a full temple complete with towers, halls and elephants.\n\nThere was no margin for error: a single misjudged blow could not be undone. That it stands, perfectly proportioned, makes Kailasa one of the most astonishing feats of engineering in the ancient world.',
   'documented','temple_monument','medieval','ellora',20.0268,75.1779,'published',990),

  ('Ashoka''s Great Stupa at Sanchi','sanchi-great-stupa',
   'The emperor who turned from war to build a monument of peace.',
   E'After the bloody conquest of Kalinga, the Maurya emperor Ashoka embraced the Buddha''s teaching of non-violence. Among the monuments he raised was the Great Stupa at Sanchi, a serene dome enshrining relics, later encircled by gateways carved with scenes of the Buddha''s life.\n\nFor more than two thousand years the stupa has stood on its quiet hill, the finest surviving emblem of the age when an emperor chose dharma over the sword.',
   'documented','archaeological','ancient','sanchi',23.4795,77.7395,'published',640),

  ('Nalanda: The University That Burned for Months','nalanda-great-university',
   'An ancient seat of learning whose library was said to blaze for weeks.',
   E'From the 5th century CE, Nalanda drew thousands of students from across Asia to study logic, medicine, mathematics and Buddhist philosophy in its monasteries and towering library, the Dharmaganja.\n\nChinese pilgrims like Xuanzang left awed accounts of its scholarship. When invaders sacked Nalanda around 1200, tradition holds that its vast collection of manuscripts was so great that the library smouldered for months, a loss to human knowledge still mourned today.',
   'documented','archaeological','classical','nalanda',25.1366,85.4436,'published',720),

  ('Under the Bodhi Tree at Bodh Gaya','bodh-gaya-enlightenment',
   'Where a wandering prince became the Buddha.',
   E'Around the 5th century BCE, the prince Siddhartha Gautama, having renounced his palace, sat beneath a pipal tree on the bank of the Niranjana river and resolved not to rise until he understood the nature of suffering. Through the night he attained enlightenment and became the Buddha, the awakened one.\n\nThe Mahabodhi temple later rose on the spot, and a tree grown from the original Bodhi tree still shades pilgrims who come from every corner of the Buddhist world.',
   'documented','temple_monument','ancient','bodh-gaya',24.6961,84.9911,'published',1010),

  ('The Golden Temple and the Pool of Nectar','amritsar-golden-temple',
   'The shimmering heart of Sikhism, open on all four sides to all people.',
   E'The Harmandir Sahib was built in the late 16th century around a sacred pool, the amrit sarovar that gave Amritsar its name. The fourth Sikh Guru founded the city; the fifth installed the Adi Granth within the temple. Its four doors, open to every direction, declare that all are welcome regardless of creed or caste.\n\nMaharaja Ranjit Singh later overlaid the upper storeys in gold, giving the shrine the name by which the world knows it. Day and night, hymns rise from within and the langar feeds all who come.',
   'documented','temple_monument','medieval','amritsar',31.6200,74.8765,'featured',1450),

  ('Jallianwala Bagh, 1919','jallianwala-bagh-1919',
   'A walled garden in Amritsar where a massacre changed a nation.',
   E'On 13 April 1919, thousands gathered in the enclosed garden of Jallianwala Bagh for the festival of Baisakhi and a peaceful protest. Without warning, British troops under General Dyer blocked the only narrow exit and opened fire on the unarmed crowd, killing hundreds within minutes.\n\nThe massacre hardened Indian resolve against colonial rule and became a turning point in the freedom struggle. Bullet marks still scar the garden''s walls, and a memorial now stands where the dead fell.',
   'documented','freedom_struggle','colonial','amritsar',31.6205,74.8800,'published',1180),

  ('Rani Padmini and the Jauhar of Chittor','chittorgarh-padmini-jauhar',
   'A legend of beauty, siege and fiery defiance at Mewar''s great fort.',
   E'Popular legend tells of Rani Padmini, queen of Chittor, whose renowned beauty drew the Delhi Sultan Alauddin Khalji to besiege the fort in 1303. When defeat became certain, the men rode out in saffron to die in battle while the women, led by the queen, are said to have walked into the flames in the rite of jauhar rather than be taken.\n\nWhether history or ballad, the tale of Chittor''s jauhar became an enduring symbol of Rajput honour, retold for centuries in song and verse across Rajasthan.',
   'legend','folk_tale','medieval','chittorgarh',24.8887,74.6269,'published',1290),

  ('Somnath: The Temple Rebuilt Many Times','somnath-rebuilt-temple',
   'A shrine on the western shore razed and raised again across a thousand years.',
   E'The Shiva temple of Somnath, one of the twelve jyotirlingas, stood rich and renowned on the Arabian Sea. Its wealth drew repeated raids, most famously by Mahmud of Ghazni in 1026, and over the centuries it was destroyed and rebuilt many times.\n\nAfter independence the temple was reconstructed once more, completed in 1951 at the urging of Sardar Patel. For pilgrims its story is one of endurance, a faith that rises again no matter how often the walls fall.',
   'documented','temple_monument','medieval','somnath',20.8880,70.4012,'published',680),

  ('Krishna''s Submerged City of Dwarka','dwarka-submerged-city',
   'The golden kingdom that the sea is said to have reclaimed.',
   E'In the Mahabharata, Krishna builds the gleaming island-city of Dwarka as his capital, a kingdom of palaces and gardens. After his departure from the world, tradition holds that the sea rose and swallowed the city beneath the waves.\n\nUnderwater surveys off the Gujarat coast have found submerged stone structures that have fired the imagination of pilgrims and archaeologists alike, keeping alive the question of how much of the legend rests on memory of a real, lost shore.',
   'legend','mythology_legend','ancient','dwarka',22.2403,68.9685,'published',830),

  ('Rani ki Vav: A Stepwell Turned Upside-Down Temple','patan-rani-ki-vav',
   'A queen''s memorial that descends seven storeys into the earth.',
   E'Built in the 11th century by queen Udayamati in memory of her husband, the Solanki king Bhima I, Rani ki Vav at Patan is a stepwell conceived as an inverted temple. Seven levels of pillared galleries descend toward the water, lined with more than five hundred sculptures of gods, celestial maidens and avatars of Vishnu.\n\nSilted over by the Saraswati river for centuries, it was excavated in the 20th century almost intact, and now ranks among India''s most beautiful examples of water architecture.',
   'documented','archaeological','classical','patan',23.8593,72.1018,'published',590),

  ('The Shore Temple and the Seven Pagodas','mahabalipuram-seven-pagodas',
   'A Pallava masterpiece and the legend of six temples beneath the sea.',
   E'The granite Shore Temple at Mahabalipuram, raised under the Pallavas around 700 CE, stands where land meets the Bay of Bengal. Sailors long spoke of the Seven Pagodas, a row of temples of which only one survived, the rest claimed by the ocean.\n\nWhen the 2004 tsunami briefly drew back the waters, onlookers glimpsed submerged stonework offshore, lending the old legend a startling new credibility and reminding all of how closely heritage and sea are entwined here.',
   'legend','folk_tale','classical','mahabalipuram',12.6166,80.1990,'published',870),

  ('The Meenakshi Temple of Madurai','madurai-meenakshi-temple',
   'A temple-city of soaring, sculpture-covered towers to a warrior goddess.',
   E'At the heart of Madurai rises the Meenakshi Amman temple, dedicated to the fish-eyed goddess Meenakshi and her consort Sundareswarar. Its fourteen gopurams blaze with thousands of brightly painted figures, and within lies a thousand-pillared hall of carved stone.\n\nThe annual Thirukalyanam festival re-enacts the celestial marriage of the goddess, drawing immense crowds. The temple has been the living spiritual and cultural heart of the city for centuries.',
   'documented','temple_monument','medieval','madurai',9.9195,78.1193,'featured',1360),

  ('The Hanging Pillar of Lepakshi','lepakshi-hanging-pillar',
   'A temple column that floats just clear of the floor.',
   E'In the 16th-century Veerabhadra temple at Lepakshi, one of seventy stone pillars hangs slightly off the ground, so that a sheet of cloth can be passed beneath it. Local lore says a British engineer once tried to move it to learn its secret and disturbed the balance of the entire hall.\n\nThe temple is also famed for a vast unfinished Nandi carved from a single boulder and for ceiling murals of the Vijayanagara school, but it is the gravity-defying pillar that visitors come to test for themselves.',
   'legend','folk_tale','medieval','lepakshi',13.8060,77.6060,'published',940),

  ('The Whispering Dome of Gol Gumbaz','bijapur-gol-gumbaz',
   'A mausoleum where a whisper carries clear across the hall.',
   E'The Gol Gumbaz at Bijapur, completed in 1656 as the tomb of Sultan Mohammed Adil Shah, is crowned by one of the largest masonry domes in the world. A gallery runs around its base where the acoustics are so precise that a whisper, or the tearing of paper, echoes again and again across the vast space.\n\nThe Adil Shahi builders achieved the dome without internal supports, balancing it on intersecting arches, a triumph of Deccan engineering still studied today.',
   'documented','temple_monument','medieval','bijapur',16.8244,75.7363,'published',610),

  ('The Charminar and the Founding of Hyderabad','hyderabad-charminar',
   'A four-arched monument raised at the birth of a new city.',
   E'In 1591 the Qutb Shahi sultan Muhammad Quli built the Charminar, four graceful minarets over a grand archway, to mark the founding of his new capital, Hyderabad. Tradition says he raised it in thanks for the end of a deadly plague.\n\nAround it grew a city of pearls, perfumes and the diamond bazaars fed by the nearby mines of Golconda. The Charminar has remained the emblem of Hyderabad and the heart of its old quarter ever since.',
   'documented','temple_monument','mughal','hyderabad',17.3616,78.4747,'published',830),

  ('Golconda and the Diamonds of the World','hyderabad-golconda-diamonds',
   'The fortress whose mines gave the world its most famous gems.',
   E'The hill-fort of Golconda, citadel of the Qutb Shahi kings, was once the centre of the global diamond trade. The legendary Koh-i-Noor, the Hope Diamond and other storied stones are said to have passed through its markets, mined from the nearby Kollur and traded to merchants across the world.\n\nThe fort''s acoustics were a marvel of defence: a clap at the entrance gateway can be heard at the pavilion atop the hill, a built-in alarm for an empire grown rich on stone.',
   'documented','trade_commerce','medieval','hyderabad',17.3833,78.4011,'published',700),

  ('Tipu Sultan and the Fall of Srirangapatna','srirangapatna-tipu-sultan',
   'The Tiger of Mysore and the siege that ended an age of resistance.',
   E'From his island capital of Srirangapatna, Tipu Sultan waged a long struggle against the expanding East India Company, pioneering the use of iron-cased war rockets that startled British troops.\n\nIn 1799 the Company stormed the fortress in the final Anglo-Mysore war. Tipu fell defending a breach in his own walls, sword in hand. His defeat opened southern India to British dominance, and his rockets later influenced the development of military rocketry in Europe.',
   'documented','battle_war','colonial','srirangapatna',12.4181,76.6947,'published',760),

  ('The Victoria Memorial and the Capital That Was','kolkata-victoria-memorial',
   'A marble monument to empire in the city Britain ruled India from.',
   E'For much of the Raj, Calcutta was the capital of British India, and the Victoria Memorial, completed in 1921, was built to crown it as a museum to the late queen-empress. Its white Makrana marble and great dome blend British and Mughal forms in a single imperial statement.\n\nYet Calcutta was also the cradle of the Bengal Renaissance, a city of reformers, poets and scientists, and its grand colonial avenues stand beside the intellectual ferment that helped shape modern India.',
   'documented','colonial_era','colonial','kolkata',22.5448,88.3426,'published',640),

  ('Kamakhya: The Shrine of the Goddess','guwahati-kamakhya',
   'A hilltop temple where the earth itself is worshipped as the goddess.',
   E'On Nilachal hill above Guwahati stands the Kamakhya temple, among the most revered Shakti peethas. Unusually, it enshrines no image; the goddess is worshipped as a natural cleft in the rock, kept moist by an underground spring.\n\nEach monsoon the temple celebrates the Ambubachi mela, marking the goddess''s yearly cycle, drawing tantric ascetics and pilgrims from across India to a site whose worship reaches deep into the prehistoric past.',
   'legend','mythology_legend','ancient','guwahati',26.1664,91.7055,'published',720),

  ('Lachit Borphukan and the Battle of Saraighat','sivasagar-saraighat',
   'How an Ahom general turned back the Mughal navy on the Brahmaputra.',
   E'In 1671, the Mughal empire sent a great force to subdue the Ahom kingdom of Assam. The Ahom general Lachit Borphukan, though gravely ill, rallied his outnumbered men and lured the Mughal fleet into the narrows of the Brahmaputra at Saraighat.\n\nUsing the river and a night attack to his advantage, he shattered the imperial navy and secured Assam''s independence. His resolve, and the legend that he once executed his own uncle for slacking on the ramparts, made him an enduring symbol of duty above all.',
   'documented','battle_war','medieval','sivasagar',26.9826,94.6377,'published',680),

  ('Old Goa and the Relics of St Francis Xavier','old-goa-st-francis',
   'A vanished colonial capital whose churches still draw pilgrims.',
   E'Once grander than Lisbon, the city of Old Goa was the seat of Portuguese power and Catholic missions in the East. Plague and the silting of its river emptied it, but its baroque churches survive, chief among them the Basilica of Bom Jesus.\n\nThere the body of the missionary St Francis Xavier lies in a silver casket, shown to the public only once every ten years. The exposition draws hundreds of thousands of pilgrims to a city otherwise reclaimed by quiet.',
   'documented','colonial_era','colonial','old-goa',15.5009,73.9116,'published',520),

  ('Rani Lakshmibai of Jhansi','jhansi-rani-lakshmibai',
   'The young queen who became the face of the Revolt of 1857.',
   E'When the East India Company annexed Jhansi under the doctrine of lapse, its widowed queen Lakshmibai refused to surrender her adopted son''s throne. In the uprising of 1857 she took up arms, leading the defence of her fort and later joining the rebels at Gwalior.\n\nShe fell in battle in 1858, reportedly fighting on horseback with her son tied to her back. Barely in her twenties, she became one of the most enduring heroines of India''s first war of independence.',
   'documented','freedom_struggle','colonial','jhansi',25.4484,78.5685,'published',1090),

  ('The Battlefield of Kurukshetra','kurukshetra-mahabharata',
   'The plain where the Mahabharata war and the Bhagavad Gita unfolded.',
   E'According to the Mahabharata, the plain of Kurukshetra was the setting of an eighteen-day war between the Pandavas and Kauravas that drew in kingdoms from across the land. On its first morning, with armies arrayed, Krishna delivered to the warrior Arjuna the discourse that became the Bhagavad Gita.\n\nWhether myth, memory or both, Kurukshetra remains a place of deep pilgrimage, its many tanks and shrines marking a story that has shaped Indian thought for millennia.',
   'legend','mythology_legend','timeless','kurukshetra',29.9695,76.8783,'published',900),

  ('The Painted Rock Shelters of Bhimbetka','bhimbetka-rock-art',
   'Tens of thousands of years of human imagination on stone.',
   E'In the Vindhya hills, hundreds of natural rock shelters at Bhimbetka hold paintings made over an astonishing span of time, the oldest tens of thousands of years old. In ochre and white, ancient hands drew hunters, dancers, herds of animals and rows of figures.\n\nLayer upon layer, later peoples added their own scenes atop the older ones, leaving a continuous record of life from the Stone Age into historical times, one of the earliest galleries of human art anywhere on earth.',
   'documented','archaeological','ancient','bhimbetka',22.9385,77.6126,'published',560)
) as v(title, slug, summary, content, story_type, category, era, town_slug, lat, lng, status, views)
join public.towns t on t.slug = v.town_slug
on conflict (slug) do nothing;

-- tags for the new stories (skip any that didn't insert)
insert into public.story_tags (story_id, tag)
select s.id, x.tag
from (values
  ('taj-mahal-eternal-love','mughal'), ('taj-mahal-eternal-love','architecture'),
  ('delhi-iron-pillar','metallurgy'), ('delhi-iron-pillar','gupta'),
  ('konark-sun-chariot','surya'), ('konark-sun-chariot','architecture'),
  ('puri-rath-yatra','festival'), ('puri-rath-yatra','jagannath'),
  ('ajanta-painted-caves','buddhism'), ('ajanta-painted-caves','murals'),
  ('ellora-kailasa','shiva'), ('ellora-kailasa','engineering'),
  ('sanchi-great-stupa','ashoka'), ('sanchi-great-stupa','buddhism'),
  ('nalanda-great-university','learning'), ('nalanda-great-university','buddhism'),
  ('bodh-gaya-enlightenment','buddha'), ('bodh-gaya-enlightenment','pilgrimage'),
  ('amritsar-golden-temple','sikhism'), ('amritsar-golden-temple','architecture'),
  ('jallianwala-bagh-1919','freedom'), ('jallianwala-bagh-1919','1919'),
  ('chittorgarh-padmini-jauhar','rajput'), ('chittorgarh-padmini-jauhar','folklore'),
  ('somnath-rebuilt-temple','shiva'), ('somnath-rebuilt-temple','resilience'),
  ('dwarka-submerged-city','krishna'), ('dwarka-submerged-city','folklore'),
  ('patan-rani-ki-vav','stepwell'), ('patan-rani-ki-vav','solanki'),
  ('mahabalipuram-seven-pagodas','pallava'), ('mahabalipuram-seven-pagodas','folklore'),
  ('madurai-meenakshi-temple','temple'), ('madurai-meenakshi-temple','festival'),
  ('lepakshi-hanging-pillar','vijayanagara'), ('lepakshi-hanging-pillar','folklore'),
  ('bijapur-gol-gumbaz','acoustics'), ('bijapur-gol-gumbaz','deccan'),
  ('hyderabad-charminar','qutb-shahi'), ('hyderabad-charminar','architecture'),
  ('hyderabad-golconda-diamonds','trade'), ('hyderabad-golconda-diamonds','fort'),
  ('srirangapatna-tipu-sultan','battle'), ('srirangapatna-tipu-sultan','mysore'),
  ('kolkata-victoria-memorial','colonial'), ('kolkata-victoria-memorial','renaissance'),
  ('guwahati-kamakhya','shakti'), ('guwahati-kamakhya','pilgrimage'),
  ('sivasagar-saraighat','ahom'), ('sivasagar-saraighat','battle'),
  ('old-goa-st-francis','portuguese'), ('old-goa-st-francis','church'),
  ('jhansi-rani-lakshmibai','freedom'), ('jhansi-rani-lakshmibai','1857'),
  ('kurukshetra-mahabharata','mahabharata'), ('kurukshetra-mahabharata','gita'),
  ('bhimbetka-rock-art','rock-art'), ('bhimbetka-rock-art','prehistoric')
) as x(story_slug, tag)
join public.stories s on s.slug = x.story_slug
where not exists (
  select 1 from public.story_tags st where st.story_id = s.id and st.tag = x.tag
);

-- ---------------------------------------------------------------------------
-- 5. Town timeline events (guarded by town_id + title)
-- ---------------------------------------------------------------------------
insert into public.town_timeline_events (town_id, title, description, event_date, era)
select t.id, v.title, v.description, v.event_date::date, v.era
from (values
  ('agra','Construction of the Taj Mahal begins','Shah Jahan commissions the mausoleum for Mumtaz Mahal.','1632-01-01','mughal'),
  ('konark','Konark Sun Temple built','Narasimhadeva I completes the great chariot temple to Surya.','1250-01-01','medieval'),
  ('amritsar','Jallianwala Bagh massacre','British troops fire on an unarmed gathering.','1919-04-13','colonial'),
  ('srirangapatna','Fall of Srirangapatna','Tipu Sultan dies as the East India Company storms the fort.','1799-05-04','colonial'),
  ('sivasagar','Battle of Saraighat','Lachit Borphukan defeats the Mughal fleet on the Brahmaputra.','1671-01-01','medieval'),
  ('murshidabad','Battle of Plassey','Defeat of the Nawab of Bengal opens India to British rule.','1757-06-23','colonial'),
  ('jhansi','Siege of Jhansi','Rani Lakshmibai defends the fort in the Revolt of 1857.','1858-03-23','colonial'),
  ('sanchi','Great Stupa enlarged','The Mauryan stupa is expanded and the gateways carved.','100-01-01','ancient')
) as v(town_slug, title, description, event_date, era)
join public.towns t on t.slug = v.town_slug
where not exists (
  select 1 from public.town_timeline_events e
  where e.town_id = t.id and e.title = v.title
);

-- ---------------------------------------------------------------------------
-- 6. Festivals (guarded by name + town)
-- ---------------------------------------------------------------------------
insert into public.festivals (name, town_id, month, description, category)
select v.name, t.id, v.month, v.description, v.category
from (values
  ('Rath Yatra','puri',7,'The chariot festival of Jagannath through the streets of Puri.','cultural_festival'),
  ('Thrissur Pooram','thrissur',4,'A spectacular temple festival of caparisoned elephants and percussion.','cultural_festival'),
  ('Mysore Dasara','mysore',10,'The royal Navaratri celebration with the illuminated palace and procession.','cultural_festival'),
  ('Pushkar Camel Fair','pushkar',11,'A vast livestock fair and pilgrimage around the sacred lake.','cultural_festival'),
  ('Kumbh Mela','prayagraj',1,'The world''s largest gathering of pilgrims at the Triveni Sangam.','cultural_festival'),
  ('Meenakshi Thirukalyanam','madurai',4,'The celestial wedding of Meenakshi and Sundareswarar.','cultural_festival')
) as v(name, town_slug, month, description, category)
join public.towns t on t.slug = v.town_slug
where not exists (
  select 1 from public.festivals f where f.name = v.name and f.town_id = t.id
);

-- ============================================================================
-- 7. Summary (these run as the final result set in the SQL editor)
-- ============================================================================
select 'states'    as entity, count(*) as total from public.states
union all select 'towns',     count(*) from public.towns
union all select 'stories',   count(*) from public.stories
union all select 'dynasties', count(*) from public.dynasties
union all select 'festivals', count(*) from public.festivals
union all select 'timeline',  count(*) from public.town_timeline_events;
-- ============================================================================
-- Done. Reload the map and Explore pages to see the atlas fill out.
-- ============================================================================
