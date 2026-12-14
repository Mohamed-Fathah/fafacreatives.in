/*
 * FAFA CREATIVES — ALL PRICES LIVE HERE.
 * Edit a number or a line below and every page that shows it updates:
 *   - Home page  → Pricing cards, add-ons table, terms, "from ₹…" in the FAQ
 *   - /work/     → Brand design packages (with the Book / Pay on GPay pop-up)
 * Prices are plain numbers in rupees (no commas, no ₹ sign).
 */
window.FAFA_PRICING = {
  currency: '₹',
  label: 'Starting at',

  // Shown once above the video packages
  includes: 'Every package includes Tamil script polish, AI voice-over, animation, Tamil captions (Anek Tamil) and a 9:16 export.',

  // Video packages (home page)
  packages: [
    {
      id: 'starter', name: 'Starter Reel', price: 4999, unit: '',
      blurb: 'One short reel to test the format.',
      features: ['15–30 s AI-animated reel', '1 style', '1 revision', 'Delivery in 5 working days']
    },
    {
      id: 'story', name: 'Story Reel', price: 9999, unit: '', featured: true,
      blurb: 'A full story, told in Tamil.',
      features: ['30–60 s story reel', 'Script + voice + animation + captions', '2 revisions', 'Delivery in 7 working days']
    },
    {
      id: 'explainer', name: 'Explainer', price: 14999, unit: '',
      blurb: 'Explain an idea, a cause or a product.',
      features: ['60–90 s animated explainer', 'Vox / papercut style', 'Research-backed script', '2 revisions', 'Delivery in 10 working days']
    },
    {
      id: 'monthly4', name: 'Monthly 4', price: 29999, unit: '/ month',
      blurb: 'A steady weekly reel for your page.',
      features: ['4 reels a month (up to 45 s each)', 'Content calendar', '2 revisions each']
    },
    {
      id: 'monthly8', name: 'Monthly 8', price: 49999, unit: '/ month',
      blurb: 'Two reels a week, first in the queue.',
      features: ['8 reels a month', 'Content calendar', 'Priority delivery']
    }
  ],

  // Small table under the cards. Use price for a fixed amount, or text for anything else.
  addons: [
    { name: 'Extra revision round', price: 1000 },
    { name: 'English (or second-language) version of the same reel', price: 2500 },
    { name: '16:9 YouTube version', price: 1500 },
    { name: 'Rush delivery (48 h)', text: '+30%' },
    { name: 'Brand design (poster / label)', price: 1500, prefix: 'from ', suffix: ' per design', link: './work/#brand-packages' }
  ],

  terms: [
    '50% advance to start, balance before final files.',
    'Preview is watermarked; final files are released after full payment.',
    'Revisions = changes to the approved script. A new script is a new reel.',
    'Quote valid for 7 days. Prices exclude any paid stock, music licences or ad spend.'
  ],

  // Brand design packages (shown on /work/ under "Brand design packages")
  designPackages: [
    {
      id: 'design-starter', name: 'Starter', price: 4999, unit: '/ project',
      blurb: 'Perfect for small businesses & social-first brands.',
      features: ['5 Social Media Posts', '2 Story Templates', '1 Poster Design', '2 Revision Rounds'],
      excluded: ['Brand Guidelines', 'Motion / Video']
    },
    {
      id: 'design-growth', name: 'Growth', price: 12999, unit: '/ project', featured: true,
      blurb: 'For brands ready to level up their visual system.',
      features: ['Logo Design + Brand Mark', '10 Social Media Posts', '3 Poster Designs', 'Basic Brand Guidelines', '1 Reel / Short Video', '3 Revision Rounds']
    },
    {
      id: 'design-premium', name: 'Premium', price: 24999, unit: '/ project',
      blurb: 'Complete brand overhaul + ongoing content system.',
      features: ['Full Brand Identity System', '20 Social Media Posts', '6 Poster Designs', 'Full Brand Guidelines PDF', '3 Reels + Motion Graphics', 'Unlimited Revisions']
    }
  ]
};

/* Format a rupee amount: 29999 → "₹29,999" */
window.fafaRupees = function (n) {
  return (window.FAFA_PRICING.currency || '₹') + Number(n).toLocaleString('en-IN');
};
