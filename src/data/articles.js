// Seed Learn articles (Doc 49 §12 queue). More are drafted from Admin → AI blog, then reviewed by a person.
import { ARTICLES_2 } from './articles-2.js';
import { ARTICLES_3 } from './articles-3.js';
import { ARTICLES_4 } from './articles-4.js';
import { ARTICLES_ML } from './articles-ml.js';
import { ARTICLES_TA } from './articles-ta.js';
export const ARTICLES = [
  {
    slug: 'mucuna-pruriens-velvet-bean', category: 'Science', title: 'Mucuna Pruriens (Velvet Bean): A Complete Guide',
    excerpt: 'What Mucuna pruriens is, where it grows, what is in the seed, and how families in Kerala take it as Naikurana.',
    target_keyword: 'mucuna pruriens', related_page: '/science/l-dopa-and-dopamine', cover: 'pods',
    seo: { title: 'Mucuna Pruriens (Velvet Bean): Uses, Names and Safety', description: 'What Mucuna pruriens is, its common names, what the seed holds, how it is taken in milk, and who should avoid it. From growers in Kannur, Kerala.' },
    body_md: `**Quick answer:** *Mucuna pruriens*, the velvet bean, is a tropical climbing bean. Its seed holds about 37 g of protein and 19 g of fibre per 100 g, plus natural L-DOPA. In Kerala it is called Naikurana, and families take the processed powder in warm milk.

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
Look for a named farm, de-haired seed, L-DOPA stated per serving, a lab report for your batch, an FSSAI number, full ingredients and a real address. See our [7 checks](/real-naikurana).`,
    faqs: [
      { q: 'Is Mucuna pruriens the same as Naikurana?', a: 'Yes. Naikurana is the Malayalam name for Mucuna pruriens, the velvet bean.' },
      { q: 'What is the common name of Mucuna pruriens?', a: 'Velvet bean in English, Naikurana in Malayalam, poonaikkali in Tamil and kaunch in Hindi.' },
      { q: 'What is Mucuna pruriens used for?', a: 'The processed seed is taken as a herbal food supplement in milk or warm water. In Ayurveda it is placed among the foods for strength and vitality. The vine is also grown to enrich farm soil.' },
      { q: 'Can I eat the raw seed?', a: 'No. Raw seed holds its full L-DOPA and other compounds that upset digestion. Use only de-haired, processed seed.' },
    ],
  },
  {
    slug: 'naikurana-in-english-hindi-tamil', category: 'Family', title: 'Naikurana in English, Tamil, Hindi, Malayalam and Other Languages',
    excerpt: 'Naikurana is velvet bean in English, poonaikkali in Tamil and kaunch beej in Hindi. Every name in one table, with podi and parippu explained.',
    target_keyword: 'naikurana in english', related_page: '/', cover: 'seeds', tags: ['naikurana in tamil', 'naikurana in malayalam', 'naikurana podi'],
    seo: { title: 'Naikurana in English, Tamil, Hindi and Malayalam', description: 'Naikurana is velvet bean in English, poonaikkali (பூனைக்காலி) in Tamil and kaunch beej in Hindi. See the names in 9 languages, and what podi and parippu mean.' },
    body_md: `**Quick answer:** Naikurana (നായ്ക്കുരണ) is called **velvet bean** or cowhage in English, **poonaikkali** (பூனைக்காலி) in Tamil and **kaunch** or **kaunch beej** (कौंच बीज) in Hindi. The botanical name is *Mucuna pruriens*. They are all the same plant.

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
In Tamil the plant is **poonaikkali** (பூனைக்காலி), also written poonaikali or punaikkali. So Naikurana podi is the powder of poonaikkali seed. Read more in Tamil: [நாய்க்குரணா: பயன்கள், உபயோகம், விலை](/learn/naikurana-in-tamil).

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
Check for the botanical name *Mucuna pruriens*, because local names can be spelled in many ways. Then use our [7 checks for real Naikurana](/real-naikurana). You can also read [what Naikurana is](/), [how to use the powder](/how-to-use), or see [our packs and prices](/shop/naikurana).`,
    faqs: [
      { q: 'What is Naikurana called in English?', a: 'Velvet bean. It is also called cowhage or cowitch, and the botanical name is Mucuna pruriens.' },
      { q: 'What is Naikurana podi in Tamil?', a: 'Poonaikkali podi. The plant is called poonaikkali (பூனைக்காலி) in Tamil, and podi means powder.' },
      { q: 'What is Naikurana called in Hindi?', a: 'Kaunch, and the seed is kaunch beej (कौंच बीज).' },
      { q: 'What is Naikurana parippu?', a: 'Parippu is the seed inside the pod. After de-hairing and processing it is milled into podi, the powder.' },
    ],
    sources: [{ label: 'University of Melbourne: Multilingual Multiscript Plant Name Database, Mucuna', url: 'https://plantnames.unimelb.edu.au/Sorting/Mucuna.html' }],
  },
  {
    slug: 'what-is-l-dopa', category: 'Science', title: 'What Is L-DOPA? Dopamine Explained Simply',
    excerpt: 'L-DOPA is what your body uses to make dopamine. Here is what that means, in plain words.',
    target_keyword: 'what is l-dopa', related_page: '/science/l-dopa-and-dopamine', cover: 'seeds-processing',
    body_md: `**L-DOPA** (levodopa) is an amino acid. Your body uses it to make **dopamine**, a messenger in the brain and body.

## What dopamine does
Dopamine is part of how you feel motivated, focused and rewarded. It also helps the body move smoothly. People often call it the "happiness hormone".

## Where L-DOPA comes from
Your body makes some L-DOPA from protein foods. A few plants also contain it naturally, and the Naikurana seed (*Mucuna pruriens*) is one of the richest. Our lab measured **3.61 to 4.88%** natural L-DOPA in our seed.

## Why twice a day?
Naikurana is taken morning and night, so the routine stays steady through the day and night.

## Is it safe for everyone?
Naikurana is a herbal food supplement for the whole family, except pregnant women and breastfeeding mothers. If you are under a doctor's care for a long-term condition, check with your doctor first.

Read the full [science page](/science/l-dopa-and-dopamine).`,
    faqs: [{ q: 'Is the L-DOPA in Naikurana natural?', a: 'Yes. It occurs naturally in the seed; nothing is added.' }],
  },
  {
    slug: 'desk-job-energy-habits', category: 'Family', title: 'Desk Job Energy: 10 Habits for Office Workers',
    excerpt: 'Tired by 4 pm? Ten small habits that help office workers keep their energy through the day.',
    target_keyword: 'energy for office workers', related_page: '/benefits/office-workers', cover: 'b-office',
    body_md: `Long hours at a desk drain energy in ways you don't notice until evening. These ten habits help.

1. **Start with water**, then a warm morning drink on an empty stomach.
2. **Eat protein at breakfast**: eggs, dal, sprouts or curd.
3. **Stand up every 45 minutes.** Set a phone reminder.
4. **Walk for 10 minutes after lunch.**
5. **Keep a water bottle on your desk.**
6. **Look away from the screen** every 20 minutes, at something far away.
7. **Snack on nuts or fruit**, not biscuits.
8. **Get morning sunlight** on the way to work.
9. **Switch off screens** for the last hour before bed.
10. **Sleep 7 hours.**

## Where Naikurana fits
A morning cup of Naikurana gives natural plant protein and natural L-DOPA, and a night cup after dinner supports rest. See [Naikurana for office workers](/benefits/office-workers).`,
    faqs: [],
  },
  ...ARTICLES_2,
  ...ARTICLES_3,
  ...ARTICLES_4,
  ...ARTICLES_ML,
  ...ARTICLES_TA,
];
