// Seed Learn articles (Doc 49 §12 queue). More are drafted from Admin → AI blog, then reviewed by a person.
import { ARTICLES_2 } from './articles-2.js';
import { ARTICLES_3 } from './articles-3.js';
import { ARTICLES_ML } from './articles-ml.js';
export const ARTICLES = [
  {
    slug: 'mucuna-pruriens-velvet-bean', category: 'Science', title: 'Mucuna Pruriens (Velvet Bean): A Complete Guide',
    excerpt: 'What Mucuna pruriens is, where it grows, what is in the seed, and how families in Kerala take it as Naikurana.',
    target_keyword: 'mucuna pruriens', related_page: '/science/l-dopa-and-dopamine', cover: 'pods',
    body_md: `*Mucuna pruriens* is a climbing bean plant of the tropics. In English it is called the **velvet bean** or cowhage; in Kerala it is **Naikurana** (നായ്ക്കുരണ); in Hindi, **kaunch beej**; and in Ayurveda, **kapikacchu**.

## Where it grows
The vine grows across the warm tropical belt: India and Sri Lanka, Southeast Asia, Africa and Central and South America. Plants from tropical hilly land, like the slopes of Kerala's Western Ghats, are known for the richest seed.

## The pod and the seed
The plant carries curved pods, about 5 to 10 cm long, covered in fine golden-brown hairs. Those hairs cause strong itching, which is why the seed must be carefully de-haired. Inside are glossy seeds marked like a quail egg.

## What is in the seed
- **Natural L-DOPA**, the building block your body uses to make dopamine. Our lab measured 3.61 to 4.88% in our seed.
- **Plant protein**: about 37 g per 100 g.
- **Dietary fibre**: about 19 g per 100 g.

## How it is traditionally taken
In Ayurveda, kapikacchu belongs to the *vajikarana* (vitality) and *balya* (strength) traditions. Today families take it as a **herbal food supplement**: a warm cup in the morning on an empty stomach and another at night, in milk or warm water.

## Who should not take it
Pregnant women and breastfeeding mothers. If you are under a doctor's care for a long-term condition, check with your doctor first.

## How to choose a good one
Look for a named farm, de-haired seed, L-DOPA stated per serving, a lab report for your batch, an FSSAI number, full ingredients and a real address. See our [7 checks](/real-naikurana).`,
    faqs: [{ q: 'Is Mucuna pruriens the same as Naikurana?', a: 'Yes. Naikurana is the Malayalam name for Mucuna pruriens, the velvet bean.' }],
  },
  {
    slug: 'naikurana-in-english-hindi-tamil', category: 'Family', title: 'Naikurana in English, Hindi, Tamil and Other Languages',
    excerpt: 'Naikurana has many names: velvet bean, kaunch beej, kapikacchu and more. Here they are in one place.',
    target_keyword: 'naikurana in english', related_page: '/', cover: 'seeds',
    body_md: `Naikurana is known by many names across India and the world. If you have heard of one of these, it is the same seed.

| Language | Name |
|---|---|
| Malayalam | നായ്ക്കുരണ (Naikurana, Naikkurana) |
| English | Velvet bean, cowhage |
| Botanical | *Mucuna pruriens* |
| Sanskrit (Ayurveda) | Kapikacchu, Atmagupta |
| Hindi | Kaunch, kaunch beej (कौंच बीज) |
| Tamil | Poonaikkali |
| Kannada | Nasugunni |
| Telugu | Dulagondi |
| Bengali | Alkushi |

## Why "Naikurana"?
The hairs on the pod lie flat like a dog's fur. In Malayalam, *nāy* means dog, and so the plant came to be called Naikurana.

## Other spellings
You will also see Naikkurana, Naikurna and Naikuruna. They all mean the same plant.

Learn more about [what Naikurana is](/) and [its benefits for the whole family](/benefits).`,
    faqs: [{ q: 'What is Naikurana called in Hindi?', a: 'Kaunch or kaunch beej (कौंच बीज).' }],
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
  ...ARTICLES_ML,
];
