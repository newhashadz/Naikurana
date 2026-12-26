// Site structure for health questions. Each topic has one main page ("pillar") that should rank for the broad search,
// and guides around it that answer one question each. Articles join a topic by matching `match` against their slug,
// main keyword and tags, first topic wins, so new articles from the scheduled writer find their place by themselves.
export const TOPICS = [
  {
    slug: 'male-fertility', name: 'Male fertility', icon: 'heart', image: 'b-fert', pillar: '/benefits/male-fertility',
    h1: 'Male Fertility and Sperm Count: Guides for Couples',
    title: 'Male Fertility and Sperm Count Guides | Naikurana', description: 'Clear guides on sperm count, normal ranges, male infertility tests and the daily habits that matter for couples planning a baby.',
    intro: 'If you are planning a baby and it is taking time, start here: what the numbers on a semen report mean, which habits matter, and when to see a specialist.',
    answer: 'Male factors play a part in many couples who are waiting for a baby, so both partners should be tested together. New sperm take about three months to form. Stop smoking, keep alcohol low, avoid heat, sleep well and repeat the semen test after three months.',
    match: /fertil|sperm|semen|motility|morpholog|varicocele|planning a baby/i,
  },
  {
    slug: 'testosterone', name: 'Testosterone and men over 40', icon: 'strength', image: 'b-testo', pillar: '/benefits/testosterone',
    h1: 'Testosterone and Men’s Health After 40',
    title: 'Testosterone Guides for Men Over 40 | Naikurana', description: 'Guides on low testosterone signs, the right way to test, and the sleep, food and exercise habits that support healthy levels in men over 40.',
    intro: 'Low energy, a growing waist or less desire can have many causes. These guides explain what testosterone does, how to test it properly and what helps.',
    answer: 'A low testosterone level can only be confirmed with a morning blood test, repeated on a second day. Losing belly fat, sleeping 7 to 8 hours and strength exercise two or three times a week are the best-supported ways to keep healthy levels.',
    match: /testosterone|libido|men over 40|men'?s health|male hormone|stamina for men/i,
  },
  {
    slug: 'immunity', name: 'Immunity', icon: 'shield', image: 'family', pillar: '/learn/immunity-boosters-what-really-works',
    h1: 'Immunity: What Really Helps Your Family',
    title: 'Immunity Guides: What Really Helps | Naikurana', description: 'Honest guides on immunity: food, sleep, vaccines and hygiene, which "boosters" have proof, and recovering strength after a fever.',
    intro: 'There is a lot of advertising around immunity. These guides separate what is proven from what is only a claim.',
    answer: 'No powder or drink has been proven to raise the immunity of a healthy person overnight. Sleep, varied food, exercise, not smoking, clean hands and vaccines on time are what keep the body’s defences working well.',
    match: /immun|after fever|post.?viral|recover strength|dengue/i,
  },
  {
    slug: 'energy-and-stamina', name: 'Energy, stamina and tiredness', icon: 'sun', image: 'b-office', pillar: '/benefits/office-workers',
    h1: 'Energy, Stamina and Afternoon Tiredness',
    title: 'Energy, Stamina and Tiredness Guides | Naikurana', description: 'Why you feel sleepy after lunch, how to build stamina, and which tests to ask for when tiredness does not go away.',
    intro: 'Sleepy after lunch, or tired by the evening? Find the everyday causes, simple fixes, and the signs that need a blood test.',
    answer: 'A dip in the early afternoon is normal. A heavy rice lunch, short sleep and long sitting make it worse. Eat a lighter plate, walk for 10 minutes after lunch and sleep 7 to 8 hours. If tiredness lasts more than three or four weeks, ask your doctor for blood tests.',
    match: /energy|tired|sleep|stamina|fatigue|desk.?job|weakness|afternoon|protein|gym|fitness|muscle|workout/i,
  },
  {
    slug: 'mucuna-pruriens', name: 'The plant: Naikurana and L-DOPA', icon: 'leaf', image: 'pods-closeup', pillar: '/learn/mucuna-pruriens-velvet-bean',
    h1: 'Naikurana (Mucuna Pruriens): Plant, Science and Safe Use',
    title: 'Mucuna Pruriens Guides: Science and Safety | Naikurana', description: 'Everything about Naikurana, the velvet bean: names, nutrition, L-DOPA, how the seed is processed, how to choose a powder and who should avoid it.',
    intro: 'Naikurana is the Kerala name for Mucuna pruriens, the velvet bean. Read how it grows, what is in the seed, and who should not take it.',
    answer: 'Naikurana is the seed of Mucuna pruriens. It holds about 37 g of protein and 19 g of fibre per 100 g and natural L-DOPA. The hairs on the pod cause itching, so only fully de-haired seed is used. It is not for pregnant or breastfeeding women, or people on tablets for Parkinson’s or mental health without their doctor’s advice.',
    match: /mucuna|velvet bean|l-?dopa|dopamine|naikurana|kaunch|kapika|pod|seed/i,
  },
];
/** The topic an article belongs to, or null. */
export function topicOf(a) {
  const strong = `${a.slug} ${a.alt_slug || ''} ${a.target_keyword || ''}`.replace(/-/g, ' ');
  const weak = (a.tags || []).join(' ');
  return TOPICS.find((t) => t.match.test(strong)) || TOPICS.find((t) => t.match.test(weak)) || null;
}
