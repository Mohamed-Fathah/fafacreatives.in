/*
 * FAFA CREATIVES — case studies shown in the home page "Work" section.
 * Every card opens the same template: Project / client → The brief → What I made → Process → Result → Video.
 *
 * Rules
 *  - results: ONLY real numbers (views, watch %, shares, leads). Leave the list empty [] and the
 *    whole Result block is hidden on the site. Add numbers 7 days after posting.
 *  - draft: true → kept here but NOT shown on the site. Remove the line (or set false) to publish.
 *  - client: leave '' if you don't want to name the client; the card then shows the project only.
 *  - video: an .mp4 path, or youtube: 'VIDEO_ID' for a YouTube / Shorts embed. Leave both out to show the image.
 *  - thumb: 9:16 image for the card (WebP, 360×640).
 */
window.FAFA_CASES = [
  {
    id: 'ig-marriage',
    title: 'Who is closest to a man? — a Tamil marriage story',
    client: '',
    tag: 'Tamil AI story reel',
    thumb: './assets/work/ig-marriage.webp',
    brief: 'A 2-minute Tamil story reel on marriage, with the same two faceless characters through a bazaar, a palace, a home and a wedding — ending on a book promotion.',
    made: '2:19 · 9:16 · Tamil voice-over · word-by-word captions · 2D storybook style',
    process: ['Script', 'Tamil voice', 'Characters & sets', 'Animation', 'Captions & sound'],
    results: [{ label: 'views on Instagram (Dec 2026)', value: '234,000+' }],
    video: './work/media/ig-marriage.mp4',
    poster: './work/media/ig-marriage.jpg',
    link: {"href":"https://www.instagram.com/reel/DgiIMAMBBYl/","text":"Watch it on Instagram"}
  },
  {
    id: 'ig-the-one',
    title: 'Who is my match? — the one written for you',
    client: '',
    tag: 'Tamil AI story reel',
    thumb: './assets/work/ig-the-one.webp',
    brief: 'A Tamil story reel about choosing a life partner, told through warm flat-colour scenes, a wish list and two closed doors.',
    made: '2:14 · 9:16 · Tamil voice-over · captions · flat 2D animation',
    process: ['Script', 'Tamil voice', 'Scenes', 'Animation', 'Captions & sound'],
    results: [{ label: 'views on Instagram (Dec 2026)', value: '25,000+' }],
    video: './work/media/ig-the-one.mp4',
    poster: './work/media/ig-the-one.jpg',
    link: {"href":"https://www.instagram.com/reel/DgkmS_8hTqx/","text":"Watch it on Instagram"}
  },
  {
    id: 'ig-bankrupt',
    title: 'Who is truly bankrupt? — Fathah Talks',
    client: 'Fathah Talks (own channel)',
    tag: 'Night-silhouette explainer',
    thumb: './assets/work/ig-bankrupt.webp',
    brief: 'A hadith explained as a night-time silhouette film: glowing good deeds, a city skyline and an hourglass, with the source on screen.',
    made: '2:41 · 9:16 · Tamil voice-over · source cards · 2.5D silhouette animation',
    process: ['Script & source check', 'Tamil voice', 'Silhouette scenes', 'Animation', 'Captions & sound'],
    results: [{ label: 'views on Instagram (Dec 2026)', value: '22,000+' }],
    video: './work/media/ig-bankrupt.mp4',
    poster: './work/media/ig-bankrupt.jpg',
    link: {"href":"https://www.instagram.com/reel/Dgfq52CBG91/","text":"Watch it on Instagram"}
  },
  {
    id: 'ig-cup',
    title: 'A love story inside an ordinary cup',
    client: '',
    tag: 'Cinematic 3D story',
    thumb: './assets/work/ig-cup.webp',
    brief: 'A short, warm 3D-lit story built around one cup — soft light, steam and a night city.',
    made: '1:24 · 9:16 · Tamil voice-over · cinematic 3D look',
    process: ['Script', 'Tamil voice', 'Sets & lighting', 'Animation', 'Captions & sound'],
    results: [{ label: 'views on Instagram (Dec 2026)', value: '5,200+' }],
    video: './work/media/ig-cup.mp4',
    poster: './work/media/ig-cup.jpg',
    link: {"href":"https://www.instagram.com/reel/Dg2wzGXzA5n/","text":"Watch it on Instagram"}
  },
  {
    id: 'street-dog',
    title: 'Two brothers & a street dog',
    client: 'Jamaat-e-Islami Hind Tamil Nadu',
    tag: 'Tamil AI cartoon',
    thumb: './assets/work/street-dog.webp',
    brief: 'A 60-second Tamil kids’ cartoon about kindness to animals, with every fact checked before posting.',
    made: '60 s · 6 pieces × 10 s · 9:16 · Tamil dialogue · Google Flow + CapCut',
    process: ['Story in 6 beats', 'Fact check', 'Tamil lines & timing', 'Characters & keyframes', 'Video, edit & score'],
    results: [],
    link: { href: './work/ai-animation/', text: 'Read the full making-of' }
  },
  {
    id: 'kitten',
    title: 'Two children, a kitten, and a lesson in kindness',
    client: '',
    tag: 'AI story reel',
    thumb: './assets/work/kitten.webp',
    brief: 'A kids’ story about kindness, told as a short animated film with the same faces, clothes and street in every shot.',
    made: '2:00 · 9:16 · 3D storybook style',
    process: ['Script', 'Characters & keyframes', 'Animation', 'Edit & sound', 'Delivery'],
    results: [],
    video: './work/media/film-kitten.mp4',
    poster: './work/media/film-kitten.jpg'
  },
  {
    id: 'mei-porul-explainer',
    title: 'News explainer, cut for the scroll',
    client: 'Mei Porul',
    tag: 'Explainer edit',
    thumb: './assets/work/election.webp',
    brief: 'Turn a talking-head news explainer into a vertical video that holds attention for three minutes.',
    made: '2:52 · 9:16 · talking head, punch-in zooms, headline cards, charts, archive footage',
    process: ['Footage review', 'Edit & pacing', 'Headline cards & charts', 'Captions', 'Delivery'],
    results: [],
    video: './work/media/film-election.mp4',
    poster: './work/media/film-election.jpg'
  },
  {
    id: 'mei-porul-logo',
    title: 'Mei Porul — logo reveal',
    client: 'Mei Porul',
    tag: 'Logo VFX',
    thumb: './assets/work/logo.webp',
    brief: 'An animated logo reveal to open every explainer on the channel.',
    made: '0:09 · 9:16 and 16:9 · logo VFX',
    process: ['Logo study', 'Motion design', 'Sound', 'Exports for each format'],
    results: [],
    video: './work/media/logo-vertical.mp4',
    poster: './work/media/logo-vertical.jpg'
  },
  {
    id: 'her',
    title: 'Her — an AI animated short',
    client: '',
    tag: 'AI animation',
    thumb: './assets/work/her.webp',
    brief: 'A short film across a tea estate, a night city and fireworks, keeping the same two characters consistent in every shot.',
    made: '0:26 · 16:9 · cinematic AI animation',
    process: ['Story', 'Characters & keyframes', 'Animation', 'Edit & sound', 'Delivery'],
    results: [],
    video: './work/media/film-her.mp4',
    poster: './work/media/film-her.jpg',
    wide: true
  },
  {
    id: 'quran',
    title: 'Tamil Quran — book in the forest',
    client: '',
    tag: '3D product film',
    thumb: './assets/work/quran.webp',
    brief: 'A short 3D product film for a Tamil Quran.',
    made: '0:15 · 16:9 · 3D product film',
    process: ['Concept', '3D scene', 'Animation', 'Edit & sound', 'Delivery'],
    results: [],
    video: './work/media/film-quran.mp4',
    poster: './work/media/film-quran.jpg',
    wide: true
  },

  /* ---- Drafts: not shown on the site until you fill them in and delete "draft: true" ---- */
  {
    id: 'draft-1', draft: true,
    title: 'TODO: project name', client: 'TODO: client or "Personal project — Fathah Talks"', tag: 'TODO',
    thumb: './assets/work/TODO.webp',
    brief: 'TODO: the brief in 1–2 lines',
    made: 'TODO: format, length, style',
    process: ['Script', 'Voice', 'Animation', 'Captions', 'Delivery'],
    results: [ /* e.g. { label: 'Views (7 days)', value: '12,400' } */ ],
    youtube: 'TODO_VIDEO_ID'
  },
  {
    id: 'draft-2', draft: true,
    title: 'TODO: project name', client: 'TODO', tag: 'TODO',
    thumb: './assets/work/TODO.webp',
    brief: 'TODO', made: 'TODO',
    process: ['Script', 'Voice', 'Animation', 'Captions', 'Delivery'],
    results: [], youtube: 'TODO_VIDEO_ID'
  },
  {
    id: 'draft-3', draft: true,
    title: 'TODO: project name', client: 'TODO', tag: 'TODO',
    thumb: './assets/work/TODO.webp',
    brief: 'TODO', made: 'TODO',
    process: ['Script', 'Voice', 'Animation', 'Captions', 'Delivery'],
    results: [], youtube: 'TODO_VIDEO_ID'
  }
];
