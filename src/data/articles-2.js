// SEO articles, batch 2 (Dec 2026). Built answer-first for Google, AI Overviews, ChatGPT, Gemini and Perplexity:
// a quick answer, a key-facts table, question headings, FAQs and internal links. They are scheduled (publish_in_days)
// so the 15-minute cron publishes one every few days; an editor can open any of them in Admin → Articles and stop or edit it.
// Wording follows the food-supplement rules in src/data/compliance.js (no disease, cure or result claims).

export const ARTICLES_2 = [
  {
    slug: 'why-naikurana-pods-itch', category: 'Farm', publish_in_days: 1, cover: 'pods-closeup',
    title: 'Why Naikurana Pods Itch, and Why the Seed Does Not',
    excerpt: 'Every Kerala child is warned about the itchy Naikurana pod. Here is what causes the itch, and why a properly de-haired seed is safe to handle.',
    target_keyword: 'naikurana itching', related_page: '/real-naikurana', tags: ['farm', 'naikurana pod', 'processing'],
    seo: { title: 'Why Naikurana (Mucuna) Pods Itch | Naikurana', description: 'The golden hairs on Naikurana pods cause the famous itch. Learn what is in them, why the seed is different, and how we de-hair every batch.' },
    body_md: `**Quick answer:** The itch comes from the fine golden hairs on the outside of the Naikurana pod, not from the seed inside. These hairs carry a natural irritant called mucunain. When the pods are harvested with care and the seed is fully de-haired and cleaned, the seed itself does not itch, which is why good processing matters so much.

| Key fact | Detail |
|---|---|
| Plant | *Mucuna pruriens* (Naikurana, നായ്ക്കുരണ, velvet bean, kapikachu) |
| What itches | Fine hairs on the pod skin |
| Natural irritant in the hairs | Mucunain, a plant enzyme |
| Does the seed itch? | No, once the pod hairs are fully removed |
| How we handle it | Gloves at harvest, de-hairing, washing and sun-drying |

## Why does the Naikurana pod itch so much?
The Naikurana pod is covered in thousands of tiny, stiff hairs. When they touch skin, they break off and release **mucunain**, a natural enzyme that sets off a strong itch. That is how the plant protects its seeds from animals. The name *pruriens* in *Mucuna pruriens* even comes from the Latin word for itching.

Older people in Kerala remember the pod as a playground warning: brush past a vine in the wrong season and you scratch for an hour. The itch is unpleasant, but it stays on the skin surface and fades once the hairs are washed away.

## Is the Naikurana seed itchy?
No. The seed sits inside the pod, protected by the pod wall. The itch lives in the hairs on the outside, so a seed that has been carefully separated, de-haired and cleaned does not carry it. Problems only appear when processing is rushed and pod hairs stay mixed with the seed.

This is why "de-haired" is one of the first things to look for on any Mucuna pruriens powder.

## How do farmers harvest the pods safely?
On our farm in Kannur, the harvest team follows a few simple habits:

1. **Pick at the right time.** Ripe pods turn dark and dry on the vine.
2. **Cover up.** Gloves, full sleeves and a cloth over the face on windy days.
3. **Never rub your eyes.** Hands are washed before a break.
4. **Work with the wind behind you**, so loose hairs blow away from the team.
5. **Dry and open the pods in one place**, away from homes and drying seed.

You can see the harvest in our [gallery](/gallery) and read more about the farm on [our story](/about) page.

## How is the seed cleaned after harvest?
After the pods are opened, the seeds are separated, de-haired, washed and sun-dried before they are processed further. Every step is about two things: keeping the pod hairs out, and keeping the seed clean and dry. Each batch is then lab-tested, and the batch number is printed on the box so you can [check your batch](/quality).

## What should I do if pod hairs touch my skin?
If you are near a Naikurana vine and the hairs touch you:

- Do not rub or scratch. Rubbing pushes hairs deeper.
- Press sticky tape on the area and lift it off to pull the hairs out.
- Rinse with plenty of cool water and mild soap.
- Change and wash your clothes.
- If the itch is severe, or the hairs reach the eyes, see a doctor.

## How can I tell a well-processed Naikurana powder?
A good powder comes from a named farm, says the seed is de-haired, shows its natural L-DOPA content and has a lab report for the batch. If a powder makes your throat or skin itch, it may contain pod hairs: stop using it and ask the seller for the batch report. Our [7 checks for real Naikurana](/real-naikurana) explain each point.

## What we don't claim
This article explains the itch of the pod. It does not make any claim about a health condition.

## Where Naikurana fits
Naikurana by JJ Herbals is made only from de-haired seed grown on our own farm in Kannur and is lab-tested batch by batch. See the [15-day pack and the 3-month course](/shop/naikurana), or book a private [₹100 doctor call](/consult) if you have questions first.

If you take prescribed tablets, have a long-term health condition, or are pregnant or breastfeeding, speak with your doctor before adding any herbal food supplement.`,
    faqs: [
      { q: 'Why is Naikurana called itchy bean?', a: 'Because the hairs on the pod carry mucunain, a natural irritant that makes skin itch strongly. The seed inside does not itch once it is de-haired and cleaned.' },
      { q: 'Does Naikurana powder cause itching?', a: 'A properly de-haired and cleaned seed powder should not. If a powder makes your skin or throat itch, it may contain pod hairs. Stop using it and ask for the batch lab report.' },
      { q: 'What is mucunain?', a: 'Mucunain is a natural plant enzyme found in the hairs on Mucuna pruriens pods. It sets off the itch when the hairs touch skin.' },
      { q: 'How do I remove Naikurana hairs from skin?', a: 'Do not rub. Lift the hairs off with sticky tape, rinse with cool water and soap, and wash your clothes. See a doctor if the itch is severe or reaches the eyes.' },
    ],
  },
  {
    slug: 'how-naikurana-is-made', category: 'Farm', publish_in_days: 4, cover: 'seeds-processing',
    title: 'From Vine to Pack: How Naikurana Is Made in Kannur',
    excerpt: 'Planting, harvest, de-hairing, sun-drying, processing and lab testing: every step from our Kannur farm to the box on your shelf.',
    target_keyword: 'how naikurana is made', related_page: '/quality', tags: ['farm', 'processing', 'quality'],
    seo: { title: 'How Naikurana Is Made: From Our Kannur Farm to the Pack', description: 'Follow Naikurana from the vine to your cup: our farm in Kannur, careful harvest, de-hairing, sun-drying, traditional processing and batch lab tests.' },
    body_md: `**Quick answer:** Naikurana is made from the seed of *Mucuna pruriens* grown on our own farm in Irikkur, Kannur. Ripe pods are hand-harvested, the seeds are separated and de-haired, washed and sun-dried, then traditionally processed into a fine powder. Every batch is lab-tested for natural L-DOPA and nutrition before it is packed, and the batch number goes on the box.

| Step | What happens |
|---|---|
| 1. Growing | Vines climb trellises on hilly land in Kannur, Kerala |
| 2. Harvest | Ripe, dry pods are picked by hand with gloves |
| 3. De-hairing | Pod hairs are removed so the seed is clean |
| 4. Washing and sun-drying | Seeds are cleaned and dried in the sun |
| 5. Processing | Traditional processing and fine milling |
| 6. Lab test | Each batch is tested (L-DOPA, protein, fibre) |
| 7. Packing | Sealed, with the batch number printed on the box |

## Where is Naikurana grown?
Our vines grow on the family farm in **Irikkur, Kannur**, in North Kerala. The climbing *Mucuna* vine likes warm, humid weather and well-drained hilly soil, which this part of the Western Ghats foothills offers. Jayesh and Teena, the founders, have grown and studied the plant here for years. Read [our story](/about), or see [how to grow Naikurana](/how-to-grow-naikurana) if you want to try a vine at home.

## When are the pods harvested?
The vine flowers in purple clusters and then sets curved, hairy pods. We wait until the pods turn dark and dry on the vine, because a mature pod carries the fullest seed. The team picks by hand, wearing gloves and full sleeves because of the itchy pod hairs ([why the pods itch](/learn/why-naikurana-pods-itch)).

## Why is de-hairing so important?
The fine hairs on the pod cause a strong itch. If they stay mixed with the seed, the powder can irritate the throat and skin. So the seeds are separated from the pods away from the drying area, and every batch is de-haired and cleaned before it goes any further. This is the step cheap powders often rush.

## How is the seed dried and processed?
Clean seeds are spread out and **sun-dried** until they are fully dry, which keeps them from spoiling. They are then traditionally processed and milled into a fine powder that mixes easily into milk or warm water. We keep each batch together from drying to packing, so a box can always be traced back to its batch.

## What is tested in every batch?
Before packing, a sample from each batch goes to the lab. Our recent reports show:

- **Natural L-DOPA:** 3.61% to 4.88% (batches K2039 and K2038)
- **Protein:** about 37 g per 100 g
- **Dietary fibre:** about 19 g per 100 g

L-DOPA occurs naturally in Mucuna seed, and the amount changes from crop to crop, which is exactly why we test and publish it. You can look up your box on the [quality and lab reports](/quality) page.

## How is Naikurana packed?
The powder is packed in sealed packs with the batch number, FSSAI licence number (10021041000321), and the address of JJ Herbals in Irikkur. Store it in a cool, dry place and close the pack after each use.

## What we don't claim
This article describes how Naikurana is grown and made. Naikurana is a herbal food supplement, and we make no claim that it acts on any illness.

## Where Naikurana fits
If you would like to try a cup made from seed you can trace to our own farm, start with the [15-day pack](/shop/naikurana?pack=NKR-015), or take the 3-month course. Questions before you start? Book a private [doctor call for ₹100](/consult), credited to your first order.

If you take prescribed tablets, have a long-term health condition, or are pregnant or breastfeeding, speak with your doctor before adding any herbal food supplement.`,
    faqs: [
      { q: 'Where is Naikurana made?', a: 'Naikurana is grown and made by JJ Herbals on its own farm and unit in Irikkur, Kannur, Kerala.' },
      { q: 'Is Naikurana lab tested?', a: 'Yes. Every batch is lab-tested for natural L-DOPA, protein and fibre, and the batch number is printed on the box so you can look it up on our quality page.' },
      { q: 'Is the seed de-haired?', a: 'Yes. The itchy pod hairs are removed and the seed is washed and sun-dried before processing.' },
      { q: 'How much L-DOPA is in Naikurana?', a: 'Our recent batches measured 3.61% to 4.88% natural L-DOPA. The amount varies naturally between crops, which is why each batch is tested.' },
    ],
  },
  {
    slug: 'which-naikurana-pack-to-choose', category: 'Family', publish_in_days: 7, cover: 'box',
    title: '15 Days, 1 Month or 3 Months: Which Naikurana Pack Should You Choose?',
    excerpt: 'A simple guide to the four Naikurana packs, the price per day, and which one suits a first try, one person, a couple or the whole family.',
    target_keyword: 'naikurana price', related_page: '/shop/compare-packs', tags: ['packs', 'price', 'buying guide'],
    seo: { title: 'Naikurana Price and Packs: Which One to Choose?', description: 'Compare the 15-day, 1-month, 45-day and 3-month Naikurana packs, the price per day and delivery, and pick the right one for you or your family.' },
    body_md: `**Quick answer:** If you are trying Naikurana for the first time, start with the **15-day pack (₹700)**. For one person taking it every day, the **1-month pack (₹1,300)** is the usual choice. The **3-month pack (₹3,660)** is the best value per day and suits a couple, a family, or anyone following the full 3-month course. Delivery is ₹100 in Kerala and ₹200 across India.

| Pack | Price | Best for |
|---|---|---|
| 15-Day Pack | ₹700 | Trying it for the first time |
| 1 Month Pack | ₹1,300 | One person, one month |
| 45-Day Pack | ₹1,900 | A couple, or a longer routine |
| 3 Month Pack | ₹3,660 | A family, or the full 3-month course (best value) |

## What does Naikurana cost per day?
Naikurana is taken twice a day, morning and night. Looking at the price per day for one person:

- 15-day pack: about **₹47 a day**
- 1-month pack: about **₹43 a day**
- 45-day pack: about **₹42 a day**
- 3-month pack: about **₹41 a day**

So the bigger the pack, the lower the daily cost, and you also pay delivery fewer times. See the full table on [compare packs](/shop/compare-packs).

## Which pack is best for a first try?
The **15-day pack** is made for first-timers. It lets you settle into the routine (a warm cup in the morning on an empty stomach and another at night) and see how it fits your day, without a big spend. Many families start here and move to the 3-month pack once it becomes a habit.

## Which pack is right for a couple or a family?
Naikurana is a health drink for the whole family, except pregnant women and breastfeeding mothers. Younger family members take one-fourth of the adult serving.

- **A couple:** the 45-day pack, or the 3-month pack if you both take it daily.
- **Parents and elders at home:** the 3-month pack works out cheapest per cup.
- **Sending it to family in another state:** any pack, delivered across India for ₹200.

Read [benefits for the family](/benefits/memory-and-family) and [how to take Naikurana](/how-to-use) for servings.

## Why is the 3-month course popular?
Herbal food supplements are part of a routine, not a one-off. Many people prefer to keep the same habit for about three months, alongside good food, regular exercise and enough sleep. The 3-month pack keeps you stocked for the whole period at the lowest daily price.

## How do I pay, and how fast is delivery?
You can pay by UPI, card or net banking at checkout. Orders are dispatched in 1 to 2 working days and usually arrive in 3 to 7 working days. You can [track your order](/track) any time.

## How do I make sure I am buying real Naikurana?
Buy from our own website or our listed sellers, and check the box for the batch number, FSSAI licence and JJ Herbals address. Our [real vs fake guide](/real-naikurana) lists 7 quick checks.

## What we don't claim
Prices and pack sizes are shown as they are today. Naikurana is a herbal food supplement, and how people feel varies with food habits, exercise and lifestyle.

## Where Naikurana fits
Ready to start? Choose your pack on the [Naikurana shop page](/shop/naikurana). Not sure which pack suits you? Ask us on WhatsApp, or book a private [doctor call for ₹100](/consult), which is credited to your first order.

If you take prescribed tablets, have a long-term health condition, or are pregnant or breastfeeding, speak with your doctor before adding any herbal food supplement.`,
    faqs: [
      { q: 'What is the price of Naikurana?', a: 'The 15-day pack is ₹700, the 1-month pack ₹1,300, the 45-day pack ₹1,900 and the 3-month pack ₹3,660. Delivery is ₹100 in Kerala and ₹200 across India.' },
      { q: 'Which Naikurana pack should I buy first?', a: 'Start with the 15-day pack to settle into the routine. Move to the 1-month or 3-month pack once it becomes a daily habit.' },
      { q: 'Which pack is best value?', a: 'The 3-month pack has the lowest price per day, about ₹41 for one person, and you pay delivery only once.' },
      { q: 'Can I pay by UPI?', a: 'Yes. You can pay by UPI, card or net banking at checkout.' },
    ],
  },
  {
    slug: 'how-to-choose-mucuna-pruriens-powder', category: 'Science', publish_in_days: 10, cover: 'seeds',
    title: 'How to Choose a Mucuna Pruriens Powder: A 7-Point Checklist',
    excerpt: 'Not all kaunch beej or kapikachu powders are the same. Seven simple checks, from farm and de-hairing to the lab report, before you buy.',
    target_keyword: 'best mucuna pruriens powder in india', related_page: '/real-naikurana', tags: ['buying guide', 'quality', 'lab report'],
    seo: { title: 'Best Mucuna Pruriens Powder in India: 7 Checks', description: 'How to choose a good Mucuna pruriens (kaunch beej, kapikachu, Naikurana) powder in India: farm, de-hairing, L-DOPA per batch, lab report, FSSAI and more.' },
    body_md: `**Quick answer:** A good Mucuna pruriens powder tells you where the seed was grown, says the seed is de-haired, states its natural L-DOPA content, shares a lab report for your batch, shows an FSSAI licence number, lists full ingredients, and gives a real address you can contact. If a powder hides any of these, choose another one.

| Check | What to look for |
|---|---|
| 1. Source | A named farm or region, not just "imported" |
| 2. De-haired seed | Clearly stated on the pack |
| 3. L-DOPA | A percentage, tested per batch |
| 4. Lab report | Available for the batch on your box |
| 5. FSSAI | A 14-digit licence number |
| 6. Ingredients | Full list, no hidden fillers |
| 7. Real seller | Address, phone and a person to talk to |

## What is Mucuna pruriens powder called in India?
It is the same seed under many names: **Naikurana** or നായ്ക്കുരണ in Malayalam, **kaunch beej** in Hindi, **kapikachu** (kapikacchu) in Ayurveda, and **velvet bean** in English. See [Naikurana in other languages](/learn/naikurana-in-english-hindi-tamil).

## Check 1: Where was the seed grown?
Look for a named farm or region. Seed from warm, humid tropical land, like Kerala, is valued, and a seller who grows it can tell you how and when it was harvested. "Origin not stated" is a warning sign.

## Check 2: Is the seed de-haired?
The pod hairs cause a strong itch ([why Naikurana pods itch](/learn/why-naikurana-pods-itch)). A good powder is made only from cleaned, de-haired seed. If a powder makes your throat itch, stop and ask questions.

## Check 3: Is the natural L-DOPA content stated?
Mucuna seed naturally contains L-DOPA, the building block the body uses to make dopamine. The amount changes from crop to crop, often between about 3% and 6% in whole seed. A careful seller tests and prints it. Our own batches measured **3.61% to 4.88%**. Read [what L-DOPA is](/learn/what-is-l-dopa).

## Check 4: Can you see the lab report for your batch?
A certificate of analysis (lab report) should match the **batch number** on your pack. When you read one, look for:

- the batch number and test date,
- the lab's name and accreditation (for example NABL),
- L-DOPA %, protein and fibre per 100 g,
- moisture and microbial limits, and heavy metals where tested.

You can look up any Naikurana batch on our [quality and lab reports](/quality) page.

## Check 5: Is there an FSSAI licence?
Every food supplement sold in India must carry a 14-digit FSSAI licence number. You can verify it on the FSSAI website. Ours is 10021041000321.

## Check 6: Are all ingredients listed?
A whole-seed powder should be mostly or only Mucuna seed. Be careful with packs that list sweeteners, flavours or other herbs without amounts, or that do not list ingredients at all.

## Check 7: Is there a real seller behind it?
Look for a full address, a phone or WhatsApp number that a person answers, and clear return and delivery policies. Avoid listings that promise quick or fixed results: serious brands do not make those promises.

## Powder or extract capsule: which is better?
Whole-seed powder keeps the seed's natural protein and fibre and is taken like a health drink in milk or warm water. Extract capsules concentrate L-DOPA and are a different kind of product. If you take any prescribed tablets, ask your doctor before choosing either.

## What we don't claim
This checklist is about product quality. It does not compare health effects or make claims about any condition.

## Where Naikurana fits
Naikurana by JJ Herbals passes all seven checks: our own farm in Kannur, de-haired seed, L-DOPA tested per batch, published lab reports, FSSAI licence, a plain ingredient list and a family you can call. Start with the [15-day pack](/shop/naikurana), see our [7 checks in detail](/real-naikurana), or book a [₹100 doctor call](/consult).

If you take prescribed tablets, have a long-term health condition, or are pregnant or breastfeeding, speak with your doctor before adding any herbal food supplement.`,
    faqs: [
      { q: 'Which is the best Mucuna pruriens powder in India?', a: 'Choose one that names its farm, uses de-haired seed, states L-DOPA per batch, shares the batch lab report, shows an FSSAI licence, lists all ingredients and has a real seller you can contact.' },
      { q: 'How much L-DOPA should Mucuna powder have?', a: 'Whole Mucuna seed naturally contains roughly 3% to 6% L-DOPA, and it varies by crop. A good seller tests each batch and prints the figure. Our recent batches measured 3.61% to 4.88%.' },
      { q: 'Is kaunch beej the same as Naikurana?', a: 'Yes. Kaunch beej (Hindi), kapikachu (Ayurveda), velvet bean (English) and Naikurana (Malayalam) are all Mucuna pruriens seed.' },
      { q: 'How do I verify an FSSAI number?', a: 'Enter the 14-digit licence number on the FSSAI Food Licensing and Registration System website to see the registered business.' },
    ],
  },
  {
    slug: 'naikurana-in-kerala-homes', category: 'Farm', publish_in_days: 14, cover: 'vines-harvest-team',
    title: 'Naikurana in Kerala Homes: Names, Memories and the Vine',
    excerpt: 'നായ്ക്കുരണ is one of the best-known wild vines in Kerala. Its names, the stories families tell, and how a farm in Kannur grows it today.',
    target_keyword: 'naikurana kerala', related_page: '/about', tags: ['kerala', 'culture', 'farm'],
    seo: { title: 'Naikurana (നായ്ക്കുരണ) in Kerala: Names and Stories', description: 'What Naikurana means in Kerala, its Malayalam and Ayurvedic names, the stories families tell about the itchy vine, and how it is grown in Kannur today.' },
    body_md: `**Quick answer:** Naikurana (നായ്ക്കുരണ, also spelled Naikkurana) is the Malayalam name for *Mucuna pruriens*, the velvet bean. In Kerala it is known as the vine with itchy pods that every child is warned about, and in Ayurveda its seed is called kapikachu. Today JJ Herbals grows it on a family farm in Kannur and makes it into a herbal food supplement.

| Name | Where it is used |
|---|---|
| നായ്ക്കുരണ (Naikurana, Naikkurana) | Malayalam, Kerala |
| Kapikachu, Atmagupta | Ayurveda (Sanskrit) |
| Kaunch beej | Hindi |
| Poonaikkali | Tamil |
| Velvet bean, cowhage | English |
| *Mucuna pruriens* | Botanical name |

## What does the name Naikurana mean?
Naikurana is simply the everyday Malayalam name for the plant, and in most homes it brings one thing to mind: the itch. Families explain it in one line, "touch the pod and you will know". Other spellings you will see are Naikkurana, Naikurna and Naikuruna.

## What do Kerala families remember about the vine?
Ask an older person in Kerala about Naikurana and you usually hear two stories. The first is a warning: stay away from the pods in the dry season, because the golden hairs make you itch for hours ([here is why](/learn/why-naikurana-pods-itch)). The second is about the seed: elders who knew how to clean it valued it as a nourishing food, taken warm with milk, often by people doing hard physical work.

Both memories are true, and they explain why careful harvest and de-hairing matter so much.

## How is kapikachu described in Ayurveda?
In Ayurveda, the seed is called **kapikachu** (kapikacchu) and belongs to the *balya* (strength) and *vajikarana* (vitality) traditions. Classical practice describes cleaning the seed carefully, often boiling it in milk, before use. We describe this as tradition only; Naikurana is sold today as a herbal food supplement, not as an Ayurvedic preparation.

## Where does Naikurana grow in Kerala?
The vine grows wild along forest edges and hedges across Kerala, especially on the hilly land of the Western Ghats. It climbs other plants or trellises, flowers in hanging purple clusters, and sets curved, hairy pods after the monsoon. Our farm in **Irikkur, Kannur** grows it on trellised rows so the pods can be harvested cleanly. See the farm in our [gallery](/gallery).

## Who grows Naikurana in Kannur today?
Naikurana by JJ Herbals is run by **Jayesh and Teena**, a Kannur family who started the business in 2013. They grow the vines, harvest and de-hair the seed, process it at their unit in Irikkur, and test every batch. Read [our story](/about) or try [growing a vine yourself](/how-to-grow-naikurana).

## How do people take Naikurana today?
The traditional way is still the simplest: a warm cup in the morning on an empty stomach and another at night after dinner, in boiled milk, diluted milk or warm water. See [how to take Naikurana](/how-to-use) and [the Kerala way with milk](/learn/naikurana-with-milk).

## What we don't claim
This article shares names, culture and farming. It makes no claim about any health condition.

## Where Naikurana fits
If the vine from your childhood stories makes you curious, start with the [15-day pack](/shop/naikurana) from our farm in Kannur. Have a question first? Book a private [₹100 doctor call](/consult) in Malayalam or English.

If you take prescribed tablets, have a long-term health condition, or are pregnant or breastfeeding, speak with your doctor before adding any herbal food supplement.`,
    faqs: [
      { q: 'What is Naikurana called in English?', a: 'Velvet bean or cowhage. Its botanical name is Mucuna pruriens.' },
      { q: 'What is Naikurana called in Ayurveda?', a: 'Kapikachu (kapikacchu), also called Atmagupta.' },
      { q: 'Where does Naikurana grow in Kerala?', a: 'It grows wild along forest edges and hedges, especially on the hilly land of the Western Ghats. JJ Herbals grows it on a farm in Irikkur, Kannur.' },
      { q: 'Why is the Naikurana pod itchy?', a: 'The pod is covered in fine hairs that carry mucunain, a natural irritant. The cleaned, de-haired seed does not itch.' },
    ],
  },
  {
    slug: 'naikurana-with-milk', category: 'Recipes', publish_in_days: 18, cover: 'cta',
    title: 'How to Take Naikurana With Milk: The Traditional Kerala Way',
    excerpt: 'The simple morning and night cup: how to mix Naikurana in boiled milk, diluted milk or warm water, when to drink it, and easy ways to make it taste better.',
    target_keyword: 'naikurana with milk', related_page: '/how-to-use', tags: ['how to take', 'recipe', 'milk'],
    seo: { title: 'How to Take Naikurana With Milk (Kerala Way)', description: 'Mix Naikurana in boiled milk, diluted milk or warm water, morning on an empty stomach and at night after dinner. Simple steps, timing and tasty variations.' },
    body_md: `**Quick answer:** Stir the serving shown on your Naikurana pack into a cup of warm boiled milk, milk diluted with water, or plain warm water. Drink one cup in the morning on an empty stomach and one at night after dinner, about 30 minutes before you sleep. Take it 30 minutes before food or 1 hour after food. Younger family members take one-fourth of the adult serving.

| Key fact | Detail |
|---|---|
| How often | Twice a day |
| Morning | On an empty stomach |
| Night | After dinner, about 30 minutes before sleep |
| Mix with | Boiled milk, diluted milk or warm water |
| Gap from meals | 30 minutes before food or 1 hour after |
| Not for | Pregnant women and breastfeeding mothers |

## Why is Naikurana traditionally taken with milk?
In Kerala homes and in Ayurvedic tradition, the seed of *Mucuna pruriens* (kapikachu) has long been taken warm with milk. Milk makes the cup creamy and filling, and many elders simply find it the most comforting way to drink it. Milk also adds its own protein to the plant protein in the seed (about 37 g per 100 g in our lab tests).

If you prefer not to take milk, warm water works just as well.

## How do I make a cup of Naikurana with milk?
1. **Heat** a cup of milk (or half milk, half water) until it boils, then let it cool for a minute.
2. **Add** the serving shown on your pack to a dry cup.
3. **Pour** a little warm milk and stir into a smooth paste, so there are no lumps.
4. **Top up** with the rest of the milk and stir well.
5. **Drink** it warm, slowly.

Use a dry spoon every time and close the pack well, so the powder stays dry.

## When is the best time to drink it?
Most families keep a simple rhythm:

- **Morning:** first thing, on an empty stomach, before tea or breakfast.
- **Night:** after dinner, about 30 minutes before bed.

Keep a gap of 30 minutes before food, or 1 hour after food. Taking it at the same times every day makes the habit easy to keep. See the full [how to take guide](/how-to-use).

## Can I add jaggery or spices?
Yes, small additions are fine for taste:

- a pinch of **cardamom** (elakkai) or **dry ginger** (chukku),
- a few strands of **saffron** on special days,
- a little **jaggery** or **palm candy** (panam kalkandam) if you like it sweet.

Keep sweeteners light, especially if you are watching your diet.

## Can the whole family take Naikurana with milk?
Naikurana is a health drink for the whole family, including elders. Younger family members take one-fourth of the adult serving. It is **not** for pregnant women or breastfeeding mothers. Read [family benefits](/benefits/memory-and-family).

## What if I don't drink milk?
Use warm water, or milk diluted with water. Some people use a plant milk they already drink. The routine (morning and night, with a gap from meals) matters more than what you mix it in.

## How should I store the powder?
Keep the pack in a cool, dry place, away from sunlight and the stove. Always close it after use and never put a wet spoon in it.

## What we don't claim
This is a simple serving guide. How people feel varies with food habits, exercise and lifestyle, and we make no claim about any health condition.

## Where Naikurana fits
Naikurana comes from our own farm in Kannur, de-haired, sun-dried and lab-tested. Start with the [15-day pack](/shop/naikurana?pack=NKR-015) to build the morning and night habit, or book a private [₹100 doctor call](/consult) to ask how it fits your family.

If you take prescribed tablets, have a long-term health condition, or are pregnant or breastfeeding, speak with your doctor before adding any herbal food supplement.`,
    faqs: [
      { q: 'Can I take Naikurana with milk?', a: 'Yes. The traditional way is to mix it in warm boiled milk or milk diluted with water. Warm water also works.' },
      { q: 'When should I drink Naikurana?', a: 'Once in the morning on an empty stomach and once at night after dinner, about 30 minutes before sleep, keeping a gap of 30 minutes before food or 1 hour after.' },
      { q: 'Can I sweeten Naikurana?', a: 'A little jaggery, palm candy, cardamom or dry ginger is fine for taste. Keep sweeteners light.' },
      { q: 'Who should not take Naikurana?', a: 'Pregnant women and breastfeeding mothers. If you are under a doctor’s care for a long-term condition, check with your doctor first.' },
    ],
  },
];
