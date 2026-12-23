import type { RwandaDistrict, RwandaDistrictsByProvince, RwandaProvince } from '@/contracts/generated/common/common.v1';

// Rwanda's 5 provinces and 30 districts: the one list every app uses (isanomed-contracts
// common.v1 RwandaDistrictsByProvince; the backend checks the same list). Sector, cell and village
// are free text for now; the official NISR list can be imported later.

export type { RwandaDistrict, RwandaProvince };

export const RWANDA_PROVINCES: RwandaProvince[] = ['kigali', 'northern', 'southern', 'eastern', 'western'];

/** English names; the Kinyarwanda names are shown alongside until translations land. */
export const PROVINCE_LABELS: Record<RwandaProvince, string> = {
  kigali: 'Kigali City (Umujyi wa Kigali)',
  northern: 'Northern Province (Amajyaruguru)',
  southern: 'Southern Province (Amajyepfo)',
  eastern: 'Eastern Province (Iburasirazuba)',
  western: 'Western Province (Iburengerazuba)',
};

export const DISTRICTS_BY_PROVINCE: RwandaDistrictsByProvince = {
  kigali: ['Gasabo', 'Kicukiro', 'Nyarugenge'],
  northern: ['Burera', 'Gakenke', 'Gicumbi', 'Musanze', 'Rulindo'],
  southern: ['Gisagara', 'Huye', 'Kamonyi', 'Muhanga', 'Nyamagabe', 'Nyanza', 'Nyaruguru', 'Ruhango'],
  eastern: ['Bugesera', 'Gatsibo', 'Kayonza', 'Kirehe', 'Ngoma', 'Nyagatare', 'Rwamagana'],
  western: ['Karongi', 'Ngororero', 'Nyabihu', 'Nyamasheke', 'Rubavu', 'Rusizi', 'Rutsiro'],
};

export const RWANDA_DISTRICTS: RwandaDistrict[] = RWANDA_PROVINCES.flatMap((p) => [...DISTRICTS_BY_PROVINCE[p]]);

const BY_LOWER = new Map(RWANDA_DISTRICTS.map((d) => [d.toLowerCase(), d]));

/** The official spelling of a district typed or stored another way ("gasabo", "Gasabo District"), or null. */
export const canonicalDistrict = (value: string | null | undefined): RwandaDistrict | null => {
  if (!value) return null;
  const cleaned = value.trim().toLowerCase().replace(/^akarere ka\s+/, '').replace(/^district of\s+/, '').replace(/\s+district$/, '');
  return BY_LOWER.get(cleaned) ?? null;
};

export const provinceOf = (district: string | null | undefined): RwandaProvince | null => {
  const d = canonicalDistrict(district);
  return d ? (RWANDA_PROVINCES.find((p) => (DISTRICTS_BY_PROVINCE[p] as readonly string[]).includes(d)) ?? null) : null;
};
