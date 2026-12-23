import type { Portal } from './portals';

/**
 * Which portal this build is. This is the only file that differs between the four web apps:
 *   app       careconect-frontend (patient web, app.isanomed.org)
 *   clinical  isanomed-clinical-portal (clinical.isanomed.org)
 *   facility  isanomed-facility-portal (facility.isanomed.org)
 *   admin     isanomed-admin-portal (admin.isanomed.org)
 */
export const PORTAL: Portal = 'app';
