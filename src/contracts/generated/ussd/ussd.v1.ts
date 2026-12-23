/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * The Africa's Talking USSD callback (form-encoded request, plain-text reply) and the signed-in patient's USSD PIN (/ussd). See README.md in this folder.
 */
export interface IsanoMedUSSDForBasicPhonesVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * Form fields Africa's Talking posts for every screen. text is all input of the session joined with '*'.
 *
 * This interface was referenced by `IsanoMedUSSDForBasicPhonesVersion1`'s JSON-Schema
 * via the `definition` "UssdCallbackRequest".
 */
export interface UssdCallbackRequest {
  sessionId: string;
  serviceCode?: string;
  phoneNumber?: string;
  networkCode?: string;
  text?: string;
  [k: string]: unknown | undefined;
}
/**
 * This interface was referenced by `IsanoMedUSSDForBasicPhonesVersion1`'s JSON-Schema
 * via the `definition` "UssdPinRequest".
 */
export interface UssdPinRequest {
  /**
   * 4 digits. Easy PINs (0000, 1234, 4321 and the like) are refused.
   */
  pin: string;
  confirmPin: string;
}
/**
 * This interface was referenced by `IsanoMedUSSDForBasicPhonesVersion1`'s JSON-Schema
 * via the `definition` "UssdPinStatus".
 */
export interface UssdPinStatus {
  hasPin: boolean;
  /**
   * Set after 5 wrong PINs, for 30 minutes.
   */
  lockedUntil: string | null;
  phoneNumber: string | null;
  /**
   * USSD works only from a confirmed number; a PIN cannot be set before.
   */
  phoneVerified: boolean;
  ussdEnabled: boolean;
  /**
   * DRAFT: the short code is an owner decision; null until chosen.
   */
  serviceCode: string | null;
}
