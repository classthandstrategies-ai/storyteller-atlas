-- ============================================================================
-- Storyteller Atlas -- Factual Heritage Data (ADDITIVE SEED, Part 5)
-- Final five: a cited story for the last towns that had none -- the Northeast
-- and Himalayan places (Gangtok, Mawlynnong, Ziro, Khajjiar, Aizawl) that the
-- earlier seeds added as locations but never gave a story of their own.
-- Idempotent (stories on conflict (slug) do nothing; tags guarded). Run after
-- seed_factual_2.sql in the Supabase SQL Editor.
-- ============================================================================

do $$
begin
  if not exists (select 1 from public.profiles where id='00000000-0000-0000-0000-000000000001') then
    raise exception 'Curator profile missing. Run supabase/schema.sql first.';
  end if;
end $$;

insert into public.stories
  (title, slug, summary, content, story_type, category, era,
   author_id, town_id, latitude, longitude, status, sources, view_count)
select v.title, v.slug, v.summary, v.content, v.story_type, v.category, v.era,
       '00000000-0000-0000-0000-000000000001'::uuid, t.id, v.lat, v.lng, v.status,
       v.sources::jsonb, v.views
from (values
  ('Gangtok: Capital of the Chogyal Kingdom Beneath Kanchenjunga','gangtok-namgyal-chogyal-monasteries',
   'The hill capital of the former Buddhist kingdom of Sikkim, ringed by monasteries beneath the world''s third-highest peak.',
   E'Gangtok rose to prominence as the capital of Sikkim, the Himalayan kingdom ruled from 1642 until 1975 by the Buddhist Namgyal dynasty, whose rulers bore the title Chogyal (''righteous king''). The town climbs a steep ridge in the eastern Himalayas, looking out toward Kanchenjunga, the world''s third-highest mountain and Sikkim''s guardian deity. Its Tsuglakhang, the royal chapel within the former palace grounds, and the Enchey Monastery, founded in the Nyingma tradition in the early 20th century, anchor the town''s Buddhist life.\n\nThe Do-drul Chorten, a great white stupa built in 1945 by the head of the Nyingma order, is encircled by prayer wheels and surrounded by chortens. A short distance away stands Rumtek Monastery, re-established in the 1960s as the seat in exile of the Karmapa, head of the Karma Kagyu school of Tibetan Buddhism. Sikkim joined the Indian Union in 1975, and Gangtok is today the state capital.',
   'documented','temple_monument','medieval','gangtok',27.3389,88.6065,'featured',
   '[{"title": "Imperial Gazetteer of India, vol. 22 (Sikkim)", "url": "https://dsal.uchicago.edu/reference/gazetteer/", "type": "book"}, {"title": "Sikkim | Encyclopaedia Britannica", "url": "https://www.britannica.com/place/Sikkim", "type": "website"}]',
   512),

  ('Mawlynnong: The Khasi Village That Tends Its Own Earth','mawlynnong-khasi-village-root-bridge',
   'An East Khasi Hills village famed for community cleanliness, matrilineal Khasi custom, and the living root bridges of the rainforest.',
   E'Mawlynnong, a Khasi village in the East Khasi Hills of Meghalaya near the Bangladesh border, became widely known in the 2000s as one of the cleanest villages in Asia, the result of a long community practice of sweeping paths, composting waste and weaving bamboo dustbins. Like Khasi society generally, the village is matrilineal: lineage and ancestral property pass through women, and the youngest daughter (the khatduh) is the custodian of the family home. The surrounding hills are among the wettest places on earth, and Khasi communities here train the aerial roots of the rubber fig into living root bridges; one spans a stream at nearby Riwai.\n\nA tall bamboo ''sky view'' platform lets visitors look out over the canopy toward the plains of Bangladesh. The village''s reputation has made it a model in conversations about community-led sanitation in rural India. Its way of life reflects centuries of Khasi adaptation to a steep, rain-soaked landscape.',
   'documented','natural_history','timeless','mawlynnong',25.2027,91.9166,'featured',
   '[{"title": "Meghalaya Tourism — Mawlynnong", "url": "https://meghalayatourism.in/", "type": "website"}, {"title": "Living Root Bridge Cultural Landscapes (UNESCO Tentative List)", "url": "https://whc.unesco.org/en/tentativelists/6593/", "type": "unesco"}]',
   597),

  ('The Apatani Plateau: A Valley Farmed for Centuries','ziro-apatani-cultural-landscape',
   'A green Arunachal valley where the Apatani people grow rice and fish together in one of India''s most admired traditional farming systems.',
   E'The Ziro valley, on a plateau in the Lower Subansiri district of Arunachal Pradesh, is the home of the Apatani people, who have farmed it intensively for generations without shifting cultivation. Their signature system raises wet rice and fish together in the same flooded fields (paddy-cum-pisciculture), with finger millet grown on the bunds — a model of sustainable agriculture studied well beyond India. Bamboo and pine groves, sacred sites and a tightly managed irrigation network make up a cultural landscape placed on India''s UNESCO World Heritage Tentative List in 2014.\n\nOlder Apatani women were traditionally recognised by facial tattoos and large cane nose-plugs (yaping hullo), a custom now discontinued among younger generations. Community life turns on festivals such as Myoko and the agricultural Dree, and in recent years the valley has hosted the popular Ziro Festival of Music. The Apatani are regarded as among the most settled and organised of Arunachal''s many communities.',
   'documented','cultural_festival','timeless','ziro',27.5447,93.8281,'published',
   '[{"title": "Apatani Cultural Landscape — UNESCO World Heritage Tentative List", "url": "https://whc.unesco.org/en/tentativelists/5893/", "type": "unesco"}, {"title": "Arunachal Pradesh Tourism — Ziro", "url": "https://arunachaltourism.com/", "type": "website"}]',
   916),

  ('Khajjiar: The Serpent God''s Meadow in the Deodar','khajjiar-khajji-nag-temple-meadow',
   'A saucer of green ringed by deodar in the Chamba hills, named for the 12th-century Khajji Nag temple at its edge.',
   E'Khajjiar is a high glade in the Chamba district of Himachal Pradesh, a saucer-shaped meadow ringed by dense deodar cedar with a small lake and a floating patch of weed at its centre. The place takes its name from the Khajji Nag temple at its edge, dedicated to the serpent deity Khajji Nag and generally dated to around the 12th century. The temple combines stone construction with the carved-timber craft typical of the Chamba hill kingdoms, and its mandapa holds wooden images including figures of the Pandavas.\n\nThe wider region was governed for centuries by the rajas of Chamba, one of the oldest hill states of the western Himalayas. In 1992 a Swiss diplomat declared Khajjiar a ''Mini Switzerland of India'' and placed a marker giving its distance from Switzerland, a tag that has stuck with visitors. The meadow and temple lie within reach of the colonial hill station of Dalhousie.',
   'documented','temple_monument','medieval','khajjiar',32.5482,76.0577,'published',
   '[{"title": "Imperial Gazetteer of India, vol. 9 (Chamba State)", "url": "https://dsal.uchicago.edu/reference/gazetteer/", "type": "book"}, {"title": "Himachal Pradesh Tourism — Khajjiar", "url": "https://himachaltourism.gov.in/", "type": "website"}]',
   552),

  ('Aizawl: The Ridge City of the Mizo','aizawl-mizo-welsh-mission-chapchar-kut',
   'Mizoram''s hilltop capital, where late-colonial Welsh missions reshaped the Lushai Hills and Mizo festival culture endures.',
   E'Aizawl, capital of Mizoram, spreads along a long ridge in the hills of the northeast, its houses stacked down steep slopes that were once the heart of the Lushai Hills. After the British annexed the Lushai Hills in the 1890s, Welsh Presbyterian and Baptist missionaries arrived, and within a few generations Christianity and near-universal literacy transformed Mizo society. The missionaries J. H. Lorrain and F. W. Savidge devised a Roman-script orthography for the Mizo language in 1894, the basis of writing and education still used today.\n\nMizoram now has one of the highest literacy rates in India, and the great majority of its people are Christian. Mizo cultural identity remains vivid in festivals such as Chapchar Kut, celebrated in spring with the bamboo dance Cheraw, in which dancers step between clapping bamboo poles. Aizawl is the political, religious and cultural centre of the Mizo people.',
   'documented','colonial_era','colonial','aizawl',23.7271,92.7176,'published',
   '[{"title": "Imperial Gazetteer of India, vol. 16 (Lushai Hills)", "url": "https://dsal.uchicago.edu/reference/gazetteer/", "type": "book"}, {"title": "Mizoram | Encyclopaedia Britannica", "url": "https://www.britannica.com/place/Mizoram", "type": "website"}]',
   954)
) as v(title, slug, summary, content, story_type, category, era, town_slug, lat, lng, status, sources, views)
join public.towns t on t.slug = v.town_slug
on conflict (slug) do nothing;

insert into public.story_tags (story_id, tag)
select s.id, x.tag
from (values
  ('gangtok-namgyal-chogyal-monasteries','sikkim'),
  ('gangtok-namgyal-chogyal-monasteries','namgyal'),
  ('gangtok-namgyal-chogyal-monasteries','buddhism'),
  ('gangtok-namgyal-chogyal-monasteries','monastery'),
  ('mawlynnong-khasi-village-root-bridge','khasi'),
  ('mawlynnong-khasi-village-root-bridge','matrilineal'),
  ('mawlynnong-khasi-village-root-bridge','root-bridge'),
  ('mawlynnong-khasi-village-root-bridge','meghalaya'),
  ('ziro-apatani-cultural-landscape','apatani'),
  ('ziro-apatani-cultural-landscape','cultural-landscape'),
  ('ziro-apatani-cultural-landscape','rice-fish'),
  ('ziro-apatani-cultural-landscape','arunachal'),
  ('khajjiar-khajji-nag-temple-meadow','chamba'),
  ('khajjiar-khajji-nag-temple-meadow','khajji-nag'),
  ('khajjiar-khajji-nag-temple-meadow','deodar'),
  ('khajjiar-khajji-nag-temple-meadow','meadow'),
  ('aizawl-mizo-welsh-mission-chapchar-kut','mizo'),
  ('aizawl-mizo-welsh-mission-chapchar-kut','welsh-mission'),
  ('aizawl-mizo-welsh-mission-chapchar-kut','chapchar-kut'),
  ('aizawl-mizo-welsh-mission-chapchar-kut','lushai-hills')
) as x(story_slug, tag)
join public.stories s on s.slug = x.story_slug
where not exists (select 1 from public.story_tags st where st.story_id=s.id and st.tag=x.tag);

select 'towns' as entity, count(*) as total from public.towns
union all select 'stories', count(*) from public.stories
union all select 'towns_without_story', count(*) from public.towns t where not exists (select 1 from public.stories s where s.town_id=t.id);
