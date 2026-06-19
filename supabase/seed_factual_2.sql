-- ============================================================================
-- Storyteller Atlas -- Factual Heritage Data (ADDITIVE SEED, Part 4)
-- Open-source, not-for-profit heritage preservation platform for India.
--
-- WHAT THIS DOES
--   Gives a real, cited story to seeded towns that previously had none --
--   marquee heritage sites such as Varanasi, Sarnath, Kanchipuram, Chidambaram,
--   Fatehpur Sikri, Gangaikonda Cholapuram and Rameswaram. Documented stories
--   carry real citations (UNESCO, the Archaeological Survey of India, the
--   Imperial Gazetteers and reputable scholarship) in the `sources` jsonb
--   column; facts were drafted and adversarially verified before seeding.
--
--   Fully ADDITIVE and safe to re-run -- stories key off unique `slug`
--   (on conflict do nothing) and tags are guarded by `not exists`. Stories
--   join to towns by slug, so a story whose town is absent is simply skipped.
--
-- RUN ORDER
--   1. supabase/schema.sql
--   2. supabase/seed_expansion.sql
--   3. supabase/seed_expansion_extras.sql
--   4. supabase/seed_factual.sql
--   5. supabase/seed_factual_2.sql   <- this file
--
--   HOW TO RUN: Supabase project -> SQL Editor -> New query -> paste -> Run.
-- ============================================================================

do $$
begin
  if not exists (select 1 from public.profiles
                 where id = '00000000-0000-0000-0000-000000000001') then
    raise exception
      'Curator profile missing. Run supabase/schema.sql first (it seeds the system curator).';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 1. Stories  (author = system curator; idempotent on slug)
-- ---------------------------------------------------------------------------
insert into public.stories
  (title, slug, summary, content, story_type, category, era,
   author_id, town_id, latitude, longitude, status, sources, view_count)
select v.title, v.slug, v.summary, v.content, v.story_type, v.category, v.era,
       '00000000-0000-0000-0000-000000000001'::uuid, t.id, v.lat, v.lng, v.status,
       v.sources::jsonb, v.views
from (values
  ('Older Than History: The Eternal City on the Ganga','varanasi-kashi-city-of-light-ganga-ghats',
   'Kashi, among the world''s oldest living cities, lines the Ganga with stepped ghats and the rebuilt Kashi Vishwanath temple, with Sarnath nearby.',
   E'Varanasi, also called Kashi and Banaras (Benares), is one of the world''s oldest continuously inhabited cities and the foremost Hindu pilgrimage and cremation site, set on the western bank of the Ganga in Uttar Pradesh. Touring the city in 1896, Mark Twain wrote in his travelogue Following the Equator (1897) that ''Benares is older than history, older than tradition, older even than legend, and looks twice as old as all of them put together.'' The riverfront is lined with roughly 80 ghats, stepped masonry embankments leading down to the Ganga; Dashashwamedh and Manikarnika are among the most important, the latter a principal cremation ground. Mughal emperor Aurangzeb ordered the destruction of the Vishweshwar (Kashi Vishwanath) temple in 1669, and the Gyanvapi Mosque was raised on the site; the dispute over the ground remains legally contested today.\n\nThe present Kashi Vishwanath temple, enshrining one of the twelve jyotirlinga of Shiva, was built in 1780 by the Maratha queen Ahilyabai Holkar of Indore, immediately south of the mosque; Maharaja Ranjit Singh later gilded its spires with gold around 1835. About 10 km northeast at Sarnath (ancient Isipatana, the Deer Park), the Buddha delivered his first sermon, the Dhammacakkappavattana Sutta, setting the Wheel of Dharma in motion. Sarnath preserves the Gupta-era Dhamek Stupa and an Ashokan pillar (3rd century BCE); its four-lion Lion Capital, now in the Sarnath Museum, was adopted as the State Emblem of India. Alexander Cunningham began systematic excavations at Sarnath in the 1830s, work later carried forward under the Archaeological Survey of India, which maintains the site today.',
   'documented','temple_monument','timeless','varanasi',25.3109,83.0107,'featured',
   '[{"title": "Mark Twain, Following the Equator (1897) — full text", "url": "https://archive.org/details/followingequator00twai", "type": "archive"}, {"title": "Sarnath — Archaeological Survey of India (Sarnath Circle)", "url": "https://asi.nic.in/", "type": "website"}, {"title": "Diana L. Eck, Banaras: City of Light (Columbia University Press)", "url": "https://www.jstor.org/stable/j.ctt7zvqf2", "type": "book"}]',
   567),

  ('The Red Sandstone Buddhas: Mathura on the Yamuna, Where Krishna Was Born and the Kushanas Carved the Gods','mathura-kushana-sculpture-school-krishna-janmabhoomi',
   'On the Yamuna, Mathura is revered as Krishna''s birthplace and was the Kushana-era cradle of an indigenous red-sandstone sculpture school.',
   E'Mathura, on the right bank of the Yamuna in Uttar Pradesh, is venerated in Hindu tradition as the birthplace of Krishna; the Greek envoy Megasthenes (c. 300 BCE) recorded the city as ''Methora'' and Krishna worship there is attested from antiquity. The Krishna Janmasthan Temple Complex (Katra Keshav Dev) marks the traditional birth site; the modern complex was built between 1953 and 1982, on a site whose earlier temples were rebuilt and destroyed repeatedly, with the Shahi Eidgah mosque built adjacent in the late 17th century under Aurangzeb. Under the Kushana emperors Kanishka, Huvishka and Vasudeva (roughly 1st-3rd centuries CE), Mathura became the leading center of an indigenous Indian sculptural tradition, the Mathura school, producing some of the earliest anthropomorphic images of the Buddha alongside Brahmanical, Jain and folk (yaksha/yakshi) figures. The school''s signature material was the locally quarried mottled red sandstone (Sikri sandstone), giving its figures a warm tone distinct from the grey schist of the contemporaneous Gandhara school in the northwest.\n\nMathura sculptures often bear Brahmi inscriptions on their pedestals, providing dates, donors and deities, and the workshops exported images across north-central India. The Government Museum, Mathura was founded in 1874 by district collector F.S. Growse (originally the Curzon Museum of Archaeology) and holds the foremost collection of Mathura-school art. Its most famous object is the headless standing statue of Kanishka I (about 185 cm) from the Kushana dynastic shrine at Mat near Mathura, identified by a Brahmi inscription giving the royal titles ''maharaja rajatiraja devaputra Kanishka'' (great king, king of kings, son of god). The Mat shrine functioned as a southern Kushana royal cult sanctuary, paralleling the dynastic shrine at Surkh Kotal in Afghanistan.',
   'documented','archaeological','classical','mathura',27.4925,77.6736,'published',
   '[{"title": "Government Museum, Mathura - Wikipedia", "url": "https://en.wikipedia.org/wiki/Government_Museum,_Mathura", "type": "website"}, {"title": "Mathura - Wikipedia", "url": "https://en.wikipedia.org/wiki/Mathura", "type": "website"}, {"title": "Krishna Janmasthan Temple Complex - Wikipedia", "url": "https://en.wikipedia.org/wiki/Krishna_Janmasthan_Temple_Complex", "type": "website"}]',
   537),

  ('Saketa on the Sarayu: The Unconquerable City of the Ikshvakus','ayodhya-saketa-sarayu-ancient-city',
   'An ancient city on the Sarayu, capital of Kosala and setting of the Ramayana, revered as one of Hinduism''s seven sacred Saptapuri.',
   E'Ayodhya stands on the right bank of the Sarayu (Saryu) river in south-central Uttar Pradesh; the Sarayu is a stretch of the Ghaghara, formed in Bahraich district by the confluence of the Karnali (Ghaghara) and Mahakali (Sharda) rivers. In Hindu tradition it was the capital of the kingdom of Kosala, ruled by the solar Ikshvaku (Raghuvanshi) dynasty whose lineage included Harishchandra, Sagara, Bhagiratha, Raghu, Dasharatha and Rama. The Sanskrit epic Ramayana, attributed to the sage Valmiki, sets Rama''s birth and Dasharatha''s rule at Ayodhya; the name derives from Sanskrit for ''invincible'' or ''not to be fought against.'' Ayodhya is counted among the Sapta Puri, the seven sacred cities of Hinduism whose pilgrimage is believed to aid moksha; it also appears in Buddhist and Jain texts and is identified by Jains as the birthplace of five tirthankaras.\n\nHistorically the urban settlement was known as Saketa, mentioned in Sanskrit, Buddhist, Jain, Greek and Chinese sources; tradition holds it was renamed Ayodhya around the Gupta period. Archaeological excavations by Alexander Cunningham (1862-63), A.K. Narain of Banaras Hindu University (1969-70) and B.B. Lal under the ASI ''Archaeology of the Ramayana Sites'' project (1975-86) traced occupation back to roughly the 7th-6th century BCE, beginning with Northern Black Polished Ware. Saketa was an important early urban centre and came under Kushana rule in the 2nd century CE during the reign of Kanishka. Riverside pilgrimage sites along the Sarayu include Ram ki Paidi and Guptar Ghat, where an evening Saryu aarti is performed; under British rule the surrounding region was administered as Oudh (Awadh).',
   'documented','mythology_legend','timeless','ayodhya',26.7992,82.2044,'published',
   '[{"title": "Ayodhya | History, River, Ram Mandir, Map, & Facts | Encyclopaedia Britannica", "url": "https://www.britannica.com/place/Ayodhya", "type": "website"}, {"title": "Ayodhya — Wikipedia", "url": "https://en.wikipedia.org/wiki/Ayodhya", "type": "website"}, {"title": "Kosala | Mauryan Empire, Buddhism & Uttar Pradesh | Encyclopaedia Britannica", "url": "https://www.britannica.com/place/Kosala", "type": "website"}]',
   902),

  ('Where the Wheel of Dharma Was First Turned','sarnath-first-sermon-dhamek-stupa-lion-capital',
   'At Sarnath the Buddha preached his first sermon; here rise the Dhamek Stupa and Ashoka''s pillar whose Lion Capital became India''s emblem.',
   E'Sarnath, in the Deer Park about 8 km northeast of Varanasi, Uttar Pradesh, is revered as the site where Gautama Buddha delivered his first sermon after enlightenment, the Dhammacakkappavattana Sutta (''Setting in Motion of the Wheel of Dharma''), to his first five disciples. In that sermon the Buddha set out the Four Noble Truths and the Noble Eightfold Path and founded the sangha, the Buddhist monastic community. The Dhamek Stupa, a solid cylindrical tower roughly 28.5 m in diameter and about 33-43 m high, marks the traditional spot of the first sermon; its surviving stone facing carries Gupta-period (c. 5th-6th century CE) floral and geometric carving over a brick core whose origins go back to the Mauryan era. Around 250 BCE the Mauryan emperor Ashoka erected a monolithic polished Chunar sandstone pillar at Sarnath, inscribed in Brahmi script with an edict warning monks and nuns against creating schisms in the sangha; the broken lower shaft still stands at the site.\n\nThe pillar was crowned by the Lion Capital, four addorsed Asiatic lions on an abacus bearing a horse, bull, elephant and lion separated by 24-spoked wheels, above an inverted lotus, originally surmounted by a large Dharmachakra wheel. The Lion Capital and pillar fragments were unearthed in the 1904-05 excavations led by F. O. Oertel and are now displayed in the Sarnath Archaeological Museum, one of India''s oldest site museums. On 26 January 1950, when India became a republic, the Sarnath Lion Capital was adopted as the State Emblem of India, with the motto ''Satyameva Jayate'' added below; its wheel also inspired the Ashoka Chakra on the national flag. Sarnath had been noted as a Buddhist site by the Chinese pilgrim Xuanzang in the 7th century CE, and the broader complex includes monastery ruins, the Chaukhandi Stupa, and the shrine area excavated by the Archaeological Survey of India.',
   'documented','temple_monument','classical','sarnath',25.3808,83.0245,'featured',
   '[{"title": "Sarnath", "url": "https://en.wikipedia.org/wiki/Sarnath", "type": "website"}, {"title": "Lion Capital, Ashokan Pillar at Sarnath - Smarthistory", "url": "https://smarthistory.org/lion-capital-ashokan-pillar-at-sarnath/", "type": "article"}, {"title": "State Emblem of India", "url": "https://en.wikipedia.org/wiki/State_Emblem_of_India", "type": "website"}]',
   561),

  ('The Reclining Buddha of Kushinagar: Where the Sal Trees Witnessed the Last Breath','kushinagar-parinirvana-stupa-reclining-buddha',
   'Kushinagar marks the Buddha''s mahaparinirvana, where a Gupta-era reclining Buddha and the brick Parinirvana Stupa were unearthed by ASI in 1876-77.',
   E'Kushinagar (ancient Kushinara, capital of the Malla republic) is revered in Buddhist tradition as the place where Gautama Buddha attained mahaparinirvana at age 80, reclining between two sal trees; it is one of the four principal Buddhist pilgrimage sites alongside Lumbini, Bodh Gaya and Sarnath. The site was identified with Buddha''s death-place by Sir Alexander Cunningham, first Director-General of the Archaeological Survey of India, after the location had faded from memory following the decline of Buddhism in the region. Excavations supervised by A.C.L. Carlleyle of the ASI in 1876-77 exposed the main brick Parinirvana (Mahanirvana) Stupa and unearthed the monumental reclining Buddha statue, which was then restored in March 1877. The reclining Buddha is a 6.1 m (about 20 ft) monolithic sculpture of red sandstone, brought from Mathura and carved in the Gupta period (5th century CE); it shows the Buddha lying on his right side at the moment of death.\n\nAn inscription on the statue''s pedestal records that it was the gift of the monk Haribala to the monastery and that it was fashioned by the sculptor Dinna, dating the image to the 5th century CE. The Parinirvana Stupa was greatly enlarged and the temple reconstructed during the Gupta empire; tradition holds that Emperor Ashoka had earlier raised stupas and caityas at the site in the 3rd century BCE. The present whitewashed temple enshrining the reclining statue was built by the Government of India in 1956 to commemorate the 2,500th anniversary of the Buddha''s mahaparinirvana (2500 Buddhist Era). About 1.5 km east stands the Ramabhar Stupa (Mukutbandhana Chaitya), traditionally marking the spot where the Buddha was cremated by the Mallas.',
   'documented','archaeological','classical','kushinagar',26.741,83.888,'published',
   '[{"title": "Parinirvana Stupa - Wikipedia", "url": "https://en.wikipedia.org/wiki/Parinirvana_Stupa", "type": "website"}, {"title": "Mahanirvana Stupa - District Kushinagar, Government of Uttar Pradesh", "url": "https://kushinagar.nic.in/tourist-place/mahanirvana-stupa/", "type": "website"}, {"title": "Kushinagar - District Gorakhpur (Government of India tourism)", "url": "https://gorakhpur.nic.in/tourist-place/kushinagar/", "type": "website"}]',
   340),

  ('The King of Pilgrimage Sites: Where Three Rivers and Twelve Centuries Meet at Prayag','prayagraj-triveni-sangam-kumbh-ashoka-pillar',
   'At Prayag''s Triveni Sangam, the Ganga, Yamuna and mythic Sarasvati meet, drawing the vast Kumbh Mela beside Akbar''s fort and Ashoka''s pillar.',
   E'The Triveni Sangam at Prayagraj (Uttar Pradesh) is the confluence of the Ganga and Yamuna with the mythical, vanished Sarasvati; the visible meeting of the pale Ganga and bluer Yamuna lies near coordinates 25.43 N, 81.88 E. Revered as Tirtharaja or Prayagraj, the ''king of pilgrimage sites,'' the Sangam is named in the Vedas, Puranas and Mahabharata, and in tradition is where Brahma performed the Prakrishta Yajna that gave Prayag its name. The Sangam hosts the Kumbh Mela on a roughly 12-year cycle and the rarer Maha Kumbh; the 2025 Maha Kumbh ran 13 January to 26 February 2025 and drew official tallies of over 400 million bathers, billed as the largest human gathering on record, though it was marred by a fatal crowd crush on Mauni Amavasya (29 January). Overlooking the confluence on the Yamuna bank stands the Allahabad (Prayagraj) Fort, built by the Mughal emperor Akbar from 1583; reckoned his largest fort, it has been an Indian Army cantonment since 1947, with public access restricted to areas like the Patalpuri temple and the Akshayavat banyan.\n\nWithin the fort precincts is the Allahabad Pillar, a polished sandstone Mauryan column carrying edicts of Ashoka (3rd century BCE); scholars debate whether it stood originally at Kaushambi or here at Prayag. The same shaft bears the Prayag Prashasti, a classical Sanskrit eulogy in Brahmi script composed by the court poet Harisena celebrating the conquests of the Gupta emperor Samudragupta (4th century CE), plus later Persian inscriptions of the Mughal emperor Jahangir. The pillar was taken down and re-erected over the centuries; Captain Edward Smith restored it with a new lion capital around 1838, and it remains a key source for both Mauryan and Gupta history. Allahabad was officially renamed Prayagraj by the Uttar Pradesh government on 16 October 2018, restoring the city''s ancient Prayag identity ahead of the 2019 Kumbh.',
   'documented','cultural_festival','timeless','prayagraj',25.4225,81.8839,'published',
   '[{"title": "Allahabad Pillar (Pillars of Ashoka, Prayag Prashasti of Samudragupta)", "url": "https://en.wikipedia.org/wiki/Allahabad_Pillar", "type": "website"}, {"title": "Prayag Kumbh Mela", "url": "https://en.wikipedia.org/wiki/Prayag_Kumbh_Mela", "type": "website"}, {"title": "Maha Kumbh Mela 2025 - District Prayagraj, Government of Uttar Pradesh", "url": "https://prayagraj.nic.in/maha-kumbh-mela-2025/", "type": "website"}]',
   701),

  ('The Nawab''s Labyrinth and the Siege That Shook an Empire','lucknow-bara-imambara-residency-1857',
   'From Asaf-ud-Daula''s famine-relief Imambara and its maze to the Residency''s 1857 siege, Lucknow holds Awadh''s grandeur and its great revolt.',
   E'Lucknow was the capital of the Nawabs of Awadh (Oudh), a kingdom that rose as a semi-autonomous Mughal province in the 18th century before becoming a British vassal state. The Bara Imambara (Asafi Imambara) was commissioned in 1784 by Nawab Asaf-ud-Daula, the fourth Nawab of Awadh, partly as a famine-relief employment project; the architect is traditionally named as Kifayatullah, who is buried in the main hall. Its central vaulted hall, roughly 50 by 16 metres, is among the largest such halls supported without iron, stone or wooden beams, relying instead on interlocking brickwork. Above the chambers lies the Bhulbhulaiya, a labyrinth of interconnected passages and stairways linked by hundreds of near-identical doorways, created by the differing roof heights needed to lighten the structure.\n\nThe British Residency, built between roughly 1780 and 1800 on high ground above the Gomti River, housed the British Resident to the Nawab''s court. During the 1857 uprising the Residency was besieged from late May to November 1857; Chief Commissioner Sir Henry Lawrence was mortally wounded by shellfire in early July and command passed to Colonel John Inglis. A first relief force under Sir Henry Havelock and James Outram reached the compound on 25 September 1857 but was itself trapped; a second force under Sir Colin Campbell relieved and evacuated the garrison in November 1857. The Residency survives as a preserved ruin under the Archaeological Survey of India, with its shell-scarred walls, cemetery (including Lawrence''s grave) and 1857 memorial museum left largely as they stood.',
   'documented','freedom_struggle','colonial','lucknow',26.8692,80.9128,'published',
   '[{"title": "Lucknow Residency - Incredible India (Ministry of Tourism, Government of India)", "url": "https://www.incredibleindia.gov.in/en/uttar-pradesh/lucknow/lucknow-residency", "type": "website"}, {"title": "Siege of Lucknow - Encyclopaedia Britannica", "url": "https://www.britannica.com/event/Siege-of-Lucknow", "type": "article"}, {"title": "Bara Imambara - Wikipedia", "url": "https://en.wikipedia.org/wiki/Bara_Imambara", "type": "website"}]',
   716),

  ('The City of Victory: Akbar''s Red Sandstone Capital','fatehpur-sikri-akbar-mughal-capital',
   'Akbar''s planned red-sandstone capital, built from 1571 around the Sufi saint Salim Chishti, abandoned within a generation yet preserved whole.',
   E'Emperor Akbar (reigned 1556-1605) began building Fatehpur Sikri, the ''City of Victory'', as his Mughal capital around 1571 on a ridge southeast of an artificial lake in Agra District, Uttar Pradesh. Akbar founded the city to honour the Sufi saint Shaikh Salim Chishti of the Chishti order, who had foretold the birth of Akbar''s son and heir, the future emperor Jahangir. The Jama Masjid, one of the largest mosques in India, was the earliest major building completed on the summit around 1571-72. The marble Tomb of Salim Chishti stands within the mosque courtyard, completed about 1580-81 and further embellished under Jahangir around 1606; it is among the finest examples of Mughal marble carving and jali work.\n\nThe Buland Darwaza (''Lofty Gate''), roughly 40 metres high, was added around 1576-77 to commemorate Akbar''s successful Gujarat campaign of 1572-73. The capital served only briefly, being effectively abandoned around 1585 when Akbar moved his court toward the northwest, with water scarcity commonly cited as a factor; the surviving complex is built in a uniform red sandstone style blending Islamic, Persian and Hindu traditions. Fatehpur Sikri was inscribed as a UNESCO World Heritage Site in 1986 under cultural criteria (ii), (iii) and (iv), and the monuments are protected by the Archaeological Survey of India.',
   'documented','temple_monument','mughal','fatehpur-sikri',27.0975,77.6665,'featured',
   '[{"title": "Fatehpur Sikri - UNESCO World Heritage Centre", "url": "https://whc.unesco.org/en/list/255", "type": "unesco"}, {"title": "Fatehpur Sikri - Wikipedia", "url": "https://en.wikipedia.org/wiki/Fatehpur_Sikri", "type": "website"}, {"title": "Fatehpur Sikri | Akbar, Mughal Architecture, Foundation, & History - Britannica", "url": "https://www.britannica.com/place/Fatehpur-Sikri", "type": "article"}]',
   873),

  ('The Sand Temple of Rajasimha: Kanchipuram''s City of a Thousand Shrines','kanchipuram-kailasanathar-temple-and-the-city-of-a-thousand-temples',
   'In the Pallava capital and one of Hinduism''s seven moksha cities, the sandstone Kailasanathar temple anchors a town of shrines and silk looms.',
   E'Kanchipuram was the capital of the Pallava dynasty from roughly the 6th to 8th centuries CE and became a major center of religion, learning and commerce in South India. The Kailasanathar (Kailasanatha) temple, the oldest surviving structural temple in the city, was built around 700 CE by the Pallava king Narasimhavarman II, known as Rajasimha; the principal shrine is called Rajasimheswara, and his son Mahendravarman III added the front facade. The temple has a granite foundation to resist seepage and a sandstone superstructure, giving it the nickname the ''Sand Temple''; it is an early large-scale example of Dravidian (Dravida) architecture with characteristic rearing-lion (simha) pilasters. A high compound wall encloses 58 small cells, each holding a different form of Shiva, around the central sanctum; the temple carries inscriptions in Sanskrit using Grantha and Nagari scripts extolling Rajasimha''s titles.\n\nThe temple is protected as a Monument of National Importance by the Archaeological Survey of India and stands in western Kanchipuram near the Vegavathi river, about 75 km from Chennai. Kanchipuram is one of the Sapta Puri, the seven cities of Hinduism believed to grant moksha (liberation), named in the verse ''Ayodhya Mathura Maya Kashi Kanchi hy Avantika, Puri Dvaravati...''; it is the only South Indian city among the seven. Dense with temples dedicated chiefly to Shiva and Vishnu, including the Kamakshi Amman and Ekambareswarar temples, Kanchipuram is popularly called the ''city of a thousand temples.'' The town is equally renowned for its handwoven mulberry-silk Kanjeevaram (Kanchipuram) sarees, a craft tradition long intertwined with the city''s temple economy and pilgrim trade.',
   'documented','temple_monument','classical','kanchipuram',12.842306,79.689667,'featured',
   '[{"title": "Kailasanathar Temple, Kanchipuram - Wikipedia", "url": "https://en.wikipedia.org/wiki/Kailasanathar_Temple,_Kanchipuram", "type": "website"}, {"title": "Archaeological Survey of India - Chennai Circle (Centrally Protected Monuments, Tamil Nadu)", "url": "https://asi.nic.in/asi-circles/chennai/", "type": "archive"}, {"title": "Imperial Gazetteer of India: Conjeeveram (Kanchipuram), Digital South Asia Library", "url": "https://dsal.uchicago.edu/reference/gazetteer/", "type": "book"}]',
   396),

  ('The Hall of Consciousness: Where Shiva Dances and the Sanctum Holds Only Space','chidambaram-nataraja-temple-akasha-lingam',
   'Chidambaram''s Thillai Nataraja temple, the Chola family shrine, worships Shiva as cosmic dancer and as the formless space of the Chidambara Rahasyam.',
   E'The Thillai Nataraja Temple at Chidambaram, Tamil Nadu (Cuddalore district), is dedicated to Shiva as Nataraja, the cosmic dancer performing the Ananda Tandava, and the principal image in the Chit Sabha is a processional figure of Nataraja. The Cholas adopted Nataraja as their kuladeivam (family deity) and developed the stone temple from the 10th century onward; Parantaka Chola I (early 10th century) is credited with gilding the roof of the sanctum, and inscriptions tie early patronage to the Chola line. Kulottunga Chola I (reigned c. 1070-1120 CE) and his successors greatly expanded the complex, and the temple grew through the 12th-13th centuries with its towering gopurams, the thousand-pillared hall, and extensive stone sculpture. Chidambaram is one of the Pancha Bhoota Sthalam, the five elemental Shiva temples, representing akasha (space/ether); Shiva is venerated here not as a stone lingam but as the formless Akasha Lingam, making it the subtlest of these shrines.\n\nThe ''Chidambara Rahasyam'' (Secret of Chidambaram) is the temple''s central mystery: behind a black curtain symbolising maya, a space hung with golden bilva-leaf garlands is revealed, signifying the formless Brahman and the divine present yet unseen. The eastern gopuram carries carvings of all 108 karanas, the dance units codified in Bharata''s Natya Shastra, which form a foundation of the classical Bharatanatyam tradition. The temple is administered by the hereditary Dikshitar (Thillai Vazh Andhanar) Brahmin community, who serve as its priests and trustees. Located about 220 km south of Chennai, the roughly 40-acre walled complex with its concentric prakaras and gold-roofed Chit Sabha remains a living center of Shaiva worship and classical dance.',
   'documented','temple_monument','classical','chidambaram',11.39944,79.69333,'published',
   '[{"title": "Nataraja Temple, Chidambaram - Wikipedia", "url": "https://en.wikipedia.org/wiki/Nataraja_Temple,_Chidambaram", "type": "website"}, {"title": "Chidambaram - Wikipedia", "url": "https://en.wikipedia.org/wiki/Chidambaram", "type": "website"}, {"title": "Nataraja Temple, Chidambaram - Cuddalore District, Government of Tamil Nadu", "url": "https://cuddalore.nic.in/tourist-place/chidamabaram/", "type": "website"}]',
   689),

  ('The City of the Chola Who Conquered the Ganga','gangaikonda-cholapuram-rajendra-chola-capital-temple',
   'Rajendra Chola I''s imperial capital, crowned by a 55m Shiva temple raised to mark his Ganges victory and now a UNESCO Great Living Chola Temple.',
   E'Rajendra Chola I (reigned c. 1014-1044 CE) founded Gangaikonda Cholapuram around 1025 CE as a new Chola capital to commemorate his military campaign north to the Ganga, taking the title ''Gangaikonda Chola'' (the Chola who conquered the Ganga). Tradition holds that defeated northern kingdoms were made to carry Ganges water south, which was poured into a temple liquid-treasury tank (the Cholagangam), symbolising the conquest. The capital replaced Thanjavur as the seat of Chola power and remained a principal imperial centre for roughly two and a half centuries before decaying into a small village. The main surviving monument is the Brihadisvara (Gangaikondacholisvaram) temple, a Shiva temple completed around 1035 CE, deliberately modelled on the great Thanjavur temple built by Rajendra''s father Rajaraja I.\n\nIts vimana (sanctum tower) rises about 55 metres and is noted for recessed corners and a graceful upward-curving profile, contrasting with the straighter, more severe tower at Thanjavur. Apart from the temple, most of the city survives only as buried mounds, brick walls and pillar stumps; the royal palace and fortifications are largely lost. The temple is one of the UNESCO ''Great Living Chola Temples'' (World Heritage site no. 250), inscribed in 1987 with Gangaikondacholisvaram added as an extension in 2004 alongside the Airavatesvara temple at Darasuram. The site is administered as a protected monument and lies near Jayankondam in Ariyalur district, Tamil Nadu, with worship traditions keeping it a ''living'' temple.',
   'documented','temple_monument','classical','gangaikonda-cholapuram',11.2064,79.4483,'published',
   '[{"title": "Great Living Chola Temples - UNESCO World Heritage Centre", "url": "https://whc.unesco.org/en/list/250/", "type": "unesco"}, {"title": "Brihadisvara Temple, Gangaikonda Cholapuram - Wikipedia", "url": "https://en.wikipedia.org/wiki/Brihadisvara_Temple,_Gangaikonda_Cholapuram", "type": "website"}, {"title": "Gangaikonda Cholapuram - Wikipedia", "url": "https://en.wikipedia.org/wiki/Gangaikonda_Cholapuram", "type": "website"}]',
   929),

  ('The Thousand-Pillar Corridor at the Edge of the Sea','rameswaram-ramanathaswamy-longest-corridor',
   'Rameswaram''s Ramanathaswamy temple holds the world''s longest temple corridor, anchoring an island that is both a Jyotirlinga and a Char Dham shrine.',
   E'The Ramanathaswamy temple on Pamban (Rameswaram) Island, Tamil Nadu, is dedicated to Shiva and is counted among the twelve Jyotirlinga shrines and the four Char Dham pilgrimage sites (with Badrinath, Dwarka and Puri). The temple is an exemplar of Dravidian architecture; the Pandya dynasty expanded it in the 12th century, and rulers of the Jaffna kingdom are credited with renovating the sanctum. Its third (outer) corridor, widely cited as the longest temple corridor in the world, runs roughly 197 metres on its longer arms with about 1,212 carved granite pillars set on a raised platform. The famous third corridor is attributed to the Sethupathi ruler Muthuramalinga Sethupathi in the later 18th century, while Madurai Nayaka patrons contributed sculptural columns.\n\nThe island is linked to the Ramayana tradition: Rama is said to have worshipped Shiva here to atone after the war in Lanka, giving the deity the name Ramanatha (''lord of Rama''). Off Dhanushkodi at the island''s tip lies Adam''s Bridge (Ram Setu), a roughly 48-km chain of natural limestone shoals stretching toward Mannar Island, Sri Lanka, where the sea is mostly under a metre deep. Pamban Island, the largest island in Tamil Nadu, was connected to the mainland at Mandapam by the Pamban railway bridge opened in 1914; a new vertical-lift sea bridge opened for traffic in 2025.',
   'documented','temple_monument','medieval','rameswaram',9.2881,79.3174,'featured',
   '[{"title": "Ramanathaswamy Temple - Wikipedia", "url": "https://en.wikipedia.org/wiki/Ramanathaswamy_Temple", "type": "website"}, {"title": "Rameswaram - Wikipedia", "url": "https://en.wikipedia.org/wiki/Rameswaram", "type": "website"}, {"title": "Adam''s Bridge - Wikipedia", "url": "https://en.wikipedia.org/wiki/Adam%27s_Bridge", "type": "website"}]',
   597)
) as v(title, slug, summary, content, story_type, category, era, town_slug, lat, lng, status, sources, views)
join public.towns t on t.slug = v.town_slug
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- 2. Tags for the new stories (idempotent)
-- ---------------------------------------------------------------------------
insert into public.story_tags (story_id, tag)
select s.id, x.tag
from (values
  ('varanasi-kashi-city-of-light-ganga-ghats','kashi'),
  ('varanasi-kashi-city-of-light-ganga-ghats','ganga-ghats'),
  ('varanasi-kashi-city-of-light-ganga-ghats','kashi-vishwanath'),
  ('varanasi-kashi-city-of-light-ganga-ghats','sarnath'),
  ('mathura-kushana-sculpture-school-krishna-janmabhoomi','kushana'),
  ('mathura-kushana-sculpture-school-krishna-janmabhoomi','mathura-school'),
  ('mathura-kushana-sculpture-school-krishna-janmabhoomi','krishna'),
  ('mathura-kushana-sculpture-school-krishna-janmabhoomi','yamuna'),
  ('ayodhya-saketa-sarayu-ancient-city','ramayana'),
  ('ayodhya-saketa-sarayu-ancient-city','sarayu'),
  ('ayodhya-saketa-sarayu-ancient-city','kosala'),
  ('ayodhya-saketa-sarayu-ancient-city','saptapuri'),
  ('sarnath-first-sermon-dhamek-stupa-lion-capital','buddhism'),
  ('sarnath-first-sermon-dhamek-stupa-lion-capital','ashoka'),
  ('sarnath-first-sermon-dhamek-stupa-lion-capital','mauryan'),
  ('sarnath-first-sermon-dhamek-stupa-lion-capital','national-emblem'),
  ('kushinagar-parinirvana-stupa-reclining-buddha','buddhism'),
  ('kushinagar-parinirvana-stupa-reclining-buddha','mahaparinirvana'),
  ('kushinagar-parinirvana-stupa-reclining-buddha','gupta'),
  ('kushinagar-parinirvana-stupa-reclining-buddha','stupa'),
  ('prayagraj-triveni-sangam-kumbh-ashoka-pillar','kumbh-mela'),
  ('prayagraj-triveni-sangam-kumbh-ashoka-pillar','triveni-sangam'),
  ('prayagraj-triveni-sangam-kumbh-ashoka-pillar','ashoka-pillar'),
  ('prayagraj-triveni-sangam-kumbh-ashoka-pillar','prayagraj'),
  ('lucknow-bara-imambara-residency-1857','nawabi awadh'),
  ('lucknow-bara-imambara-residency-1857','1857 uprising'),
  ('lucknow-bara-imambara-residency-1857','bara imambara'),
  ('lucknow-bara-imambara-residency-1857','lucknow residency'),
  ('fatehpur-sikri-akbar-mughal-capital','mughal'),
  ('fatehpur-sikri-akbar-mughal-capital','akbar'),
  ('fatehpur-sikri-akbar-mughal-capital','unesco'),
  ('fatehpur-sikri-akbar-mughal-capital','architecture'),
  ('kanchipuram-kailasanathar-temple-and-the-city-of-a-thousand-temples','pallava'),
  ('kanchipuram-kailasanathar-temple-and-the-city-of-a-thousand-temples','temple'),
  ('kanchipuram-kailasanathar-temple-and-the-city-of-a-thousand-temples','silk'),
  ('kanchipuram-kailasanathar-temple-and-the-city-of-a-thousand-temples','sapta-puri'),
  ('chidambaram-nataraja-temple-akasha-lingam','chola'),
  ('chidambaram-nataraja-temple-akasha-lingam','nataraja'),
  ('chidambaram-nataraja-temple-akasha-lingam','shaivism'),
  ('chidambaram-nataraja-temple-akasha-lingam','pancha-bhoota'),
  ('gangaikonda-cholapuram-rajendra-chola-capital-temple','chola'),
  ('gangaikonda-cholapuram-rajendra-chola-capital-temple','rajendra-chola'),
  ('gangaikonda-cholapuram-rajendra-chola-capital-temple','unesco'),
  ('gangaikonda-cholapuram-rajendra-chola-capital-temple','shiva-temple'),
  ('rameswaram-ramanathaswamy-longest-corridor','rameswaram'),
  ('rameswaram-ramanathaswamy-longest-corridor','ramanathaswamy'),
  ('rameswaram-ramanathaswamy-longest-corridor','jyotirlinga'),
  ('rameswaram-ramanathaswamy-longest-corridor','char-dham')
) as x(story_slug, tag)
join public.stories s on s.slug = x.story_slug
where not exists (
  select 1 from public.story_tags st where st.story_id = s.id and st.tag = x.tag
);

-- ============================================================================
-- 3. Summary
-- ============================================================================
select 'states' as entity, count(*) as total from public.states
union all select 'towns',     count(*) from public.towns
union all select 'stories',   count(*) from public.stories
union all select 'legends',   count(*) from public.stories where story_type = 'legend'
union all select 'festivals', count(*) from public.festivals
union all select 'timeline',  count(*) from public.town_timeline_events;
-- ============================================================================
