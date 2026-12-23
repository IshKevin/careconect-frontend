/**
 * Section 2.2: IsanoMed has one web portal per audience, each a separate app.
 *   app.isanomed.org       patient web (patients mainly use the mobile app) and sponsors
 *   clinical.isanomed.org  doctors, nurses and emergency responders (admins for oversight)
 *   facility.isanomed.org  facility, pharmacy and laboratory staff, and clinicians who are members
 *   admin.isanomed.org     platform administration
 *   data.isanomed.org      isanomed-data-portal;  api.isanomed.org  careconect-bn
 *
 * This file is the same in every portal; src/lib/portal.ts says which one this build is.
 * Safe in middleware (edge runtime) and in the browser.
 */

export type Portal = 'app' | 'clinical' | 'facility' | 'admin';
export type UserType = 'admin' | 'super_admin' | 'doctor' | 'nurse' | 'staff' | 'patient' | 'sponsor';

// Written out in full so Next.js inlines them at build time. Defaults are the local development ports.
const BASE: Record<Portal | 'data', string> = {
  app: process.env.NEXT_PUBLIC_PATIENT_APP_URL || 'http://localhost:3001',
  clinical: process.env.NEXT_PUBLIC_CLINICAL_APP_URL || 'http://localhost:3003',
  facility: process.env.NEXT_PUBLIC_FACILITY_APP_URL || 'http://localhost:3004',
  admin: process.env.NEXT_PUBLIC_ADMIN_APP_URL || 'http://localhost:3005',
  data: process.env.NEXT_PUBLIC_DATA_PORTAL_URL || 'http://localhost:3002',
};

export const PORTAL_NAME: Record<Portal, string> = {
  app: 'IsanoMed',
  clinical: 'IsanoMed Clinical',
  facility: 'IsanoMed Facility',
  admin: 'IsanoMed Admin',
};

/** Who may sign in to each portal. The API still checks every request. */
const ROLES: Record<Portal, readonly UserType[]> = {
  app: ['patient', 'sponsor'],
  clinical: ['doctor', 'nurse', 'admin', 'super_admin'],
  facility: ['staff', 'doctor', 'nurse', 'admin', 'super_admin'],
  admin: ['admin', 'super_admin'],
};

const isAdmin = (t?: string | null) => t === 'admin' || t === 'super_admin';

export const allowedIn = (portal: Portal, userType?: string | null): boolean =>
  !!userType && (ROLES[portal] as readonly string[]).includes(userType);

/** The portal an account mainly works in. */
export const mainPortalOf = (userType?: string | null): Portal =>
  isAdmin(userType) ? 'admin' : userType === 'doctor' || userType === 'nurse' ? 'clinical' : userType === 'staff' ? 'facility' : 'app';

/** Where an account starts in a portal. */
export const homeIn = (portal: Portal, userType?: string | null): string => {
  switch (portal) {
    case 'app':
      return userType === 'sponsor' ? '/sponsor' : '/patient';
    case 'clinical':
      return userType === 'doctor' ? '/doctor' : isAdmin(userType) ? '/clinical/cases' : '/clinical';
    case 'facility':
      return '/facility';
    case 'admin':
      return '/admin';
  }
};

const under = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`) || path.startsWith(`${prefix}?`);

/** The portal that owns a page, or null for pages every portal has (sign-in, support, notifications...). */
export const portalOfPath = (path: string): Portal | null => {
  if (under(path, '/admin')) return 'admin';
  if (under(path, '/doctor') || under(path, '/clinical') || under(path, '/emergency')) return 'clinical';
  if (under(path, '/facility')) return 'facility';
  if (under(path, '/patient') || under(path, '/sponsor') || under(path, '/emergency-contact') || under(path, '/register') || under(path, '/medical-profile')) return 'app';
  return null;
};

/** The full address of a page in a portal. */
export const portalUrl = (portal: Portal | 'data', path = '/'): string => new URL(path, BASE[portal]).toString();

/** The host name a portal is served on, for messages such as "sign in at …". */
export const portalHost = (portal: Portal): string => new URL(BASE[portal]).host;
