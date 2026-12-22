import type {
  CampaignCategory,
  CityId,
  CommunityCampaign,
  CommunityStory,
  Donation,
  PlaceholderPortraitId,
  SpotlightDuration,
  SpotlightTag,
  SupporterEntry,
  SupportKind,
  SupportPackage,
  UserProfile,
  VolunteerInterest,
  VolunteerOpportunity,
} from '../types';
import { getCityConfig } from './cities';
import { computeImpactStats } from '../utils/format';

export const SPOTLIGHT_DURATION_LABEL: Record<SpotlightDuration, string> = {
  '30_days': '30 days (demo setting)',
  '90_days': '90 days (demo setting)',
  until_removed: 'Until I remove it (demo setting)',
};

export const PLACEHOLDER_PORTRAIT_OPTIONS: Array<{ id: PlaceholderPortraitId; label: string }> = [
  { id: 'portrait_warm', label: 'Warm coral illustration' },
  { id: 'portrait_sage', label: 'Soft green illustration' },
  { id: 'portrait_navy', label: 'Deep navy illustration' },
];

export interface CampaignCategoryMeta {
  value: CampaignCategory;
  label: string;
  shortLabel: string;
  supportKind: SupportKind;
  supportKindLabel: string;
  bg: string;
  text: string;
  border: string;
}

export const CAMPAIGN_CATEGORY_META: Record<CampaignCategory, CampaignCategoryMeta> = {
  food_relief: {
    value: 'food_relief',
    label: 'Food relief & community meals',
    shortLabel: 'Food relief',
    supportKind: 'food',
    supportKindLabel: 'Food relief / meals',
    bg: '#e7f2ec',
    text: '#1c5339',
    border: 'rgba(45, 110, 78, 0.25)',
  },
  money_donations: {
    value: 'money_donations',
    label: 'Money donations',
    shortLabel: 'Money donations',
    supportKind: 'money',
    supportKindLabel: 'Money (demo)',
    bg: '#fcebe5',
    text: '#a63619',
    border: 'rgba(224, 90, 55, 0.28)',
  },
  clothing_toys: {
    value: 'clothing_toys',
    label: 'Clothing and toy drives',
    shortLabel: 'Clothing & toys',
    supportKind: 'items',
    supportKindLabel: 'Physical items',
    bg: '#e9eff6',
    text: '#1b3d63',
    border: 'rgba(22, 43, 69, 0.22)',
  },
  groceries: {
    value: 'groceries',
    label: 'Groceries and daily essentials',
    shortLabel: 'Groceries',
    supportKind: 'items',
    supportKindLabel: 'Physical items',
    bg: '#edf4e3',
    text: '#2d5319',
    border: 'rgba(79, 138, 56, 0.26)',
  },
  education: {
    value: 'education',
    label: 'Education and school supplies',
    shortLabel: 'Education',
    supportKind: 'items',
    supportKindLabel: 'Physical items',
    bg: '#f9eed9',
    text: '#754b0f',
    border: 'rgba(196, 132, 34, 0.28)',
  },
  health_community: {
    value: 'health_community',
    label: 'Health & community programmes',
    shortLabel: 'Health & care',
    supportKind: 'money',
    supportKindLabel: 'Programme support (demo)',
    bg: '#e3f1f3',
    text: '#144b54',
    border: 'rgba(20, 75, 84, 0.24)',
  },
};

export const CAMPAIGN_CATEGORY_LIST: CampaignCategoryMeta[] = [
  CAMPAIGN_CATEGORY_META.food_relief,
  CAMPAIGN_CATEGORY_META.money_donations,
  CAMPAIGN_CATEGORY_META.clothing_toys,
  CAMPAIGN_CATEGORY_META.groceries,
  CAMPAIGN_CATEGORY_META.education,
  CAMPAIGN_CATEGORY_META.health_community,
];

export const SUPPORT_KIND_LABEL: Record<SupportKind, string> = {
  food: 'Food relief / meals',
  items: 'Physical items',
  money: 'Money (demo — no charge)',
};

export const SPOTLIGHT_TAG_LABEL: Record<SpotlightTag, string> = {
  campaign_sponsor: 'Campaign Sponsor (demo)',
  impact_partner: 'Impact Partner (demo)',
};

export const SUPPORT_PACKAGES: SupportPackage[] = [
  {
    id: 'pkg-meal',
    category: 'food_relief',
    title: 'Community Meal Package',
    shortDesc: 'Illustrative demo estimate supporting one shared warm batch at a local community kitchen.',
    demoCostInr: 650,
    unitLabel: 'per 20-portion batch (demo)',
    includes: [
      'Staple grains, seasonal vegetables, and dal for ~20 servings',
      'Clean steel serving-vessel prep & safe hygiene supplies',
      'Demo log entry — no real payment or catering order',
    ],
    accent: 'green',
    isDemo: true,
  },
  {
    id: 'pkg-grocery',
    category: 'groceries',
    title: 'Family Grocery Kit',
    shortDesc: 'Dry pantry essentials packed in reusable cloth totes for neighbourhood support drives.',
    demoCostInr: 950,
    unitLabel: 'per dry pantry kit (demo)',
    includes: [
      '5 kg rice or wheat flour + 2 kg dal',
      '1 L cooking oil, iodised salt, basic spices & poha',
      '2 bath soaps & reusable woven tote bag',
    ],
    accent: 'lime' as 'green',
    isDemo: true,
  },
  {
    id: 'pkg-clothing',
    category: 'clothing_toys',
    title: 'Clothing & Toy Drive Kit',
    shortDesc: 'Clean, sorted everyday wear paired with washable, age-appropriate books or wooden toys.',
    demoCostInr: 500,
    unitLabel: 'per sorted bundle (demo)',
    includes: [
      '2 clean, gently used cotton layers sorted by size',
      '1 lightweight shawl or warm fleece layer',
      '1 washable wooden toy or illustrated storybook',
    ],
    accent: 'sage',
    isDemo: true,
  },
  {
    id: 'pkg-school',
    category: 'education',
    title: 'Learning Supplies Kit',
    shortDesc: 'Everyday stationery and reading materials for after-school neighbourhood learning spaces.',
    demoCostInr: 450,
    unitLabel: 'per student kit (demo)',
    includes: [
      '6 ruled notebooks, 10 pencils, eraser & sharpener',
      'Geometry box, colour pencils & reusable bottle',
      'Durable cotton carry satchel',
    ],
    accent: 'amber',
    isDemo: true,
  },
  {
    id: 'pkg-health',
    category: 'health_community',
    title: 'Wellness & Hygiene Kit',
    shortDesc: 'Basic preventive hygiene essentials shared during fictional community wellness camps.',
    demoCostInr: 400,
    unitLabel: 'per wellness kit (demo)',
    includes: [
      'Soap bars, toothbrushes, toothpaste & hand towel',
      'Sanitary supplies & clean reusable pouch',
      'Printed local public-health helpline guide (sample)',
    ],
    accent: 'teal',
    isDemo: true,
  },
];

export const FUND_ALLOCATION_DEMO = [
  { label: 'Direct campaign supplies & community meals', pct: 68, color: '#E05A37' },
  { label: 'Local sorting, transport & volunteer coordination', pct: 18, color: '#2D6E4E' },
  { label: 'Community health & learning room upkeep', pct: 9, color: '#2D527D' },
  { label: 'Audit, reporting & platform reliability', pct: 5, color: '#C48A2B' },
];

const CITY_CAMPAIGN_DATA: Record<
  CityId,
  {
    foodOrg: string; foodArea: string;
    moneyOrg: string; moneyArea: string;
    clothOrg: string; clothArea: string;
    groceryOrg: string; groceryArea: string;
    eduOrg: string; eduArea: string;
    healthOrg: string; healthArea: string;
  }
> = {
  bengaluru: {
    foodOrg: 'Koramangala Community Kitchen (sample)',
    foodArea: 'Koramangala · Indiranagar',
    moneyOrg: 'SAATH Bengaluru Community Fund (demo)',
    moneyArea: 'MG Road · Citywide demo',
    clothOrg: 'East End Share Drive (sample)',
    clothArea: 'Jayanagar · East End',
    groceryOrg: 'Malleshwaram Pantry Circle (sample)',
    groceryArea: 'Malleshwaram · 8th Cross',
    eduOrg: 'HSR Learning Shelf (sample)',
    eduArea: 'HSR Layout · Sector 2',
    healthOrg: 'Ulsoor Neighbourhood Wellness Desk (sample)',
    healthArea: 'Ulsoor · Domlur',
  },
  delhi: {
    foodOrg: 'Yamuna Table Kitchen (sample)',
    foodArea: 'South Extension · Kamla Nagar',
    moneyOrg: 'SAATH Delhi Community Fund (demo)',
    moneyArea: 'Connaught Place · Citywide demo',
    clothOrg: 'Hauz Khas Warmth Drive (sample)',
    clothArea: 'Hauz Khas · Institutional Area',
    groceryOrg: 'Mayur Pantry Collective (sample)',
    groceryArea: 'Mayur Vihar · Phase 1',
    eduOrg: 'Saket Study Shelf (sample)',
    eduArea: 'Saket · District Centre',
    healthOrg: 'Dwarka Community Care Camp (sample)',
    healthArea: 'Dwarka · Sector 10',
  },
  mumbai: {
    foodOrg: 'Harbourline Kitchen Collective (sample)',
    foodArea: 'Dadar West · Powai',
    moneyOrg: 'SAATH Mumbai Community Fund (demo)',
    moneyArea: 'Lower Parel · Citywide demo',
    clothOrg: 'Matunga Share Drive (sample)',
    clothArea: 'Matunga East · College Road',
    groceryOrg: 'Ghatkopar Pantry Circle (sample)',
    groceryArea: 'Ghatkopar East · Pant Nagar',
    eduOrg: 'Colaba Reading Room (sample)',
    eduArea: 'Colaba · Causeway',
    healthOrg: 'Andheri Wellness Circle (sample)',
    healthArea: 'Andheri West · Versova',
  },
};

export function createCityCampaigns(city: CityId): CommunityCampaign[] {
  const c = CITY_CAMPAIGN_DATA[city];
  const cityLabel = getCityConfig(city).label;

  return [
    {
      id: `${city}-cmp-food`,
      city,
      category: 'food_relief',
      supportKind: 'food',
      title: 'Shared Meals & Surplus Food Relief',
      summary: `Coordinate safe surplus trays from ${cityLabel} canteens, cafés, and events—or preview sponsoring a shared warm batch.`,
      fullStory: `This fictional ${cityLabel} campaign combines two pathways: connecting bulk safe surplus food from colleges, hotels, and events with neighbourhood kitchens, and allowing supporters to preview sponsoring a freshly prepared shared meal batch. Donors remain solely responsible for local food-safety handling; SAATH does not inspect or certify food.`,
      orgName: c.foodOrg,
      area: c.foodArea,
      targetLabel: 'Sample goal: 40 community batches / month',
      progressLabel: '19 demo batches logged',
      progressPct: 48,
      contents: [
        'Covered bulk catering trays (veg / vegan / non-veg clearly marked)',
        'Dry bakery racks and whole unpeeled fruit crates',
        'Optional ₹650 demo meal batch sponsorship preview',
      ],
      coordinationSteps: [
        'Use “Post surplus food” to record food type, servings, allergens, and pickup window.',
        'Eligible local sample organisations review fit and claim the listing to unlock donor contacts.',
        'Confirm pickup during the safe window with a demo handoff code (no real SMS is sent).',
      ],
      demoUpdate: `Sample update: Volunteers in ${c.foodArea} completed a mock sorting checklist this week using reusable stainless vessels.`,
      suggestedAmounts: [325, 650, 1300, 2600],
      ctaLabel: 'Support food relief',
      accent: 'green',
      isDemo: true,
    },
    {
      id: `${city}-cmp-money`,
      city,
      category: 'money_donations',
      supportKind: 'money',
      title: 'Flexible Community Support Fund',
      summary: `Preview flexible financial support that lets local ${cityLabel} programmes fill urgent gaps across meals, kits, and learning rooms.`,
      fullStory: `General, unrestricted support helps community organisations respond quickly when one neighbourhood suddenly runs low on dry rations, notebooks, or hygiene kits. In this prototype, every amount is strictly a demo preview—no card, UPI, or bank details are collected, and no tax receipt is issued.`,
      orgName: c.moneyOrg,
      area: c.moneyArea,
      targetLabel: 'Sample goal: ₹75,000',
      progressLabel: '₹34,200 (demo figure)',
      progressPct: 46,
      contents: [
        'Flexible micro-grants across 5 active community categories (demo)',
        'Optional anonymity or opt-in Campaign Sponsor / Impact Partner recognition',
        'Zero real payment collected in this prototype',
      ],
      coordinationSteps: [
        'Choose a suggested demo amount or type a custom amount between ₹50 and ₹1,00,000.',
        'Pick anonymous giving (default) or opt in to show your display name in Community Supporters.',
        'Review the transparent preview confirmation confirming no real payment occurred.',
      ],
      demoUpdate: `Sample update: Illustrative quarterly summary shows 68% allocated toward direct supplies and shared meal batches.`,
      suggestedAmounts: [250, 500, 1000, 2500, 5000],
      ctaLabel: 'Donate (demo)',
      accent: 'orange',
      isDemo: true,
    },
    {
      id: `${city}-cmp-clothing`,
      city,
      category: 'clothing_toys',
      supportKind: 'items',
      title: 'Dignified Clothing & Toy Drive',
      summary: `Clean, neatly folded everyday wear, seasonal shawls, and washable toys sorted by size for ${cityLabel} families.`,
      fullStory: `Good community drives put dignity first. Rather than dumping unsorted bags, this fictional ${cityLabel} drive asks donors to wash, fold, and label items by approximate age or size so neighbourhood teams can share them respectfully.`,
      orgName: c.clothOrg,
      area: c.clothArea,
      targetLabel: 'Sample goal: 120 sorted bundles',
      progressLabel: '58 demo bundles pledged',
      progressPct: 48,
      contents: [
        'Clean, tear-free cotton wear & seasonal sweaters (labelled by size)',
        'Washable wooden toys, puzzles, and gently read children’s books',
        'No soiled items, damaged electronics, or loose sharp parts',
      ],
      coordinationSteps: [
        'Check items are washed, intact, and sorted into reusable cloth bags or labelled cartons.',
        'Submit a demo pledge noting bundle count and your preferred neighbourhood drop-off area.',
        'In a live launch, a verified local collection hub would confirm Saturday drop-off hours.',
      ],
      demoUpdate: `Sample update: Weekend student volunteers at ${c.clothArea} sorted 24 illustrative bundles by age group.`,
      defaultUnitCount: 2,
      ctaLabel: 'Pledge items',
      accent: 'sage',
      isDemo: true,
    },
    {
      id: `${city}-cmp-groceries`,
      city,
      category: 'groceries',
      supportKind: 'items',
      title: 'Monthly Groceries & Daily Essentials',
      summary: `Unopened dry pantry staples, cooking oil, pulses, and hygiene soaps packed in cloth totes for ${cityLabel} households.`,
      fullStory: `Prepared food relief solves today’s meal, while dry groceries give households stability across the week. This fictional ${cityLabel} campaign coordinates sealed staples and basic household essentials—always encouraging local sourcing and clear expiry checks.`,
      orgName: c.groceryOrg,
      area: c.groceryArea,
      targetLabel: 'Sample goal: 80 family kits',
      progressLabel: '44 demo kits pledged',
      progressPct: 55,
      contents: [
        'Sealed 5 kg rice or wheat flour + 2 kg toor/moong dal',
        '1 L cooking oil, iodised salt, basic spices & dry breakfast grain',
        '2 bath soaps & reusable woven tote (minimum 3 months before expiry)',
      ],
      coordinationSteps: [
        'Confirm every item is factory-sealed and well within its best-before date.',
        'Preview how many family pantry kits you would like to pledge in the demo modal.',
        'A real launch would share verified hub hours and issue an intake acknowledgement.',
      ],
      demoUpdate: `Sample update: 14 fictional grocery totes were assembled during a Sunday morning packing simulation.`,
      defaultUnitCount: 1,
      ctaLabel: 'Pledge grocery kit',
      accent: 'lime',
      isDemo: true,
    },
    {
      id: `${city}-cmp-education`,
      city,
      category: 'education',
      supportKind: 'items',
      title: 'Education & School Supplies Drive',
      summary: `Notebooks, stationery, geometry boxes, and bilingual storybooks for after-school learning rooms in ${cityLabel}.`,
      fullStory: `A reliable set of notebooks and pencils removes everyday barriers in community study centres. This fictional ${cityLabel} campaign supports neighbourhood reading shelves and after-school tutoring desks run by volunteer mentors.`,
      orgName: c.eduOrg,
      area: c.eduArea,
      targetLabel: 'Sample goal: 150 learning kits',
      progressLabel: '92 demo kits pledged',
      progressPct: 61,
      contents: [
        '6 ruled notebooks, 10 pencils, pens, eraser & sharpener',
        'Geometry box, colour pencils & cotton carry satchel',
        'Age-appropriate English or regional-language storybooks',
      ],
      coordinationSteps: [
        'Bundle unused notebooks and working stationery into a sturdy satchel or zip pouch.',
        'Log your pledge count inside the demo form and pick a neighbourhood drop-off area.',
        'Volunteers would verify kit completeness before sharing with partner learning rooms.',
      ],
      demoUpdate: `Sample update: 30 mock study kits were prepared for an upcoming weekend reading session.`,
      defaultUnitCount: 3,
      ctaLabel: 'Support education',
      accent: 'amber',
      isDemo: true,
    },
    {
      id: `${city}-cmp-health`,
      city,
      category: 'health_community',
      supportKind: 'money',
      title: 'Community Health & Hygiene Camps',
      summary: `Demo programme funding preventive wellness kits, clean drinking-water stations, and local health awareness sessions in ${cityLabel}.`,
      fullStory: `Stronger neighbourhoods need more than food and stationery. This fictional ${cityLabel} programme previews funding basic preventive hygiene kits, oral-health packs, menstrual care kits, and community awareness posters hosted with qualified local professionals in a real-world launch.`,
      orgName: c.healthOrg,
      area: c.healthArea,
      targetLabel: 'Sample goal: 4 quarterly camps (₹60,000)',
      progressLabel: '₹28,500 (demo figure)',
      progressPct: 48,
      contents: [
        'Preventive hygiene kits (soap, oral care, reusable towel, sanitary essentials)',
        'Multilingual awareness handouts on hydration & seasonal care',
        'Note: Demo only — no clinical advice or real health camp is booked here',
      ],
      coordinationSteps: [
        'Preview a wellness kit contribution or flexible camp support amount (no real payment).',
        'Optionally choose anonymous support or opt-in public recognition.',
        'Real launch requires licensed medical partners and verified local permissions.',
      ],
      demoUpdate: `Sample update: Draft hydration and hygiene checklist reviewed in our fictional ${cityLabel} planning log.`,
      suggestedAmounts: [400, 800, 1600, 3200],
      ctaLabel: 'Support wellness',
      accent: 'teal',
      isDemo: true,
    },
  ];
}

export function createSampleSupporters(city: CityId): SupporterEntry[] {
  const now = Date.now();
  const h = (hrs: number) => new Date(now - hrs * 3600_000).toISOString();

  const namesByCity: Record<CityId, [string, string, string, string]> = {
    bengaluru: ['Meera Nair (fictional)', 'Indiranagar Book Club (fictional)', 'Arjun Rao (fictional)', 'HSR Runners Group (fictional)'],
    delhi: ['Kabir Sharma (fictional)', 'North Campus Eco Society (fictional)', 'Rhea Verma (fictional)', 'Saket Neighbours Circle (fictional)'],
    mumbai: ['Neha Kulkarni (fictional)', 'Powai Study Circle (fictional)', 'Rohan Desai (fictional)', 'Matunga Alumni Group (fictional)'],
  };
  const [n1, n2, n3, n4] = namesByCity[city];

  return [
    {
      id: `${city}-sup-1`,
      city,
      campaignId: `${city}-cmp-money`,
      campaignTitle: 'Flexible Community Support Fund',
      category: 'money_donations',
      supportKind: 'money',
      recognitionMode: 'featured_spotlight',
      displayName: n1,
      isAnonymous: false,
      showAmount: false,
      usePhoto: true,
      placeholderPortraitId: 'portrait_warm',
      displayDuration: '90_days',
      consentConfirmedAt: h(3),
      note: 'Happy to stand with local volunteers whenever needs shift.',
      spotlightTag: 'impact_partner',
      createdAt: h(3),
      isDemo: true,
    },
    {
      id: `${city}-sup-2`,
      city,
      campaignId: `${city}-cmp-education`,
      campaignTitle: 'Education & School Supplies Drive',
      category: 'education',
      supportKind: 'items',
      recognitionMode: 'featured_spotlight',
      displayName: n2,
      isAnonymous: false,
      showAmount: false,
      itemCount: 6,
      usePhoto: true,
      placeholderPortraitId: 'portrait_sage',
      displayDuration: '30_days',
      consentConfirmedAt: h(14),
      itemSummary: '6 learning kits pledged (demo)',
      note: 'Every notebook helps a young reader feel prepared.',
      spotlightTag: 'campaign_sponsor',
      createdAt: h(14),
      isDemo: true,
    },
    {
      id: `${city}-sup-3`,
      city,
      campaignId: `${city}-cmp-groceries`,
      campaignTitle: 'Monthly Groceries & Daily Essentials',
      category: 'groceries',
      supportKind: 'items',
      recognitionMode: 'private',
      displayName: 'Anonymous supporter',
      isAnonymous: true,
      showAmount: false,
      itemCount: 2,
      itemSummary: '2 family grocery kits (demo)',
      createdAt: h(26),
      isDemo: true,
    },
    {
      id: `${city}-sup-4`,
      city,
      campaignId: `${city}-cmp-clothing`,
      campaignTitle: 'Dignified Clothing & Toy Drive',
      category: 'clothing_toys',
      supportKind: 'items',
      recognitionMode: 'display_name',
      displayName: n3,
      isAnonymous: false,
      showAmount: false,
      itemCount: 3,
      itemSummary: '3 sorted bundles (demo)',
      note: 'Washed, folded, and labelled by age group.',
      createdAt: h(42),
      isDemo: true,
    },
    {
      id: `${city}-sup-5`,
      city,
      campaignId: `${city}-cmp-health`,
      campaignTitle: 'Community Health & Hygiene Camps',
      category: 'health_community',
      supportKind: 'money',
      recognitionMode: 'private',
      displayName: 'Anonymous supporter',
      isAnonymous: true,
      showAmount: false,
      createdAt: h(55),
      isDemo: true,
    },
    {
      id: `${city}-sup-6`,
      city,
      campaignId: `${city}-cmp-food`,
      campaignTitle: 'Shared Meals & Surplus Food Relief',
      category: 'food_relief',
      supportKind: 'food',
      recognitionMode: 'display_name',
      displayName: n4,
      isAnonymous: false,
      showAmount: false,
      note: 'Weekend volunteers ready to help check reusable trays.',
      createdAt: h(72),
      isDemo: true,
    },
  ];
}

export function createVolunteerOpportunities(city: CityId): VolunteerOpportunity[] {
  const c = CITY_CAMPAIGN_DATA[city];
  return [
    {
      id: `${city}-vol-1`,
      city,
      title: 'Essentials Sorting & Kit Packing',
      category: 'groceries',
      area: c.groceryArea,
      schedule: 'Saturdays · 9:30 AM – 12:00 PM',
      commitment: '2.5 hrs / week (demo)',
      summary: 'Help check expiry dates on sealed dry rations, pack reusable cloth totes, and label kits cleanly for dignified distribution.',
      tasks: [
        'Inspect sealed packaging and best-before dates',
        'Assemble dry grain, dal, oil, and hygiene totes',
        'Record kit counts in the demo inventory checklist',
      ],
      spotsDemo: '6 sample volunteer spots',
      isDemo: true,
    },
    {
      id: `${city}-vol-2`,
      city,
      title: 'Weekend Reading Room Mentor',
      category: 'education',
      area: c.eduArea,
      schedule: 'Sundays · 10:30 AM – 12:30 PM',
      commitment: '2 hrs / weekend (demo)',
      summary: 'Support after-school reading sessions, organise bilingual storybooks, and help bundle student stationery satchels.',
      tasks: [
        'Prepare notebooks, pencils, and reading materials',
        'Lead respectful group storytelling or study support',
        'Track borrowed books cleanly at the shelf',
      ],
      spotsDemo: '4 sample volunteer spots',
      isDemo: true,
    },
    {
      id: `${city}-vol-3`,
      city,
      title: 'Food Relief & Drive Coordinator',
      category: 'food_relief',
      area: c.foodArea,
      schedule: 'Evenings · 6:00 PM – 8:00 PM (flexible)',
      commitment: '1–2 evenings / week (demo)',
      summary: 'Assist local kitchens with safe tray labelling, verify pickup windows, and coordinate neighbourhood clothing or wellness drives.',
      tasks: [
        'Confirm pickup timing and reusable container readiness',
        'Share accurate listing updates (allergens & veg/non-veg)',
        'Log handoffs responsibly using the demo checklist',
      ],
      spotsDemo: '5 sample volunteer spots',
      isDemo: true,
    },
  ];
}

export function createCommunityStories(city: CityId): CommunityStory[] {
  const c = CITY_CAMPAIGN_DATA[city];
  const cityLabel = getCityConfig(city).label;
  return [
    {
      id: `${city}-story-1`,
      city,
      category: 'education',
      dateLabel: 'Sample update · Dec 2026',
      title: `Student volunteers sort 30 mock study kits near ${c.eduArea}`,
      excerpt: `A fictional weekend meetup showing how small campus clubs can bundle unused notebooks and storybooks respectfully for local reading rooms in ${cityLabel}.`,
      area: c.eduArea,
      isDemo: true,
    },
    {
      id: `${city}-story-2`,
      city,
      category: 'food_relief',
      dateLabel: 'Sample update · Dec 2026',
      title: `Reusable steel trays replace single-use packs at ${c.foodArea}`,
      excerpt: `An illustrative story highlighting how covered, food-safe catering containers keep surplus food coordination cleaner and reduce single-use packaging waste.`,
      area: c.foodArea,
      isDemo: true,
    },
    {
      id: `${city}-story-3`,
      city,
      category: 'health_community',
      dateLabel: 'Sample update · Nov 2026',
      title: `Neighbourhood hygiene kit checklist drafted for ${cityLabel} winters`,
      excerpt: `Demo planning update detailing soap, oral care, towels, and clear local helpline cards—illustrating how campaigns publish simple, transparent progress notes.`,
      area: c.healthArea,
      isDemo: true,
    },
  ];
}

export const SAATH_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'Is SAATH accepting real payments or issuing tax receipts?',
    a: 'No. This is an interactive prototype using sample demo data only. No card numbers, UPI IDs, or bank details are collected, no money is processed, and no tax receipts (such as 80G) are issued.',
  },
  {
    q: 'Where is optional donor recognition and how do consent controls work?',
    a: 'Donor promotion is kept off the homepage and main campaign list. Open Donate → Sponsor a campaign → Optional featured recognition to view the secondary page. Every donation defaults to Private / Anonymous. You must actively opt in to show your display name or request a featured spotlight with a photo, choose a display duration, and can remove your preview entry anytime.',
  },
  {
    q: 'Are featured supporters ranked higher than anonymous or smaller donors?',
    a: 'No. Every supporter is valued equally. Optional featured spotlights and thank-you tags never rank larger donors higher or claim they are more valuable than anonymous or smaller supporters.',
  },
  {
    q: 'How are the Impact numbers calculated?',
    a: 'Every Impact card displays both its exact demo value and its assumption or calculation. Food relief metrics update live from claimed and collected demo listings, while sample campaign funds, kits, and volunteer hours are clearly separated from any preview pledges you make in this browser.',
  },
  {
    q: 'Does SAATH inspect, certify, or guarantee donated food?',
    a: 'No. SAATH does not inspect, certify, or guarantee food safety. Donors remain solely responsible for safe handling, storage, accurate allergen labelling, and following applicable local rules.',
  },
  {
    q: 'What would be required to launch SAATH for real?',
    a: 'A real-world launch would need legally verified NGO partners, a licensed payment gateway with webhooks and tax-receipt compliance, FSSAI and local food-safety oversight for meal relief, consent-based donor recognition records, SMS/email notifications, secure hosting, and audited campaign reporting.',
  },
];

export interface CrossCategoryImpactSummary {
  food: {
    servingsShared: number;
    donationsCollected: number;
    wasteAvoidedKg: number;
    openListings: number;
    formulaNote: string;
  };
  money: {
    baseSampleInr: number;
    previewPledgesInr: number;
    totalDemoInr: number;
    formulaNote: string;
  };
  clothing: {
    baseSampleBundles: number;
    previewBundles: number;
    totalDemoBundles: number;
    estimatedItems: number;
    formulaNote: string;
  };
  groceries: {
    baseSampleKits: number;
    previewKits: number;
    totalDemoKits: number;
    estimatedFamilies: number;
    formulaNote: string;
  };
  education: {
    baseSampleKits: number;
    previewKits: number;
    totalDemoKits: number;
    estimatedMaterials: number;
    formulaNote: string;
  };
  volunteering: {
    baseSampleHours: number;
    baseActivities: number;
    previewSignups: number;
    sampleVolunteers: number;
    formulaNote: string;
  };
}

/**
 * Computes transparent, clearly labelled demo impact across all 6 SAATH pillars.
 * Base sample figures mirror campaign progress numbers and are strictly separated
 * from interactive browser preview pledges/signups.
 */
export function computeCrossCategoryImpact(
  _city: CityId,
  donations: Donation[],
  users: UserProfile[],
  supporters: SupporterEntry[],
  volunteerInterests: VolunteerInterest[]
): CrossCategoryImpactSummary {
  const foodStats = computeImpactStats(donations, users);
  const userEntries = supporters.filter((s) => s.isUserPreview);

  const previewPledgesInr = userEntries
    .filter((s) => s.supportKind === 'money' && typeof s.amountInr === 'number')
    .reduce((sum, s) => sum + (s.amountInr || 0), 0);

  const previewBundles = userEntries
    .filter((s) => s.category === 'clothing_toys')
    .reduce((sum, s) => sum + (s.itemCount || 1), 0);

  const previewGroceryKits = userEntries
    .filter((s) => s.category === 'groceries')
    .reduce((sum, s) => sum + (s.itemCount || 1), 0);

  const previewEduKits = userEntries
    .filter((s) => s.category === 'education')
    .reduce((sum, s) => sum + (s.itemCount || 1), 0);

  // Sample baseline numbers align directly with createCityCampaigns():
  // Money fund (₹34,200) + Health camp fund (₹28,500) = ₹62,700 demo total
  const baseSampleInr = 34200 + 28500;
  const baseSampleBundles = 58;
  const totalDemoBundles = baseSampleBundles + previewBundles;

  const baseSampleKits = 44;
  const totalDemoKits = baseSampleKits + previewGroceryKits;

  const baseEduKits = 92;
  const totalEduKits = baseEduKits + previewEduKits;

  // Volunteering sample calculation: 3 roles × 4 sample sessions/month × avg hours
  // Essentials sorting (2.5h) + Reading room (2h) + Food coordination (2h) = 6.5h/wk × 4 wks × ~2.5 vols ≈ 65 hrs
  const baseActivities = 12;
  const baseSampleHours = 65;

  return {
    food: {
      servingsShared: foodStats.servingsRescued,
      donationsCollected: foodStats.totalCollected,
      wasteAvoidedKg: foodStats.foodWasteAvoidedKg,
      openListings: foodStats.totalAvailable,
      formulaNote:
        'Live sum of stated servings and weights (kg) from claimed and collected demo listings only. Does not represent verified food safety or audited carbon savings.',
    },
    money: {
      baseSampleInr,
      previewPledgesInr,
      totalDemoInr: baseSampleInr + previewPledgesInr,
      formulaNote:
        'Sample baseline (₹34,200 community fund + ₹28,500 wellness camps) plus any demo money previews entered in this browser. No real money was collected.',
    },
    clothing: {
      baseSampleBundles,
      previewBundles,
      totalDemoBundles,
      estimatedItems: totalDemoBundles * 3,
      formulaNote:
        'Assumes ~3 sorted items per bundle (2 clothing layers + 1 shawl/toy/book), multiplied by sample drive bundles plus your local item pledges.',
    },
    groceries: {
      baseSampleKits,
      previewKits: previewGroceryKits,
      totalDemoKits,
      estimatedFamilies: totalDemoKits,
      formulaNote:
        '1 dry pantry tote (~7 kg staples) supports 1 household in sample planning. Not a verified household distribution count.',
    },
    education: {
      baseSampleKits: baseEduKits,
      previewKits: previewEduKits,
      totalDemoKits: totalEduKits,
      estimatedMaterials: totalEduKits * 16,
      formulaNote:
        'Assumes 16 stationery items per student satchel (6 notebooks + 10 pencils/tools) across fictional learning-room pledges.',
    },
    volunteering: {
      baseSampleHours,
      baseActivities,
      previewSignups: volunteerInterests.length,
      sampleVolunteers: 15,
      formulaNote:
        'Illustrative estimate: 12 sample activities across 3 roles (avg. ~5.4 group hrs per activity = 65 hrs). Browser interest previews are counted separately, not as completed hours.',
    },
  };
}

const SUPPORTERS_KEY = (city: CityId) => `saath_supporters_v2_${city}`;
const VOLUNTEERS_KEY = (city: CityId) => `saath_volunteers_v1_${city}`;

export function loadSupporters(city: CityId): SupporterEntry[] {
  try {
    const raw = window.localStorage.getItem(SUPPORTERS_KEY(city));
    if (!raw) return createSampleSupporters(city);
    const parsed = JSON.parse(raw) as SupporterEntry[];
    if (!Array.isArray(parsed) || parsed.length === 0) return createSampleSupporters(city);
    return parsed.map((entry) => ({
      ...entry,
      recognitionMode: entry.recognitionMode ?? (entry.isAnonymous ? 'private' : entry.spotlightTag ? 'featured_spotlight' : 'display_name'),
    }));
  } catch {
    return createSampleSupporters(city);
  }
}

export function saveSupporters(city: CityId, list: SupporterEntry[]): void {
  try {
    window.localStorage.setItem(SUPPORTERS_KEY(city), JSON.stringify(list));
  } catch {
    // Non-blocking storage quota handling
  }
}

export function resetSupporters(city: CityId): SupporterEntry[] {
  const fresh = createSampleSupporters(city);
  saveSupporters(city, fresh);
  return fresh;
}

export function loadVolunteerInterests(city: CityId): VolunteerInterest[] {
  try {
    const raw = window.localStorage.getItem(VOLUNTEERS_KEY(city));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as VolunteerInterest[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveVolunteerInterests(city: CityId, list: VolunteerInterest[]): void {
  try {
    window.localStorage.setItem(VOLUNTEERS_KEY(city), JSON.stringify(list));
  } catch {
    // Non-blocking
  }
}

export function resetVolunteerInterests(city: CityId): VolunteerInterest[] {
  saveVolunteerInterests(city, []);
  return [];
}
