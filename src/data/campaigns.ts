import type {
  CampaignCategory,
  CityId,
  CommunityCampaign,
  SupporterEntry,
  SupportKind,
  SupportPackage,
} from '../types';
import { getCityConfig } from './cities';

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
  surplus_food: {
    value: 'surplus_food',
    label: 'Donate surplus food',
    shortLabel: 'Surplus food',
    supportKind: 'food',
    supportKindLabel: 'Food donation',
    bg: '#e6f4e9',
    text: '#133a2b',
    border: 'rgba(19, 58, 43, 0.2)',
  },
  sponsor_meal: {
    value: 'sponsor_meal',
    label: 'Sponsor a community meal',
    shortLabel: 'Sponsor a meal',
    supportKind: 'money',
    supportKindLabel: 'Money (demo)',
    bg: '#fdefe5',
    text: '#9c3e10',
    border: 'rgba(220, 109, 47, 0.28)',
  },
  money_support: {
    value: 'money_support',
    label: 'Give a flexible money donation',
    shortLabel: 'Money support',
    supportKind: 'money',
    supportKindLabel: 'Money (demo)',
    bg: '#fdf4dc',
    text: '#7a4b0b',
    border: 'rgba(202, 138, 4, 0.3)',
  },
  clothing_toys: {
    value: 'clothing_toys',
    label: 'Support clothing and toy drives',
    shortLabel: 'Clothing & toys',
    supportKind: 'items',
    supportKindLabel: 'Physical items',
    bg: '#eaf2ed',
    text: '#1b4d3e',
    border: 'rgba(27, 77, 62, 0.22)',
  },
  groceries: {
    value: 'groceries',
    label: 'Sponsor groceries and daily essentials',
    shortLabel: 'Groceries',
    supportKind: 'items',
    supportKindLabel: 'Physical items',
    bg: '#edf7dc',
    text: '#2d5310',
    border: 'rgba(114, 184, 46, 0.32)',
  },
  school_supplies: {
    value: 'school_supplies',
    label: 'Support school supplies and learning kits',
    shortLabel: 'School supplies',
    supportKind: 'items',
    supportKindLabel: 'Physical items',
    bg: '#e5f2f4',
    text: '#144b52',
    border: 'rgba(20, 75, 82, 0.24)',
  },
};

export const CAMPAIGN_CATEGORY_LIST: CampaignCategoryMeta[] = [
  CAMPAIGN_CATEGORY_META.surplus_food,
  CAMPAIGN_CATEGORY_META.sponsor_meal,
  CAMPAIGN_CATEGORY_META.money_support,
  CAMPAIGN_CATEGORY_META.clothing_toys,
  CAMPAIGN_CATEGORY_META.groceries,
  CAMPAIGN_CATEGORY_META.school_supplies,
];

export const SUPPORT_KIND_LABEL: Record<SupportKind, string> = {
  food: 'Food donation',
  items: 'Physical items',
  money: 'Money (demo — no charge)',
};

export const SUPPORT_PACKAGES: SupportPackage[] = [
  {
    id: 'pkg-meal',
    category: 'sponsor_meal',
    title: 'Community Meal Package',
    shortDesc: 'Demo estimate to fund one shared warm batch prepared by a sample neighbourhood kitchen.',
    demoCostInr: 650,
    unitLabel: 'per 20-portion batch (demo)',
    includes: [
      'Rice/roti, seasonal sabzi, and dal for ~20 people',
      'Clean steel serving-tray prep & hygiene consumables',
      'Demo log entry — no real payment or catering order',
    ],
    accent: 'orange',
    isDemo: true,
  },
  {
    id: 'pkg-grocery',
    category: 'groceries',
    title: 'Family Grocery Kit',
    shortDesc: 'Dry pantry essentials assembled in reusable cloth bags for sample community distribution.',
    demoCostInr: 950,
    unitLabel: 'per pantry kit (demo)',
    includes: [
      '5 kg rice or wheat flour + 2 kg toor/moong dal',
      '1 L cooking oil, iodised salt, basic spices & poha',
      '2 bath soaps & reusable woven tote',
    ],
    accent: 'green',
    isDemo: true,
  },
  {
    id: 'pkg-clothing',
    category: 'clothing_toys',
    title: 'Clothing & Toy Drive Kit',
    shortDesc: 'Clean, sorted everyday wear paired with washable, age-appropriate books or wooden toys.',
    demoCostInr: 500,
    unitLabel: 'per drive bundle (demo)',
    includes: [
      '2 clean, gently used cotton layers (sorted by size)',
      '1 lightweight shawl or warm fleece layer',
      '1 washable wooden toy or illustrated storybook',
    ],
    accent: 'sage',
    isDemo: true,
  },
  {
    id: 'pkg-school',
    category: 'school_supplies',
    title: 'Learning Supplies Kit',
    shortDesc: 'Simple study essentials supporting after-school reading rooms and local learning centres.',
    demoCostInr: 450,
    unitLabel: 'per student kit (demo)',
    includes: [
      '6 ruled notebooks, 10 pencils, eraser & sharpener',
      'Geometry box, colour pencils & reusable water bottle',
      'Durable cotton carry satchel',
    ],
    accent: 'amber',
    isDemo: true,
  },
];

const CITY_CAMPAIGN_DATA: Record<
  CityId,
  {
    surplusOrg: string;
    surplusArea: string;
    mealOrg: string;
    mealArea: string;
    moneyOrg: string;
    moneyArea: string;
    clothOrg: string;
    clothArea: string;
    groceryOrg: string;
    groceryArea: string;
    schoolOrg: string;
    schoolArea: string;
  }
> = {
  bengaluru: {
    surplusOrg: 'Campus & Café Kitchens (sample)',
    surplusArea: 'Indiranagar · Koramangala',
    mealOrg: 'Community Plate Kitchen (demo)',
    mealArea: 'Koramangala · 4th Block',
    moneyOrg: 'Bengaluru Rescue Micro-Fund (demo)',
    moneyArea: 'MG Road · Citywide demo',
    clothOrg: 'East End Share Drive (demo)',
    clothArea: 'Jayanagar · East End',
    groceryOrg: 'Malleshwaram Pantry Circle (demo)',
    groceryArea: 'Malleshwaram · 8th Cross',
    schoolOrg: 'HSR Learning Shelf (demo)',
    schoolArea: 'HSR Layout · Sector 2',
  },
  delhi: {
    surplusOrg: 'North Campus & Café Kitchens (sample)',
    surplusArea: 'Kamla Nagar · Connaught Place',
    mealOrg: 'Yamuna Table Kitchen (demo)',
    mealArea: 'South Extension · Part II',
    moneyOrg: 'Delhi Rescue Micro-Fund (demo)',
    moneyArea: 'Connaught Place · Demo',
    clothOrg: 'Hauz Khas Warmth Drive (demo)',
    clothArea: 'Hauz Khas · Institutional Area',
    groceryOrg: 'Mayur Pantry Collective (demo)',
    groceryArea: 'Mayur Vihar · Phase 1',
    schoolOrg: 'Saket Study Shelf (demo)',
    schoolArea: 'Saket · District Centre',
  },
  mumbai: {
    surplusOrg: 'Campus & Bakehouse Kitchens (sample)',
    surplusArea: 'Powai · Bandra West',
    mealOrg: 'Harbourline Kitchen Trust (demo)',
    mealArea: 'Dadar West · Shivaji Park',
    moneyOrg: 'Mumbai Rescue Micro-Fund (demo)',
    moneyArea: 'Lower Parel · Demo',
    clothOrg: 'Matunga Share Drive (demo)',
    clothArea: 'Matunga East · College Road',
    groceryOrg: 'Ghatkopar Pantry Circle (demo)',
    groceryArea: 'Ghatkopar East · Pant Nagar',
    schoolOrg: 'Colaba Reading Room (demo)',
    schoolArea: 'Colaba · Causeway',
  },
};

export function createCityCampaigns(city: CityId): CommunityCampaign[] {
  const c = CITY_CAMPAIGN_DATA[city];
  const cityLabel = getCityConfig(city).label;

  return [
    {
      id: `${city}-cmp-surplus`,
      city,
      category: 'surplus_food',
      supportKind: 'food',
      title: 'Evening Surplus Tray Rescue',
      summary: `Share safe, extra prepared trays or bakery batches from ${cityLabel} cafés, canteens, and events before closing time.`,
      orgName: c.surplusOrg,
      area: c.surplusArea,
      targetLabel: 'Sample goal: 12 trays / week',
      progressLabel: '5 open sample listings now',
      progressPct: 48,
      contents: [
        'Covered steel catering trays or insulated urns',
        'Preparation time, allergens & pickup window listed',
        'Donors follow local food-safety rules',
      ],
      ctaLabel: 'Donate surplus food',
      accent: 'green',
      isDemo: true,
    },
    {
      id: `${city}-cmp-meal`,
      city,
      category: 'sponsor_meal',
      supportKind: 'money',
      title: 'Sponsor a Community Meal Batch',
      summary: 'Preview sponsoring a freshly cooked shared batch for an evening shelter table when surplus trays run low.',
      orgName: c.mealOrg,
      area: c.mealArea,
      targetLabel: 'Sample target: ₹19,500 (30 batches)',
      progressLabel: 'Demo preview: 14 of 30 batches',
      progressPct: 47,
      contents: [
        '₹650 demo estimate = ~20 shared warm portions',
        'Flexible presets or custom amount preview',
        'Zero real payment processed in this demo',
      ],
      suggestedAmounts: [325, 650, 1300, 1950],
      ctaLabel: 'Preview meal support',
      accent: 'orange',
      isDemo: true,
    },
    {
      id: `${city}-cmp-money`,
      city,
      category: 'money_support',
      supportKind: 'money',
      title: 'Flexible Community Support Fund',
      summary: 'Model how an unrestricted demo pledge could help buy clean steel trays, storage covers, or urgent dry rations.',
      orgName: c.moneyOrg,
      area: c.moneyArea,
      targetLabel: 'Sample target: ₹25,000 flexible demo pool',
      progressLabel: 'Demo preview: ₹11,400 pledged (sample)',
      progressPct: 46,
      contents: [
        'Choose a suggested amount or enter a custom value',
        'Stay anonymous by default (name opt-in only)',
        'No card details, UPI, or tax receipts',
      ],
      suggestedAmounts: [250, 500, 1000, 2500],
      ctaLabel: 'Preview flexible gift',
      accent: 'amber',
      isDemo: true,
    },
    {
      id: `${city}-cmp-clothing`,
      city,
      category: 'clothing_toys',
      supportKind: 'items',
      title: 'Clean Clothing & Toy Drive',
      summary: 'Coordinate sorted, gently used everyday clothes, warm layers, washable toys, and children’s storybooks.',
      orgName: c.clothOrg,
      area: c.clothArea,
      targetLabel: 'Sample target: 40 sorted bundles',
      progressLabel: 'Demo preview: 22 of 40 bundles',
      progressPct: 55,
      contents: [
        'Clean, folded cotton clothing grouped by size',
        'Light shawls or sweaters for evening shelters',
        'Washable toys & picture books (no broken parts)',
      ],
      defaultUnitCount: 2,
      ctaLabel: 'Pledge drive items',
      accent: 'sage',
      isDemo: true,
    },
    {
      id: `${city}-cmp-groceries`,
      city,
      category: 'groceries',
      supportKind: 'items',
      title: 'Pantry Groceries & Daily Essentials',
      summary: 'Contribute sealed staple rations and basic hygiene items so community kitchens can cook fresh batches reliably.',
      orgName: c.groceryOrg,
      area: c.groceryArea,
      targetLabel: 'Sample target: 35 family pantry kits',
      progressLabel: 'Demo preview: 19 of 35 kits',
      progressPct: 54,
      contents: [
        'Sealed rice/atta, dal, oil, salt & basic spices',
        'Dry snacks such as poha, oats, or roasted chana',
        'Soap & reusable woven bags (check expiry dates)',
      ],
      defaultUnitCount: 1,
      ctaLabel: 'Pledge grocery kit',
      accent: 'lime',
      isDemo: true,
    },
    {
      id: `${city}-cmp-school`,
      city,
      category: 'school_supplies',
      supportKind: 'items',
      title: 'Notebooks & Learning Kits Drive',
      summary: 'Gather practical stationery kits for neighbourhood study rooms and after-school community tables.',
      orgName: c.schoolOrg,
      area: c.schoolArea,
      targetLabel: 'Sample target: 50 learning kits',
      progressLabel: 'Demo preview: 28 of 50 kits',
      progressPct: 56,
      contents: [
        '6 ruled notebooks, pencils, eraser & sharpener',
        'Geometry set, colour pencils & cotton satchel',
        'Reusable steel water bottle (new or sanitised)',
      ],
      defaultUnitCount: 2,
      ctaLabel: 'Pledge learning kits',
      accent: 'teal',
      isDemo: true,
    },
  ];
}

export function createSampleSupporters(city: CityId, now = Date.now()): SupporterEntry[] {
  const iso = (minsAgo: number) => new Date(now - minsAgo * 60_000).toISOString();
  const cityLabel = getCityConfig(city).label;
  return [
    {
      id: `${city}-sup-1`,
      city,
      campaignId: `${city}-cmp-surplus`,
      campaignTitle: 'Evening Surplus Tray Rescue',
      supportKind: 'food',
      displayName: 'Anonymous supporter',
      isAnonymous: true,
      showAmount: false,
      itemSummary: '2 covered vegetarian trays (demo)',
      note: `Glad extra canteen food reached a ${cityLabel} community kitchen.`,
      createdAt: iso(45),
      isDemo: true,
    },
    {
      id: `${city}-sup-2`,
      city,
      campaignId: `${city}-cmp-school`,
      campaignTitle: 'Notebooks & Learning Kits Drive',
      supportKind: 'items',
      displayName: 'Meera & Friends (sample)',
      isAnonymous: false,
      showAmount: false,
      itemSummary: '4 learning kits pledged (demo)',
      note: 'Happy to contribute notebooks for the weekend study table.',
      createdAt: iso(130),
      isDemo: true,
    },
    {
      id: `${city}-sup-3`,
      city,
      campaignId: `${city}-cmp-meal`,
      campaignTitle: 'Sponsor a Community Meal Batch',
      supportKind: 'money',
      displayName: 'Karthik N. (sample)',
      isAnonymous: false,
      showAmount: false,
      note: 'Supporting evening shared meals in our neighbourhood.',
      createdAt: iso(240),
      isDemo: true,
    },
    {
      id: `${city}-sup-4`,
      city,
      campaignId: `${city}-cmp-groceries`,
      campaignTitle: 'Pantry Groceries & Daily Essentials',
      supportKind: 'items',
      displayName: 'Anonymous supporter',
      isAnonymous: true,
      showAmount: false,
      itemSummary: '1 family grocery kit (demo)',
      createdAt: iso(360),
      isDemo: true,
    },
  ];
}

const SUPPORTERS_KEY = (city: CityId) => `foodbridge_supporters_v1_${city}`;

export function loadSupporters(city: CityId): SupporterEntry[] {
  try {
    const raw = window.localStorage.getItem(SUPPORTERS_KEY(city));
    if (!raw) {
      const fresh = createSampleSupporters(city);
      window.localStorage.setItem(SUPPORTERS_KEY(city), JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // ignore storage errors
  }
  return createSampleSupporters(city);
}

export function saveSupporters(city: CityId, list: SupporterEntry[]): void {
  try {
    window.localStorage.setItem(SUPPORTERS_KEY(city), JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

export function resetSupporters(city: CityId): SupporterEntry[] {
  const fresh = createSampleSupporters(city);
  saveSupporters(city, fresh);
  return fresh;
}
