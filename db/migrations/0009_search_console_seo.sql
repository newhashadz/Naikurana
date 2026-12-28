-- 28 Dec 2026: on-page SEO from the first real Google data (Search Console, 18 to 26 Dec): 1,450 views, 27 clicks.
-- Titles and descriptions now use the words people type (powder, uses, price, in Tamil, parippu).
-- New guides (parippu, English and Malayalam) come from the seed. Text edited in the admin is left alone.
update pages p set seo = p.seo || jsonb_build_object('title', v.t, 'description', v.d), updated_at = now()
from (values
 ('', 'What is Naikurana? The velvet bean seed from our own farm in Kannur, made into an easy herbal health drink for the whole family. Delivery across India.', 'Naikurana (നായ്ക്കുരണ) Powder: What It Is, Uses, Price', 'Naikurana is velvet bean powder from our own farm in Kannur, Kerala. See what it is, how families take it, and packs from ₹1,300. Delivered worldwide.'),
 ('benefits', 'Naikurana benefits for men, women, elderly parents and children: memory, brain power, strength, work efficiency and vitality, from one natural seed.', 'Naikurana Powder Benefits for Men, Women and Elders', 'Naikurana powder benefits, explained honestly: strength, stamina, memory and daily energy for men, women and elderly parents, and who should not take it.'),
 ('how-to-use', 'Take Naikurana twice a day: in the morning on an empty stomach and at night after dinner. How to prepare it, family servings, diet and who should not take it.', 'How to Use Naikurana Powder: Dosage, Milk and Timing', 'How to use Naikurana powder: twice a day in milk or warm water, morning on an empty stomach and at night. Servings, diet tips and who should avoid it.'),
 ('shop/naikurana', 'Buy Naikurana from our own farm in Kannur, Kerala. 1-month and 3-month packs. Pay by UPI. Delivery across India.', 'Buy Naikurana Powder Online | From Our Farm, from ₹1,300', 'Buy Naikurana powder from our own farm in Kannur, lab-tested in every batch. 1 month ₹1,300, 3 months ₹3,600. Free delivery in Kerala, ₹100 elsewhere in India.'),
 ('how-to-grow-naikurana', 'A short guide to growing Naikurana (Mucuna pruriens, velvet bean): climate, sowing, support, care and harvest, from our farm in Kannur.', 'Naikurana Plant: How to Grow Mucuna Pruriens in Kerala', 'The Naikurana plant (Mucuna pruriens, velvet bean) from seed to pod: climate, sowing, support, care and harvest, from our own farm in Kannur, Kerala.'),
 ('international', 'Living in the Gulf or abroad? Order Naikurana for your family in India, or ask us about delivery outside India by WhatsApp.', 'Order Naikurana From Abroad: Gulf, UK, US', 'We courier Naikurana worldwide. Order for your family in India, or message us on WhatsApp for the delivery charge to the Gulf, UK, US or your country.')
) as v(slug, old_d, t, d) where p.slug = v.slug and p.seo->>'description' = v.old_d;

update articles set title = $nk$Naikurana in English, Tamil, Hindi, Malayalam and Other Languages$nk$, excerpt = $nk$Naikurana is velvet bean in English, poonaikkali in Tamil and kaunch beej in Hindi. Every name in one table, with podi and parippu explained.$nk$, seo = $nk${"title":"Naikurana in English, Tamil, Hindi and Malayalam","description":"Naikurana is velvet bean in English, poonaikkali (பூனைக்காலி) in Tamil and kaunch beej in Hindi. See the names in 9 languages, and what podi and parippu mean."}$nk$::jsonb, faqs = $nk$[{"q":"What is Naikurana called in English?","a":"Velvet bean. It is also called cowhage or cowitch, and the botanical name is Mucuna pruriens."},{"q":"What is Naikurana podi in Tamil?","a":"Poonaikkali podi. The plant is called poonaikkali (பூனைக்காலி) in Tamil, and podi means powder."},{"q":"What is Naikurana called in Hindi?","a":"Kaunch, and the seed is kaunch beej (कौंच बीज)."},{"q":"What is Naikurana parippu?","a":"Parippu is the seed inside the pod. After de-hairing and processing it is milled into podi, the powder."}]$nk$::jsonb, sources = $nk$[{"label":"University of Melbourne: Multilingual Multiscript Plant Name Database, Mucuna","url":"https://plantnames.unimelb.edu.au/Sorting/Mucuna.html"}]$nk$::jsonb, tags = array['naikurana in tamil', 'naikurana in malayalam', 'naikurana podi'], updated_at = now(), body_md = $nk$**Quick answer:** Naikurana (നായ്ക്കുരണ) is called **velvet bean** or cowhage in English, **poonaikkali** (பூனைக்காலி) in Tamil and **kaunch** or **kaunch beej** (कौंच बीज) in Hindi. The botanical name is *Mucuna pruriens*. They are all the same plant.

| Language | Name |
|---|---|
| Malayalam | Naikurana, Naikkurana (നായ്ക്കുരണ) |
| English | Velvet bean, cowhage, cowitch |
| Botanical | *Mucuna pruriens* |
| Tamil | Poonaikkali, Punaikkali (பூனைக்காலி) |
| Hindi | Kaunch, kaunch beej, kevanch (कौंच बीज, केवांच) |
| Sanskrit (Ayurveda) | Kapikacchu, Atmagupta (कपिकच्छु, आत्मगुप्ता) |
| Kannada | Nasugunni (ನಸುಗುನ್ನಿ) |
| Telugu | Dulagondi (దూలగొండి) |
| Marathi | Khazrikuiri, Kavachkuili (खाजरीकुइरी, कवचकुइली) |
| Bengali | Alkushi (আলকুশি) |

## What is Naikurana in English?
The common English name is **velvet bean**, after the soft-looking hairs on the pod. Older books call it cowhage or cowitch. On a label you will often see the botanical name, *Mucuna pruriens*. Read the [complete guide to Mucuna pruriens](/learn/mucuna-pruriens-velvet-bean).

## What is Naikurana in Tamil?
In Tamil the plant is **poonaikkali** (பூனைக்காலி), also written poonaikali or punaikkali. So Naikurana podi is the powder of poonaikkali seed.

## What is Naikurana in Hindi?
In Hindi it is **kaunch** or **kevanch**, and the seed is **kaunch beej** (कौंच बीज). Ayurvedic shops may also label it kapikachu.

## What do podi and parippu mean?
- **Naikurana podi:** the powder. *Podi* means powder in Malayalam and Tamil.
- **Naikurana parippu:** the seed, before it is milled. See [Naikurana parippu: benefits, uses and price](/learn/naikurana-parippu-seed).

## Why "Naikurana"?
The hairs on the pod lie flat like a dog's fur. In Malayalam, *nāy* means dog, and so the plant came to be called Naikurana.

## Other spellings
You will also see Naikkurana, Naikurna, Naikuruna, Naykurana and Nayakorna. They all mean the same plant.

## Which name should you look for on a pack?
Check for the botanical name *Mucuna pruriens*, because local names can be spelled in many ways. Then use our [7 checks for real Naikurana](/real-naikurana). You can also read [what Naikurana is](/), [how to use the powder](/how-to-use), or see [our packs and prices](/shop/naikurana).$nk$
where slug = 'naikurana-in-english-hindi-tamil' and md5(body_md) = '77bf23ec3e743b71d1a0674930fba55d';

update articles set title = $nk$Mucuna Pruriens (Velvet Bean): A Complete Guide$nk$, excerpt = $nk$What Mucuna pruriens is, where it grows, what is in the seed, and how families in Kerala take it as Naikurana.$nk$, seo = $nk${"title":"Mucuna Pruriens (Velvet Bean): Uses, Names and Safety","description":"What Mucuna pruriens is, its common names, what the seed holds, how it is taken in milk, and who should avoid it. From growers in Kannur, Kerala."}$nk$::jsonb, faqs = $nk$[{"q":"Is Mucuna pruriens the same as Naikurana?","a":"Yes. Naikurana is the Malayalam name for Mucuna pruriens, the velvet bean."},{"q":"What is the common name of Mucuna pruriens?","a":"Velvet bean in English, Naikurana in Malayalam, poonaikkali in Tamil and kaunch in Hindi."},{"q":"What is Mucuna pruriens used for?","a":"The processed seed is taken as a herbal food supplement in milk or warm water. In Ayurveda it is placed among the foods for strength and vitality. The vine is also grown to enrich farm soil."},{"q":"Can I eat the raw seed?","a":"No. Raw seed holds its full L-DOPA and other compounds that upset digestion. Use only de-haired, processed seed."}]$nk$::jsonb, sources = sources, tags = tags, updated_at = now(), body_md = $nk$**Quick answer:** *Mucuna pruriens*, the velvet bean, is a tropical climbing bean. Its seed holds about 37 g of protein and 19 g of fibre per 100 g, plus natural L-DOPA. In Kerala it is called Naikurana, and families take the processed powder in warm milk.

*Mucuna pruriens* is a climbing bean plant of the tropics. In English it is called the **velvet bean** or cowhage; in Kerala it is **Naikurana** (നായ്ക്കുരണ); in Hindi, **kaunch beej**; and in Ayurveda, **kapikacchu**. See [its name in 9 languages](/learn/naikurana-in-english-hindi-tamil).

## Where it grows
The vine grows across the warm tropical belt: India and Sri Lanka, Southeast Asia, Africa and Central and South America. Plants from tropical hilly land, like the slopes of Kerala's Western Ghats, are known for the richest seed.

## The pod and the seed
The plant carries curved pods, about 5 to 10 cm long, covered in fine golden-brown hairs. Those hairs cause strong itching, which is why the seed must be carefully de-haired. Inside are glossy seeds marked like a quail egg.

## What is in the seed
- **Natural L-DOPA**, the building block your body uses to make dopamine. Our lab measured 3.61 to 4.88% in our seed.
- **Plant protein**: about 37 g per 100 g.
- **Dietary fibre**: about 19 g per 100 g.

## How it is traditionally taken
In Ayurveda, kapikacchu belongs to the *vajikarana* (vitality) and *balya* (strength) traditions. Today families take it as a **herbal food supplement**: a warm cup in the morning on an empty stomach and another at night, in milk or warm water. See [how to use the powder](/how-to-use).

## Who should not take it
Pregnant women and breastfeeding mothers. If you are under a doctor's care for a long-term condition, check with your doctor first. People on tablets for Parkinson's or mental health should not start it without their doctor. Read [is Mucuna pruriens safe?](/learn/mucuna-pruriens-side-effects)

## How to choose a good one
Look for a named farm, de-haired seed, L-DOPA stated per serving, a lab report for your batch, an FSSAI number, full ingredients and a real address. See our [7 checks](/real-naikurana).$nk$
where slug = 'mucuna-pruriens-velvet-bean' and md5(body_md) = '9e24a1e6f044d52840338786100fec33';

-- Keyword plan: searches Google already shows us for. One page owns each.
insert into seo_keywords (keyword, cluster, intent, target_url, priority, compliance, status, notes)
select v.k, v.c, 'informational', v.u, 'P1', 'low', 'written', 'Real Google search, Dec 2026.' from (values
 ('naikurana powder benefits','Brand','/benefits'),
 ('naikurana powder use','Use','/how-to-use'),
 ('naikurana in tamil','Botanical','/learn/naikurana-in-english-hindi-tamil'),
 ('naikurana in malayalam','Botanical','/learn/naikurana-in-english-hindi-tamil'),
 ('naikurana podi','Botanical','/learn/naikurana-in-english-hindi-tamil'),
 ('naikurana plant','Farm','/how-to-grow-naikurana'),
 ('naikurana parippu','Botanical','/learn/naikurana-parippu-seed'),
 ('naikurana seed','Farm','/learn/naikurana-parippu-seed'),
 ('നായ്ക്കുരണ പരിപ്പ് വില','Malayalam','/learn/naikurana-parippu-malayalam'),
 ('നായ്ക്കുരണ പരിപ്പ്','Malayalam','/learn/naikurana-parippu-malayalam')
) as v(k, c, u)
on conflict (keyword) do update set target_url = excluded.target_url, status = 'written', priority = 'P1', updated_at = now();

-- The scheduled writer must not write these again.
update ai_blog_topics set status = 'done', done_at = now() where status = 'queued' and lower(keyword) in ('naikurana parippu', 'naikurana seed', 'naikurana in tamil', 'നായ്ക്കുരണ പരിപ്പ്');
