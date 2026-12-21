import type { CityId, GeoPoint } from '../types';

export interface CityAreaOption {
  label: string;
  location: GeoPoint;
}

export interface CityStoryRoute {
  fromLabel: string;
  fromArea: string;
  toLabel: string;
  toArea: string;
  corridorNote: string;
  sampleCode: string;
  sampleMeal: string;
  sampleServings: number;
  sampleWeightKg: number;
  sourceType: string;
  foodTypeLabel: string;
  containerLabel: string;
  pickupWindowLabel: string;
  distanceNote: string;
  landmarkStyle: 'bengaluru' | 'delhi' | 'mumbai';
}

export interface CityConfig {
  id: CityId;
  label: string;
  shortLabel: string;
  region: string;
  isBaseCity: boolean;
  description: string;
  codePrefix: string;
  center: GeoPoint;
  mapBounds: {
    minLat: number;
    maxLat: number;
    minLng: number;
    maxLng: number;
  };
  areas: CityAreaOption[];
  storyRoute: CityStoryRoute;
}

export const DEFAULT_CITY: CityId = 'bengaluru';

export const CITY_LIST: CityConfig[] = [
  {
    id: 'bengaluru',
    label: 'Bengaluru',
    shortLabel: 'BLR',
    region: 'Karnataka',
    isBaseCity: true,
    description: 'Home city demo with campus & neighbourhood samples',
    codePrefix: 'FB',
    center: { lat: 12.9716, lng: 77.5946 },
    mapBounds: {
      minLat: 12.905,
      maxLat: 13.012,
      minLng: 77.552,
      maxLng: 77.656,
    },
    areas: [
      { label: 'North Campus — Student Union', location: { lat: 12.9912, lng: 77.5946 } },
      { label: 'Indiranagar — 12th Main', location: { lat: 12.9719, lng: 77.6412 } },
      { label: 'MG Road — Central', location: { lat: 12.9756, lng: 77.6066 } },
      { label: 'Faculty Commons — Block C', location: { lat: 12.9562, lng: 77.6118 } },
      { label: 'Koramangala — 4th Block', location: { lat: 12.9352, lng: 77.6245 } },
      { label: 'Jayanagar — East End', location: { lat: 12.9279, lng: 77.5937 } },
      { label: 'Malleshwaram — 8th Cross', location: { lat: 13.0031, lng: 77.5643 } },
      { label: 'HSR Layout — Sector 2', location: { lat: 12.9121, lng: 77.6446 } },
    ],
    storyRoute: {
      fromLabel: 'TechFest Hospitality & Canteen',
      fromArea: 'North Campus · Student Union',
      toLabel: 'Community Plate NGO',
      toArea: 'Koramangala · 4th Block',
      corridorNote: 'Illustrative Bengaluru surplus rescue route (sample data only)',
      sampleCode: 'FB-101',
      sampleMeal: 'Veg Biryani & Raita — Covered Trays',
      sampleServings: 60,
      sampleWeightKg: 24.5,
      sourceType: 'College event canteen',
      foodTypeLabel: 'Vegetarian · Hot prepared',
      containerLabel: '3 covered steel catering trays',
      pickupWindowLabel: 'Pickup window: ~3h left (demo)',
      distanceNote: 'Est. ~6.9 km North Campus–Koramangala',
      landmarkStyle: 'bengaluru',
    },
  },
  {
    id: 'delhi',
    label: 'Delhi',
    shortLabel: 'DEL',
    region: 'Delhi NCR',
    isBaseCity: false,
    description: 'Sample demo data for Delhi campus & neighbourhood areas',
    codePrefix: 'DL',
    center: { lat: 28.6139, lng: 77.209 },
    mapBounds: {
      minLat: 28.51,
      maxLat: 28.7,
      minLng: 77.16,
      maxLng: 77.315,
    },
    areas: [
      { label: 'North Campus — Kamla Nagar', location: { lat: 28.6814, lng: 77.2044 } },
      { label: 'Connaught Place — Inner Circle', location: { lat: 28.6315, lng: 77.2167 } },
      { label: 'Hauz Khas — Institutional Area', location: { lat: 28.5494, lng: 77.2001 } },
      { label: 'Lajpat Nagar — Central Market', location: { lat: 28.5677, lng: 77.2433 } },
      { label: 'Karol Bagh — Pusa Road', location: { lat: 28.6448, lng: 77.1892 } },
      { label: 'Saket — District Centre', location: { lat: 28.5245, lng: 77.2066 } },
      { label: 'Mayur Vihar — Phase 1', location: { lat: 28.6048, lng: 77.295 } },
      { label: 'South Extension — Part II', location: { lat: 28.5681, lng: 77.2212 } },
    ],
    storyRoute: {
      fromLabel: 'Ridge Fest Hospitality Desk',
      fromArea: 'Kamla Nagar · North Campus',
      toLabel: 'Yamuna Table NGO',
      toArea: 'South Extension · Part II',
      corridorNote: 'Illustrative Delhi surplus rescue route (sample data only)',
      sampleCode: 'DL-106',
      sampleMeal: 'Tomato-Lentil Soup — Insulated Urns',
      sampleServings: 30,
      sampleWeightKg: 12.6,
      sourceType: 'College event kitchen',
      foodTypeLabel: 'Vegetarian · Hot holding',
      containerLabel: '2 reusable insulated steel urns',
      pickupWindowLabel: 'Pickup window: ~2.5h left (demo)',
      distanceNote: 'Est. ~12.6 km North–South corridor',
      landmarkStyle: 'delhi',
    },
  },
  {
    id: 'mumbai',
    label: 'Mumbai',
    shortLabel: 'MUM',
    region: 'Maharashtra',
    isBaseCity: false,
    description: 'Sample demo data for suburban & South Mumbai areas',
    codePrefix: 'MB',
    center: { lat: 19.076, lng: 72.8777 },
    mapBounds: {
      minLat: 18.905,
      maxLat: 19.145,
      minLng: 72.81,
      maxLng: 72.93,
    },
    areas: [
      { label: 'Powai — Campus Lakeside', location: { lat: 19.1197, lng: 72.9051 } },
      { label: 'Bandra West — Pali Hill', location: { lat: 19.0607, lng: 72.8362 } },
      { label: 'Dadar West — Shivaji Park', location: { lat: 19.0283, lng: 72.8384 } },
      { label: 'Andheri West — Veera Desai', location: { lat: 19.1268, lng: 72.8367 } },
      { label: 'Lower Parel — Mill District', location: { lat: 18.9977, lng: 72.8286 } },
      { label: 'Matunga East — College Road', location: { lat: 19.0269, lng: 72.8553 } },
      { label: 'Ghatkopar East — Pant Nagar', location: { lat: 19.079, lng: 72.908 } },
      { label: 'Colaba — Causeway', location: { lat: 18.922, lng: 72.8333 } },
    ],
    storyRoute: {
      fromLabel: 'Powai TechFest Canteen',
      fromArea: 'Powai · Campus Lakeside',
      toLabel: 'Harbourline Meal Trust',
      toArea: 'Dadar West · Shivaji Park',
      corridorNote: 'Illustrative Mumbai surplus rescue route (sample data only)',
      sampleCode: 'MB-106',
      sampleMeal: 'Sweet Corn Soup — Insulated Urns',
      sampleServings: 34,
      sampleWeightKg: 13.8,
      sourceType: 'College event canteen',
      foodTypeLabel: 'Vegetarian · Hot holding',
      containerLabel: '2 sealed steel urns + roll tray',
      pickupWindowLabel: 'Pickup window: ~2.5h left (demo)',
      distanceNote: 'Est. ~12.3 km Powai–Dadar corridor',
      landmarkStyle: 'mumbai',
    },
  },
];

export const CITY_MAP: Record<CityId, CityConfig> = {
  bengaluru: CITY_LIST[0],
  delhi: CITY_LIST[1],
  mumbai: CITY_LIST[2],
};

export function isCityId(value: unknown): value is CityId {
  return value === 'bengaluru' || value === 'delhi' || value === 'mumbai';
}

export function getCityConfig(cityId: CityId): CityConfig {
  return CITY_MAP[cityId] || CITY_MAP[DEFAULT_CITY];
}
