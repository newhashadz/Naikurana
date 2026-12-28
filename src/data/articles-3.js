// Health guides, batch 3 (27 Dec 2026): one page per question for the topics Ewin asked to rank for.
// Rules for this file: general information first, the product last; every study is described with its size and limits;
// no result promises. Naikurana is a food supplement, so the wording follows src/data/compliance.js.

export const DOCTOR = 'This guide is general information, not a diagnosis. If you take prescribed tablets, have a long-term condition, or are pregnant or breastfeeding, speak with your doctor before adding any herbal food supplement.';

export const ARTICLES_3 = [
  {
    slug: 'how-to-increase-sperm-count-naturally', category: 'Men', cover: 'b-fert',
    title: 'How to Increase Sperm Count Naturally: What Actually Helps',
    excerpt: 'Heat, smoking, weight, sleep and food: the habits that matter most for sperm count, how long they take, and when to get a test.',
    target_keyword: 'how to increase sperm count', related_page: '/benefits/male-fertility', tags: ['sperm count', 'male fertility', 'habits'],
    seo: { title: 'How to Increase Sperm Count Naturally: 9 Habits', description: 'Nine everyday habits that matter for sperm count, why changes take about three months, what the herb studies show, and when to see a doctor.' },
    body_md: `**Quick answer:** To give your sperm count the best chance, stop smoking, keep alcohol low, avoid heat on the lower body, reach a healthy weight, sleep 7 to 8 hours and eat home-cooked food rich in vegetables, nuts and fish. New sperm take about three months to form, so judge changes after three months, with a semen test, not by feel.

| Habit | Why it matters |
|---|---|
| No tobacco | Linked with lower count and weaker movement |
| Less heat | Testicles work best slightly cooler than the body |
| Healthy weight | Extra weight can disturb male hormones |
| 7 to 8 hours of sleep | Very short and very long sleep are both linked with poorer results |
| No testosterone or steroid use | Can switch off the body's own sperm production |

## Which habits help sperm count the most?
Start with the ones that do harm, because removing them costs nothing.

1. **Stop smoking and chewing tobacco.** Tobacco chemicals can lower the count, slow movement and damage the DNA sperm carry.
2. **Keep alcohol low.** Regular heavy drinking is linked with lower sperm quality.
3. **Avoid hot tubs, saunas and a laptop on the lap.** If you drive or work near heat all day, take cooling breaks.
4. **Never take testosterone or gym steroids while planning a baby.** This surprises many men: outside testosterone tells the body to stop making sperm.
5. **Work towards a healthy weight.** A daily 30-minute walk and smaller dinners are a good beginning.
6. **Sleep 7 to 8 hours.**
7. **Eat real food.** Vegetables, fruit, pulses, nuts, eggs and fish, with less fried and packaged food.
8. **Manage stress.** Walking, prayer, yoga or time with friends all count.
9. **Check your tablets with a doctor.** Some prescribed tablets affect sperm. Never stop one on your own.

## What should I eat for sperm health in a Kerala kitchen?
You do not need special food. A plate of rice or chapati with **mathi (sardine) or ayala (mackerel)**, a green thoran, dal or cherupayar, and a fruit covers most of what the research on diet points to: omega-3 fats, zinc, folate and antioxidants. A small handful of cashews, almonds or pumpkin seeds is a good evening snack in place of fried items.

## How long does it take to improve sperm count?
About **three months**. That is roughly how long a new sperm takes to form and mature. A test after two weeks tells you very little. Do a semen test at the start, change your habits, and repeat it after three months at the same lab.

## Do herbs increase sperm count?
Some have been studied, and the honest answer is "promising, but not proven".

*Mucuna pruriens* seed (Naikurana, kapikachu) was studied in Lucknow in groups of about 60 to 75 men attending an infertility clinic. The men took 5 g of seed powder a day for three months, and the researchers reported better count and movement afterwards. But the men were compared with themselves before and after, without a placebo group, and sperm counts naturally go up and down. Larger, better-controlled studies are needed before anyone can say how much of the change came from the seed.

So a herbal food supplement can sit beside good habits. It does not replace a test, a diagnosis or a specialist's plan.

## When should I see a doctor?
See a doctor after **12 months** of trying, or after 6 months if the woman is over 35. Go sooner if you have had an injury or surgery in the area, a swelling or a "bag of worms" feeling (varicocele), mumps after puberty, chemotherapy, or trouble with erection or ejaculation. Both partners should be checked together. Our guide to [male infertility causes and tests](/learn/male-infertility-causes-tests-next-steps) explains what happens at that visit.

## What we don't claim
Naikurana is a herbal food supplement. We do not say it will raise your sperm count or lead to a pregnancy.

## Where Naikurana fits
Families in Kerala have long taken Naikurana as a nourishing drink. If you would like to add it to a healthy routine, read [what the fertility studies measured](/benefits/male-fertility), see the [packs and prices](/shop/naikurana), or ask in private on a [doctor call](/consult).

${DOCTOR}`,
    faqs: [
      { q: 'How long does it take to increase sperm count?', a: 'New sperm take about three months to form, so repeat a semen test about three months after changing your habits.' },
      { q: 'Does tight underwear lower sperm count?', a: 'The evidence is mixed. Heat matters more than style: avoid hot tubs, saunas and a laptop on your lap, and wear what feels cool and comfortable.' },
      { q: 'Do testosterone injections increase sperm count?', a: 'No. Testosterone from outside can sharply lower sperm production. Men planning a baby should not use it unless a specialist advises.' },
      { q: 'Can I check my sperm count at home?', a: 'Only a lab semen analysis measures count, movement and shape properly. Colour or thickness does not tell you the count.' },
    ],
    sources: [
      { label: 'Cleveland Clinic: How to increase your sperm count', url: 'https://health.clevelandclinic.org/how-to-increase-sperm-count' },
      { label: 'Shukla KK et al. Mucuna pruriens reduces stress and improves the quality of semen in infertile men (60 men, before and after). 2010', url: 'https://pubmed.ncbi.nlm.nih.gov/18955292/' },
      { label: 'Shukla KK et al. Mucuna pruriens and the HPG axis (75 men, before and after). Fertil Steril 2009', url: 'https://pubmed.ncbi.nlm.nih.gov/18973898/' },
      { label: 'World Health Organization: Infertility fact sheet', url: 'https://www.who.int/news-room/fact-sheets/detail/infertility' },
    ],
  },
  {
    slug: 'sperm-count-what-is-normal', category: 'Men', cover: 'b-men',
    title: 'What Is a Normal Sperm Count? How to Read Your Report',
    excerpt: 'Normal sperm count, motility and morphology in plain words, with the WHO reference values and what to do if a number is low.',
    target_keyword: 'normal sperm count', related_page: '/benefits/male-fertility', tags: ['sperm count', 'semen analysis', 'male fertility'],
    seo: { title: 'Normal Sperm Count: How to Read a Semen Report', description: 'What is a normal sperm count? See the WHO reference values for count, motility and morphology, and what a low number does and does not mean.' },
    body_md: `**Quick answer:** By the World Health Organization's 2021 reference values, a normal sperm count is about **16 million or more per millilitre**, or 39 million or more in the whole sample. Movement (motility) of 42% or more and normal shape (morphology) of 4% or more are in the usual range. One low report is not a verdict: repeat the test.

| On the report | Lower reference value (WHO, 2021) | What it means |
|---|---|---|
| Volume | 1.4 ml | How much fluid there is |
| Concentration | 16 million per ml | Sperm in each millilitre |
| Total count | 39 million per sample | Sperm in the full sample |
| Total motility | 42% | Share of sperm that move |
| Progressive motility | 30% | Share that swim forward |
| Morphology | 4% normal forms | Share with a typical shape |
| Vitality | 54% | Share that are alive |

## What do these numbers really mean?
They come from men whose partners became pregnant within a year. The reference value is the point below which only 5 in 100 of those fathers fell. So a man below the line can still become a father, and a man above it can still have difficulty. The numbers show chances, not certainty.

## Why does 4% normal shape count as normal?
Because the lab uses a very strict idea of a "perfect" sperm. Most sperm in every man look imperfect under this rule. A morphology of 4% or 5% often worries people who read the report alone at night, but it is in the usual range.

## What do the words on the report mean?
- **Oligozoospermia:** a low count
- **Asthenozoospermia:** low movement
- **Teratozoospermia:** a low share of typical shapes
- **Azoospermia:** no sperm seen in the sample, which needs a specialist
- **Normozoospermia:** all in the usual range

## How do I get a reliable result?
1. Keep a gap of 2 to 7 days without ejaculation before the test.
2. Give the full sample. Tell the lab if some was lost.
3. If you collect at home, reach the lab within an hour and keep the sample close to body temperature.
4. Tell the lab about any fever in the last three months. A high fever can lower the count for weeks.
5. If the result is low, repeat it after a few weeks at the same lab.

## What should I do if my sperm count is low?
First, repeat the test. Then see a urologist, an andrologist or a fertility specialist, who may check for a varicocele, an infection or a hormone problem. Several causes can be corrected. In the meantime, work on the [habits that matter for sperm count](/learn/how-to-increase-sperm-count-naturally): no tobacco, less heat, a healthy weight and good sleep. Azoospermia, pain or a lump should be seen soon, not after three months.

## What we don't claim
Naikurana is a herbal food supplement. It cannot correct a blockage, a varicocele or a hormone condition, and we do not promise a change in your report.

## Where Naikurana fits
Small studies have looked at *Mucuna pruriens* seed in men with low counts. Read [what they measured, and their limits](/benefits/male-fertility), see the [packs and prices](/shop/naikurana), or bring your report to a private [call with a doctor](/consult).

${DOCTOR}`,
    faqs: [
      { q: 'What is a normal sperm count per ml?', a: 'About 16 million per millilitre or more is in the usual range by the WHO 2021 reference values.' },
      { q: 'Can I become a father with a low sperm count?', a: 'Many men below the reference value do, though it can take longer. A specialist can look at both partners and explain your options.' },
      { q: 'How many times should I repeat a semen analysis?', a: 'At least twice if the first result is low, because counts change from sample to sample.' },
      { q: 'Does fever affect sperm count?', a: 'Yes, a high fever can lower the count for some weeks. Tell the lab and your doctor about any fever in the last three months.' },
    ],
    sources: [
      { label: 'MSD Manual: Semen analysis, reference values from the WHO laboratory manual, 6th edition (2021)', url: 'https://www.msdmanuals.com/professional/multimedia/table/semen-analysis' },
      { label: 'Cooper TG et al. World Health Organization reference values for human semen characteristics. Hum Reprod Update 2010', url: 'https://pubmed.ncbi.nlm.nih.gov/19934213/' },
    ],
  },
  {
    slug: 'male-infertility-causes-tests-next-steps', category: 'Men', cover: 'b-family',
    title: 'Male Infertility: Causes, Tests and What to Do Next',
    excerpt: 'Trying for a baby without success? The common causes on the man’s side, the tests a doctor starts with, and the steps that make sense.',
    target_keyword: 'male infertility', related_page: '/benefits/male-fertility', tags: ['infertility', 'male fertility', 'couples'],
    seo: { title: 'Male Infertility: Causes, Tests and Next Steps', description: 'Common causes of male infertility, the first tests a doctor asks for, what couples can do at home, and when to stop waiting and get help.' },
    body_md: `**Quick answer:** Infertility means no pregnancy after 12 months of regular, unprotected sex. About one in six people face it at some time, and the cause can be on the man's side, the woman's side or both. The first test for a man is a simple semen analysis. Get tested together, early. Many causes have a clear next step.

| Question | Short answer |
|---|---|
| When to get checked | After 12 months, or 6 months if the woman is over 35 |
| First test for the man | Semen analysis, repeated if low |
| Who to see | Urologist, andrologist or fertility specialist |
| Who should go | Both partners, together |

## What causes infertility in men?
- **Varicocele:** swollen veins around the testicle, one of the most common findings that can be corrected.
- **Blockage:** sperm are made but cannot get out, often after an infection, injury or surgery.
- **Hormone problems:** the brain's signals to the testicles are weak, or prolactin or thyroid levels are off.
- **Problems in making sperm:** after mumps, undescended testicles, chemotherapy or for genetic reasons.
- **Anabolic steroids and testosterone:** common among gym-goers, and often missed.
- **Lifestyle:** tobacco, heavy alcohol, excess weight and constant heat.

Sometimes no cause is found. That is frustrating, but it does not mean nothing can be done.

## Is infertility usually the woman's problem?
No. In many couples the man's side plays a part. In our families the wife is often sent for tests for years before the husband gives a single sample. A semen test is quick, inexpensive and painless, so it should come first, not last.

## Which tests does a doctor start with?
1. **History and examination:** past illness, surgery, tablets, work and habits.
2. **Semen analysis,** done twice if low. Here is [how to read the report](/learn/sperm-count-what-is-normal).
3. **Hormone blood tests** when the count is low or desire is low.
4. **Scrotal ultrasound** if the doctor suspects a varicocele or blockage.
5. **Genetic tests** when the count is very low or zero.

## What can a couple do at home while waiting?
Have sex every two to three days through the month; there is no need to chase one exact day. Stop tobacco, keep alcohol low, avoid heat, and work on weight and sleep together. The full list is in [how to increase sperm count naturally](/learn/how-to-increase-sperm-count-naturally).

## How do we handle family pressure?
Agree on one sentence that both of you will say, such as "We are seeing a doctor and will share news when there is some." You owe nobody the details. If the stress is affecting your marriage or sleep, ask the clinic for a counsellor.

## Be careful with big promises
Any product or centre that promises a baby, a number or a date is not being honest with you. Ask what the promise is based on, and keep your specialist informed about everything you take.

## What we don't claim
Naikurana is a herbal food supplement. It is not a solution for infertility, and it should never delay a test or a specialist visit.

## Where Naikurana fits
Some men take Naikurana as part of a healthy routine while their tests go on, with their doctor's knowledge. Read [what small studies on the seed have measured](/benefits/male-fertility), see the [packs and prices](/shop/naikurana), or ask questions privately on a [doctor call](/consult).

${DOCTOR}`,
    faqs: [
      { q: 'What is the first test for male infertility?', a: 'A semen analysis. It checks sperm count, movement and shape, and is repeated if the first result is low.' },
      { q: 'After how long should we see a doctor?', a: 'After 12 months of trying, or after 6 months if the woman is over 35. Go sooner if either of you has a known problem.' },
      { q: 'Can male infertility be corrected?', a: 'Often there is something that can be done, such as correcting a varicocele, a hormone problem or a habit, or using assisted methods. It depends on the cause, so get a diagnosis first.' },
      { q: 'Can gym supplements cause infertility?', a: 'Anabolic steroids and testosterone can stop sperm production. Tell your doctor about anything you have taken for the gym.' },
    ],
    sources: [
      { label: 'World Health Organization: Infertility fact sheet', url: 'https://www.who.int/news-room/fact-sheets/detail/infertility' },
      { label: 'WHO: 1 in 6 people globally affected by infertility (2023)', url: 'https://www.who.int/news/item/04-04-2023-1-in-6-people-globally-affected-by-infertility' },
      { label: 'Endocrine Society: Hypogonadism', url: 'https://www.endocrine.org/patient-engagement/endocrine-library/hypogonadism' },
    ],
  },
  {
    slug: 'low-testosterone-signs-men-over-40', category: 'Men', cover: 'b-testo',
    title: 'Low Testosterone Symptoms in Men Over 40, and How to Check',
    excerpt: 'Tired, low in desire, losing muscle? The signs of low testosterone, the other causes that look the same, and the right way to test.',
    target_keyword: 'low testosterone symptoms', related_page: '/benefits/testosterone', tags: ['testosterone', 'men over 40', 'hormones'],
    seo: { title: 'Low Testosterone Symptoms in Men Over 40', description: 'Signs of low testosterone, what else can cause them, why the test must be done twice in the morning, and the daily habits worth starting now.' },
    body_md: `**Quick answer:** The clearest signs of low testosterone are lower sexual desire, weaker or fewer morning erections, and difficulty with erection. Tiredness, low mood, less muscle and more belly fat can also appear, but they have many other causes. Only blood can confirm it: two early-morning tests, on different days, along with symptoms.

| Sign | Could also be |
|---|---|
| Low desire | Stress, poor sleep, relationship strain, some tablets |
| Tiredness | Sleep apnoea, anaemia, thyroid, diabetes |
| Low mood, irritability | Depression, overwork |
| Less muscle, more belly | Less activity, more calories |
| Fewer morning erections | Blood vessel problems, diabetes |

## Is it normal for testosterone to fall with age?
Yes, a slow fall from the 30s or 40s is usual, and most men never fall below the normal range. Extra weight, poor sleep and long-term illness often lower it more than age does. That is good news, because those can be worked on.

## How is low testosterone tested?
1. Give blood **between 7 and 10 in the morning**, when the level is highest.
2. Repeat it on another day. One low reading is not enough.
3. Ask the doctor to read it with your symptoms. The usual adult range is about 300 to 1,000 ng/dL, and it varies by lab.
4. If it is low, the doctor may check LH, FSH, prolactin and other levels to find the reason.

An evening test, or a test during a fever, can look falsely low.

## Which habits support healthy testosterone?
- **Lose extra belly weight.** For many men this is the change that matters most.
- **Sleep 7 to 8 hours,** and get checked if you snore loudly or wake up choking.
- **Strength training** two or three times a week.
- **Enough protein, zinc and vitamin D** from food and sunlight.
- **Less alcohol** and no tobacco.

There is a simple weekly plan in [how to support testosterone naturally](/learn/how-to-support-testosterone-naturally).

## Are testosterone injections a good idea?
Only when a doctor has confirmed the diagnosis and will follow you with regular blood tests. Testosterone from outside can **lower sperm production**, so it is not for men who still want children. Buying it through a gym is risky.

## Do natural testosterone boosters work?
Most have thin evidence. A 2019 review found better support for a few plants, including *Mucuna pruriens* and ashwagandha, but the mucuna figures came mainly from men with low sperm counts at one clinic, not from healthy men in their 50s. A 2022 review added that the changes from supplements are modest and may not translate into something you can feel. Sleep, weight and exercise come first.

## When should I see a doctor soon?
If desire or erections have changed for more than three months, if you have breast tenderness, or if you feel low most days. Erection trouble can be an early sign of heart or sugar problems, so do not hide it.

## What we don't claim
Naikurana is a herbal food supplement, not a hormone. We do not say it corrects low testosterone.

## Where Naikurana fits
Read [what the studies on the seed measured](/benefits/testosterone), see the [packs and prices](/shop/naikurana), or talk it over privately with a [doctor](/consult).

${DOCTOR}`,
    faqs: [
      { q: 'What are the first signs of low testosterone?', a: 'Lower sexual desire and fewer morning erections are the most specific early signs. Tiredness alone usually has another cause.' },
      { q: 'What time should I test testosterone?', a: 'Between 7 and 10 in the morning, on two different days.' },
      { q: 'What is a normal testosterone level?', a: 'About 300 to 1,000 ng/dL in adult men, depending on the lab and your age. A doctor should read it with your symptoms.' },
      { q: 'Can low testosterone be raised without injections?', a: 'When weight, sleep or an illness is behind it, working on that can raise the level. A doctor can tell you which applies to you.' },
    ],
    sources: [
      { label: 'Endocrine Society: Hypogonadism (low testosterone)', url: 'https://www.endocrine.org/patient-engagement/endocrine-library/hypogonadism' },
      { label: 'Santos HO et al. Phytotherapics, testosterone and sperm: a focused review. J Ethnopharmacol 2019', url: 'https://pubmed.ncbi.nlm.nih.gov/30790614/' },
      { label: 'Santos HO et al. Nonpharmacological interventions for testosterone and sperm: a scoping review. Clin Ther 2022', url: 'https://pubmed.ncbi.nlm.nih.gov/35810031/' },
    ],
  },
  {
    slug: 'why-do-i-feel-sleepy-in-the-afternoon', category: 'Family', cover: 'b-office',
    title: 'Why Do I Feel Sleepy in the Afternoon? 8 Ways to Stay Fresh',
    excerpt: 'That heavy, sleepy hour after lunch has simple reasons. What to change on your plate and in your day, and when tiredness needs a test.',
    target_keyword: 'sleepy in the afternoon', related_page: '/benefits/office-workers', tags: ['afternoon tiredness', 'energy', 'office'],
    seo: { title: 'Sleepy in the Afternoon? 8 Ways to Stay Fresh', description: 'Why you feel sleepy after lunch, eight easy changes for your plate and routine, and the signs that afternoon tiredness needs a blood test.' },
    body_md: `**Quick answer:** Feeling sleepy in the afternoon is partly natural: the body clock dips between about 1 and 4 pm. A big rice lunch, a short night and sitting still make it much heavier. A smaller lunch with more vegetables and protein, a 10-minute walk after eating, and 7 to 8 hours of sleep help most people within a week or two.

| Cause | Quick fix |
|---|---|
| Natural body-clock dip | Plan light tasks for 2 to 3 pm |
| Heavy, rice-led lunch | Half the plate vegetables, a quarter rice |
| Short sleep | Sleep 30 minutes earlier |
| Sitting after lunch | Walk for 10 to 15 minutes |
| Too little water | Drink a glass before and after lunch |

## Why does lunch make me sleepy?
After a large meal, blood sugar rises and then falls, and digestion takes up energy. The bigger and starchier the meal, the stronger the effect. Add a short night and the natural afternoon dip, and your eyes close at the desk.

## What should I eat for lunch to stay awake?
Keep your Kerala meal, but change the shares on the plate:
- **Half:** thoran, avial, salad or other vegetables
- **A quarter:** fish, egg, chicken, dal or kadala
- **A quarter:** rice, preferably red matta
- Curd or buttermilk instead of payasam or a sweet

Eat slowly and stop just before you feel full.

## 8 ways to beat the afternoon slump
1. Walk for 10 to 15 minutes after lunch, even inside the building.
2. Eat a smaller lunch and a small snack at 4 pm, such as nuts or a banana.
3. Get daylight in the morning and again after lunch.
4. Drink water through the morning, not all at once.
5. Have your last tea or coffee before 3 pm, so that it doesn't steal the night's sleep.
6. If you can nap, keep it to **15 to 20 minutes**, before 3 pm.
7. Put calls and moving tasks at 2 pm, and reading at 10 am.
8. Go to bed and wake up at the same time, even on Sundays.

## Is it safe to drive when I feel sleepy after lunch?
No. If you drive for work and feel your eyes closing, stop in a safe place and nap for 15 to 20 minutes. Loud music and an open window do not keep a sleepy driver awake.

## When is afternoon tiredness a health problem?
See a doctor if it lasts more than three or four weeks in spite of good sleep, or if you also have:
- loud snoring, or waking up choking (sleep apnoea)
- great thirst and passing urine often (diabetes)
- breathlessness or pale skin (anaemia)
- weight gain and feeling cold (thyroid)
- low mood on most days

A simple blood test for haemoglobin, sugar and thyroid answers many of these questions.

## What we don't claim
Naikurana is a herbal food supplement. There are no good studies showing that it stops afternoon sleepiness, and it does not replace sleep.

## Where Naikurana fits
Naikurana has no caffeine, and its seed is naturally high in protein and fibre. Some of our customers take it as a warm morning drink in place of an extra tea. See [Naikurana for office workers](/benefits/office-workers), more [desk job energy habits](/learn/desk-job-energy-habits) and the [packs and prices](/shop/naikurana). If you are tired all the time, start with a [doctor](/consult), not a supplement.

${DOCTOR}`,
    faqs: [
      { q: 'Is it normal to feel sleepy after lunch every day?', a: 'A mild dip is normal. If you fall asleep without meaning to, or it lasts for weeks in spite of good sleep, get checked.' },
      { q: 'How long should an afternoon nap be?', a: 'About 15 to 20 minutes, before 3 pm. Longer naps can leave you groggy and disturb your night.' },
      { q: 'Does rice make you sleepy?', a: 'A large portion can. A smaller portion with vegetables and fish, egg or dal is gentler on your energy.' },
      { q: 'Can diabetes cause sleepiness after food?', a: 'Yes, high or swinging blood sugar can. If you are also thirsty and pass urine often, ask for a sugar test.' },
    ],
    sources: [
      { label: 'Cleveland Clinic: Why you may feel tired after eating', url: 'https://health.clevelandclinic.org/tired-after-eating' },
      { label: 'Sleep Foundation: Why do I get sleepy after eating?', url: 'https://www.sleepfoundation.org/physical-health/why-do-i-get-sleepy-after-eating' },
    ],
  },
  {
    slug: 'immunity-boosters-what-really-works', category: 'Family', cover: 'family',
    title: 'Immunity Boosters: What Really Works, and What Is Just a Label',
    excerpt: 'Can you boost immunity? An honest look at foods, sleep, vaccines and herbal products, with a simple plan for a Kerala family.',
    target_keyword: 'immunity booster', related_page: '/benefits/memory-and-family', tags: ['immunity', 'family health', 'kerala food'],
    seo: { title: 'Immunity Boosters: What Really Works (Honest Guide)', description: 'Do immunity boosters work? What science supports: sleep, food, movement and vaccines, plus the truth about herbal powders and vitamin tablets.' },
    body_md: `**Quick answer:** No drink, powder or tablet has been shown to "boost" a healthy person's immunity. What supports it is everyday care: enough sleep, varied food with fruit and vegetables, regular movement, a healthy weight, no tobacco, clean hands and up-to-date vaccines. A supplement helps mainly when you are short of something, such as vitamin D, iron or zinc.

| Step | How sure is it? |
|---|---|
| Vaccines on time | Strong evidence for the illnesses they cover |
| Hand washing, safe food | Strong evidence |
| Sleep, food, exercise, no smoking | Good evidence for overall health |
| Correcting a real deficiency | Helpful when a test shows it |
| "Immunity booster" powders and shots | Little or no proof in healthy people |

## Can you really boost your immunity?
Not in the way advertisements suggest. The immune system is a network of many cells, not a tank to be filled. More activity is not always better either: allergies and autoimmune illness come from an immune system that reacts too much. A better aim is a **well-supported** immune system.

## Which foods support immunity?
A normal, colourful Kerala diet does the job:
- **Fruits:** guava, gooseberry (nellikka), papaya, orange, banana
- **Greens and vegetables:** cheera, muringa leaves, carrot, pumpkin
- **Protein:** fish, egg, dal, kadala, curd
- **Nuts and seeds:** a small handful a day
- **Turmeric, ginger, garlic and pepper:** good for cooking, but not a shield against infection

Many adults who work indoors are low in **vitamin D**. Ask for a test instead of guessing.

## A simple weekly plan for the family
1. Two fruits a day for everyone.
2. A leafy green three times a week or more.
3. Seven to eight hours of sleep for adults, more for children.
4. A 30-minute walk on five days.
5. Hands washed before food and after coming home.
6. Vaccine cards checked once a year, including flu for elders.

## Do herbal immunity boosters work?
Some herbs change immune cells in a laboratory. That is not the same as fewer infections in people, and for most products nobody has tested it. For *Mucuna pruriens* seed, the immunity research so far is in cells and animals, not in people, so we do not sell it as an immunity booster.

"Natural" also does not mean suitable for everyone. If you have an autoimmune illness, a transplant or cancer care, ask your doctor before taking any herbal product.

## Why do I fall ill so often?
Two to three colds a year is usual for adults, and more for parents of small children. See a doctor if you have repeated chest infections, infections that need hospital care, weight loss, or a fever that keeps returning. Poorly controlled diabetes is a common hidden reason in Kerala.

## What we don't claim
Naikurana is a herbal food supplement. We do not say it prevents infections or boosts immunity.

## Where Naikurana fits
The seed is naturally high in protein and fibre, so it can be one nourishing part of a family's food habits. See [how families take it](/benefits/memory-and-family), [who should not take it](/learn/mucuna-pruriens-side-effects) and the [packs and prices](/shop/naikurana).

${DOCTOR}`,
    faqs: [
      { q: 'What is the best immunity booster?', a: 'For healthy people, vaccines, sleep, varied food and exercise have far better support than any product sold as a booster.' },
      { q: 'Which fruit is best for immunity?', a: 'No single fruit is best. Guava, gooseberry and citrus are rich in vitamin C, and variety matters more than one fruit.' },
      { q: 'Should I take vitamin C or zinc every day?', a: 'Most people get enough from food. Large doses do not help more and can cause stomach trouble. Take them if a doctor finds you are low.' },
      { q: 'Is Naikurana an immunity booster?', a: 'No. There are no human studies showing that. It is a protein and fibre rich herbal food supplement.' },
    ],
    sources: [
      { label: 'Harvard Health: How to boost your immune system', url: 'https://www.health.harvard.edu/staying-healthy/how-to-boost-your-immune-system' },
      { label: 'Harvard Health: Can supplements help boost your immune system?', url: 'https://www.health.harvard.edu/healthy-aging-and-longevity/can-supplements-help-boost-your-immune-system' },
    ],
  },
  {
    slug: 'weakness-after-fever-how-to-recover-strength', category: 'Family', cover: 'cta',
    title: 'Weakness After Fever: How to Get Your Strength Back',
    excerpt: 'Still weak after a viral fever or dengue? What to eat, how much to rest, how to rebuild stamina week by week, and the warning signs.',
    target_keyword: 'weakness after fever', related_page: '/benefits/office-workers', tags: ['stamina', 'recovery', 'strength'],
    seo: { title: 'Weakness After Fever: How to Recover Your Strength', description: 'Weak after a viral fever or dengue? A gentle week-by-week plan with food, rest and walking, how long it lasts, and when to see a doctor.' },
    body_md: `**Quick answer:** Weakness after a fever is common and usually fades within two to three weeks. Drink enough, eat small meals with protein, sleep well, and return to activity slowly: a short walk first, normal work next, exercise last. See a doctor if you are still weak after three weeks, or at once if there is bleeding, breathlessness, chest pain or a returning fever.

| Week | What to do |
|---|---|
| 1 | Rest, fluids, soft food, a few minutes of walking at home |
| 2 | 10 to 15 minute walks, light work, normal meals |
| 3 | 20 to 30 minute walks, most daily work |
| 4 | Begin light strength exercises if you feel well |

## Why do I feel so weak after a fever?
The body uses a lot of energy to fight an infection. You also eat less, sleep badly, lose fluid and lie down for days, and muscle is lost quickly in bed. In people over 40 it can take longer to build back. After dengue, tiredness for a few weeks is very common.

## What should I eat to recover strength?
- **Fluids:** kanji water, tender coconut, buttermilk, soup. People with kidney or heart problems should ask how much is right for them.
- **Protein at every meal:** egg, fish, chicken, dal, cherupayar, curd
- **Soft, easy meals:** kanji with payar, idli, upma, steamed banana
- **Fruit:** papaya, orange, banana, pomegranate

Five small meals are easier than three large ones while your appetite is low.

## How do I rebuild my stamina safely?
1. Begin only after 48 hours without fever.
2. Walk on level ground for five minutes, twice a day.
3. Add a few minutes every two days.
4. If you are much more tired the **next** day, go back a step.
5. Leave the gym, football and heavy lifting until you can walk 30 minutes easily.

When you are fully well, continue with the plan in [how to increase stamina after 40](/learn/how-to-increase-stamina-after-40).

## How long does weakness last after dengue or viral fever?
Two to three weeks for most people. For some it goes on for a month or more. Beyond three weeks, ask for a check of haemoglobin, sugar, thyroid, vitamin D and B12.

## When should I go to hospital?
Go the same day for bleeding from the gums or nose, black stools, severe stomach pain, repeated vomiting, breathlessness, chest pain, confusion, fainting or a fever that returns. In dengue, the risky time is often **just after the fever goes down**, so do not relax too early.

## Should I take a tonic or supplement?
Food, fluids and time do most of the work. If you were eating poorly for long, a doctor may suggest iron or vitamins after a test. Do not begin any herbal supplement during the illness or while you are on a course of tablets without asking.

## What we don't claim
Naikurana is a herbal food supplement. It has not been studied for recovery after a fever, and we do not say it shortens it.

## Where Naikurana fits
Once you are well and eating normally, a protein-rich drink can be one part of building back good food habits. Read [how to take Naikurana](/how-to-use), [who should not take it](/learn/mucuna-pruriens-side-effects), see the [packs and prices](/shop/naikurana), or ask a [doctor](/consult) first.

${DOCTOR}`,
    faqs: [
      { q: 'How many days does weakness last after viral fever?', a: 'Usually two to three weeks. If it goes on longer or gets worse, see a doctor.' },
      { q: 'What is the best food for weakness after fever?', a: 'Soft meals with protein, such as kanji with cherupayar, egg, fish and curd, along with plenty of fluids and fruit.' },
      { q: 'Can I exercise after a fever?', a: 'Wait at least 48 hours after the fever ends, begin with short walks, and return to hard exercise only when daily work feels easy.' },
      { q: 'Why am I dizzy after a fever?', a: 'Often from low fluids or lying down for long. Stand up slowly and drink more. If you faint or it continues, see a doctor.' },
    ],
    sources: [
      { label: 'Cleveland Clinic: Post-viral syndrome', url: 'https://my.clevelandclinic.org/health/diseases/post-viral-syndrome' },
      { label: 'World Health Organization: Dengue and severe dengue', url: 'https://www.who.int/news-room/fact-sheets/detail/dengue-and-severe-dengue' },
    ],
  },
  {
    slug: 'mucuna-pruriens-side-effects', category: 'Science', cover: 'seeds',
    title: 'Is Mucuna Pruriens Safe? Who Should Not Take Naikurana',
    excerpt: 'Mucuna pruriens seed contains natural L-DOPA, so it is not for everyone. Who should avoid it, which tablets do not mix, and what to watch for.',
    target_keyword: 'is mucuna pruriens safe', related_page: '/how-to-use', tags: ['safety', 'mucuna pruriens', 'l-dopa'],
    seo: { title: 'Is Mucuna Pruriens Safe? Who Should Not Take It', description: 'Is mucuna pruriens (Naikurana) safe? Who should avoid it, the prescribed tablets it can clash with, common complaints, and how to start carefully.' },
    body_md: `**Quick answer:** For most healthy adults, mucuna pruriens seed powder is considered possibly safe for up to about 20 weeks; loose stools and gas are the usual complaints. It is **not for everyone**, because the seed contains natural L-DOPA. Avoid it in pregnancy and breastfeeding, with a mental illness, melanoma, liver disease or a stomach ulcer, and with the tablets listed below unless your doctor agrees.

| Situation | What to do |
|---|---|
| Pregnant or breastfeeding | Do not take it |
| On Parkinson's tablets (levodopa) | Do not add it without your neurologist |
| On MAO-inhibitor or psychiatric tablets | Do not take it without your doctor |
| On blood pressure or diabetes tablets | Ask first; pressure or sugar may drop too low |
| Heart rhythm problem | Ask your cardiologist first |
| Surgery planned | Stop at least 2 weeks before, and tell the team |

## Why is L-DOPA important for safety?
L-DOPA (levodopa) is a natural part of the seed, and it is also the active ingredient in tablets that doctors prescribe for Parkinson's. The body turns it into dopamine, which affects movement, mood, blood pressure and nausea. That is why this seed deserves more care than an ordinary food. Our own batches measured 3.61 to 4.88% L-DOPA.

## Which prescribed tablets do not mix with it?
- **MAO inhibitors,** such as selegiline or phenelzine: blood pressure can rise dangerously.
- **Levodopa** for Parkinson's: the effects add up.
- **Antipsychotic tablets:** the seed may work against them.
- **Blood pressure tablets,** especially methyldopa: pressure may fall too low.
- **Diabetes tablets or insulin:** sugar may fall too low.
- **Some antidepressants:** ask your doctor or pharmacist.

If you are not sure what group your tablet belongs to, send its name to your doctor before you start. Never stop a prescribed tablet to take a supplement.

## What complaints can it cause?
Loose stools, gas, nausea or a bloated feeling are the common ones, mostly in the first days. Because of the L-DOPA, some people may feel dizzy, have a racing heartbeat, a headache, poor sleep or vivid dreams. **Stop and see a doctor** for fainting, a pounding heartbeat, confusion, hearing or seeing things, or a strong change in mood.

## Is it safe for children?
There is no good research on this supplement in children, and it contains an active natural compound. Please do not give it to a child without the advice of a paediatrician.

## Is the itchy pod dangerous?
The hairs on the outside of the pod cause strong itching and must never be eaten. Good powder is made only from fully de-haired seed. Read [why the pods itch](/learn/why-naikurana-pods-itch).

## How do I start carefully?
1. Check the list above, and ask your doctor if you take any daily tablet.
2. Begin with a small amount and see how you feel for a few days.
3. Do not go above the serving printed on the pack.
4. Do not combine it with another L-DOPA or "dopamine" supplement.
5. Take a break and review after about three months, since longer use has not been well studied.

## What we don't claim
We do not say Naikurana is free of risk or right for everybody. It is a herbal food supplement for healthy adults.

## Where Naikurana fits
If none of the cautions apply to you, read [how to take it](/how-to-use), check the [lab reports](/quality) and see the [packs and prices](/shop/naikurana). If you are in doubt, ask in a private [doctor call](/consult) before you buy.

${DOCTOR}`,
    faqs: [
      { q: 'Can I take mucuna pruriens every day?', a: 'Studies have used seed powder daily for about three months, and up to about 20 weeks. Longer use has not been well studied, so take a break and review with a doctor.' },
      { q: 'Can I take Naikurana with blood pressure tablets?', a: 'Ask your doctor first. The L-DOPA in the seed can lower blood pressure, and the two together may lower it too much.' },
      { q: 'Can people with diabetes take it?', a: 'Only after asking their doctor, because sugar may drop too low along with diabetes tablets or insulin.' },
      { q: 'Can I take it instead of my Parkinson’s tablets?', a: 'No. The amount of L-DOPA in a herbal powder varies. Changing Parkinson’s tablets without your neurologist can be dangerous.' },
    ],
    sources: [
      { label: 'WebMD: Cowhage (Mucuna pruriens), safety and interactions', url: 'https://www.webmd.com/vitamins/ai/ingredientmono-1020/cowhage' },
      { label: 'Contin M et al. Mucuna pruriens in Parkinson disease: comparison with levodopa. Clin Neuropharmacol 2015', url: 'https://pubmed.ncbi.nlm.nih.gov/26366963/' },
    ],
  },
];
