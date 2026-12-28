/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "AccountStatus".
 */
export type AccountStatus = "active" | "inactive" | "suspended" | "pending_verification";
/**
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "PhoneSignInResult".
 */
export type PhoneSignInResult = PhoneSignedIn | PhoneNeedsRegistration;

/**
 * Registration, sign-in, token refresh, sign-out, password reset and change, email confirmation, and the signed-in account (/auth and /users/profile). See README.md in this folder.
 */
export interface IsanoMedSignInAndAccountVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * The person's name and details. Left out when the account has no profile row.
 *
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "Profile".
 */
export interface Profile {
  firstName: string;
  lastName: string;
  dateOfBirth: string | null;
  /**
   * Written as male, female or other; older rows may hold other text.
   */
  gender: string | null;
  /**
   * Street, house or landmark details. Province, district, sector, cell and village are in location.
   */
  address: string | null;
  location?: RwandaLocation;
}
/**
 * Where someone or something is in Rwanda. The district is from the shared list and the province follows from it. Sector, cell and village are free text until the official NISR list is imported.
 */
export interface RwandaLocation {
  province: ("kigali" | "northern" | "southern" | "eastern" | "western") | null;
  district:
    | (
        | "Gasabo"
        | "Kicukiro"
        | "Nyarugenge"
        | "Burera"
        | "Gakenke"
        | "Gicumbi"
        | "Musanze"
        | "Rulindo"
        | "Gisagara"
        | "Huye"
        | "Kamonyi"
        | "Muhanga"
        | "Nyamagabe"
        | "Nyanza"
        | "Nyaruguru"
        | "Ruhango"
        | "Bugesera"
        | "Gatsibo"
        | "Kayonza"
        | "Kirehe"
        | "Ngoma"
        | "Nyagatare"
        | "Rwamagana"
        | "Karongi"
        | "Ngororero"
        | "Nyabihu"
        | "Nyamasheke"
        | "Rubavu"
        | "Rusizi"
        | "Rutsiro"
      )
    | null;
  sector: string | null;
  cell: string | null;
  village: string | null;
}
/**
 * REG-1: identification only. Patients must also send dateOfBirth, sex, idType, idNumber and dataUseConsent. Medical history, allergies, medications and payer fields are refused (400), as is any other unknown field.
 *
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "RegisterRequest".
 */
export interface RegisterRequest {
  email: string;
  /**
   * Rwandan number, +250 then 9 digits.
   */
  phoneNumber: string;
  password: string;
  /**
   * Admin types cannot register themselves.
   */
  userType: "patient" | "doctor" | "nurse" | "staff";
  firstName: string;
  lastName: string;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  dateOfBirth?: string;
  sex?: "male" | "female" | "other";
  /**
   * A passport is accepted for foreigners.
   */
  idType?: "national_id" | "passport" | "refugee_id" | "birth_certificate";
  /**
   * Unique per patient: an ID already on another account answers 409. Stored only as a keyed digest and the last 4 characters.
   */
  idNumber?: string;
  dataUseConsent?: {
    accepted: true;
    /**
     * The privacy_notice version (GET /patient/consents).
     */
    version: string;
  };
}
/**
 * The new account. No tokens: the app signs in next.
 *
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "RegisteredUser".
 */
export interface RegisteredUser {
  userId: string;
  /**
   * Null for a patient who signed up with a phone number only.
   */
  email: string | null;
  phoneNumber: string | null;
  /**
   * The account type. Facility roles (pharmacist, laboratory, facility admin) are memberships of a 'staff' account, and data roles are grants, not account types.
   */
  userType: "patient" | "doctor" | "nurse" | "staff" | "admin" | "super_admin";
  accountStatus: AccountStatus;
  /**
   * When the email address was confirmed (an ISO 8601 string), or null.
   */
  emailVerified: string | null;
  /**
   * When the phone number was confirmed (an ISO 8601 string), or null.
   */
  phoneVerified: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  lastLogin: string | null;
  loginAttempts: string | null;
  accountLockedUntil: string | null;
  profile: Profile;
}
/**
 * Email and password (everyone), or a confirmed +250 phone number and password (patients only). Send exactly one of email and phoneNumber.
 *
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "LoginRequest".
 */
export interface LoginRequest {
  email?: string;
  phoneNumber?: string;
  password: string;
}
/**
 * The account as stored before this sign-in (lastLogin is the previous sign-in). Never includes the password hash.
 *
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "LoginUser".
 */
export interface LoginUser {
  userId: string;
  /**
   * Null for a patient who signed up with a phone number only.
   */
  email: string | null;
  phoneNumber: string | null;
  /**
   * The account type. Facility roles (pharmacist, laboratory, facility admin) are memberships of a 'staff' account, and data roles are grants, not account types.
   */
  userType: "patient" | "doctor" | "nurse" | "staff" | "admin" | "super_admin";
  accountStatus: AccountStatus;
  /**
   * When the email address was confirmed (an ISO 8601 string), or null.
   */
  emailVerified: string | null;
  /**
   * When the phone number was confirmed (an ISO 8601 string), or null.
   */
  phoneVerified: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  lastLogin: string | null;
  /**
   * Failed attempts in a row, as text; reset to "0" by this sign-in.
   */
  loginAttempts: string | null;
  accountLockedUntil: string | null;
  profile?: Profile;
  /**
   * Present for a doctor with a doctor record.
   */
  doctorId?: string;
  /**
   * Present for a patient with a patient record.
   */
  patientId?: string;
}
/**
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "LoginResponse".
 */
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: LoginUser;
}
/**
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "RefreshTokenRequest".
 */
export interface RefreshTokenRequest {
  refreshToken: string;
}
/**
 * A new pair. The refresh token sent is used up: sending it again ends the session (reuse detection).
 *
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "TokenPair".
 */
export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}
/**
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "ForgotPasswordRequest".
 */
export interface ForgotPasswordRequest {
  email: string;
}
/**
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "ResetPasswordRequest".
 */
export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  /**
   * Must equal newPassword.
   */
  confirmPassword: string;
}
/**
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "ChangePasswordRequest".
 */
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  /**
   * Must equal newPassword.
   */
  confirmPassword: string;
}
/**
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "MessageResult".
 */
export interface MessageResult {
  message: string;
}
/**
 * false means a link was emailed.
 *
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "EmailVerificationRequested".
 */
export interface EmailVerificationRequested {
  alreadyVerified: boolean;
}
/**
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "EmailVerificationConfirmRequest".
 */
export interface EmailVerificationConfirmRequest {
  token: string;
}
/**
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "EmailVerificationConfirmed".
 */
export interface EmailVerificationConfirmed {
  verified: true;
}
/**
 * The signed-in account. Never includes the password hash or lockout counters.
 *
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "UserAccount".
 */
export interface UserAccount {
  userId: string;
  /**
   * Null for a patient who signed up with a phone number only.
   */
  email: string | null;
  phoneNumber: string | null;
  /**
   * The account type. Facility roles (pharmacist, laboratory, facility admin) are memberships of a 'staff' account, and data roles are grants, not account types.
   */
  userType: "patient" | "doctor" | "nurse" | "staff" | "admin" | "super_admin";
  accountStatus: AccountStatus;
  /**
   * When the email address was confirmed (an ISO 8601 string), or null.
   */
  emailVerified: string | null;
  /**
   * When the phone number was confirmed (an ISO 8601 string), or null.
   */
  phoneVerified: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  lastLogin: string | null;
  profile?: Profile;
}
/**
 * UserAccount plus roles.
 *
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "CurrentUser".
 */
export interface CurrentUser {
  userId: string;
  /**
   * Null for a patient who signed up with a phone number only.
   */
  email: string | null;
  phoneNumber: string | null;
  /**
   * The account type. Facility roles (pharmacist, laboratory, facility admin) are memberships of a 'staff' account, and data roles are grants, not account types.
   */
  userType: "patient" | "doctor" | "nurse" | "staff" | "admin" | "super_admin";
  accountStatus: AccountStatus;
  /**
   * When the email address was confirmed (an ISO 8601 string), or null.
   */
  emailVerified: string | null;
  /**
   * When the phone number was confirmed (an ISO 8601 string), or null.
   */
  phoneVerified: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  lastLogin: string | null;
  /**
   * The account type. What the person may do for one patient comes from GET /access/patients/:patientUserId/permissions.
   *
   * @minItems 1
   */
  roles: [
    "patient" | "doctor" | "nurse" | "staff" | "admin" | "super_admin",
    ...("patient" | "doctor" | "nurse" | "staff" | "admin" | "super_admin")[]
  ];
  profile?: Profile;
}
/**
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "UpdateMeRequest".
 */
export interface UpdateMeRequest {
  /**
   * A new address is unconfirmed until verified again.
   */
  email?: string;
  /**
   * A new number is unconfirmed until verified again.
   */
  phoneNumber?: string;
  firstName?: string;
  lastName?: string;
  /**
   * A real date, not in the future.
   */
  dateOfBirth?: string | null;
  gender?: "male" | "female" | "other" | null;
  address?: string | null;
  location?: RwandaLocationInput;
}
/**
 * A location to save. The server works out the province from the district. Leave a field out to keep it; send null to clear it.
 */
export interface RwandaLocationInput {
  district?:
    | (
        | "Gasabo"
        | "Kicukiro"
        | "Nyarugenge"
        | "Burera"
        | "Gakenke"
        | "Gicumbi"
        | "Musanze"
        | "Rulindo"
        | "Gisagara"
        | "Huye"
        | "Kamonyi"
        | "Muhanga"
        | "Nyamagabe"
        | "Nyanza"
        | "Nyaruguru"
        | "Ruhango"
        | "Bugesera"
        | "Gatsibo"
        | "Kayonza"
        | "Kirehe"
        | "Ngoma"
        | "Nyagatare"
        | "Rwamagana"
        | "Karongi"
        | "Ngororero"
        | "Nyabihu"
        | "Nyamasheke"
        | "Rubavu"
        | "Rusizi"
        | "Rutsiro"
      )
    | null;
  sector?: string | null;
  cell?: string | null;
  village?: string | null;
}
/**
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "ProfileCompleteness".
 */
export interface ProfileCompleteness {
  hasEmail: boolean;
  hasPhone: boolean;
  hasFirstName: boolean;
  hasLastName: boolean;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isComplete: boolean;
  completionPercentage: number;
}
/**
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "UserExistsResult".
 */
export interface UserExistsResult {
  exists: boolean;
}
/**
 * Whether sign-in by SMS code can be offered (an SMS provider is set up).
 *
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "PhoneSignInOptions".
 */
export interface PhoneSignInOptions {
  available: boolean;
  codeLength: 6;
  expiresInMinutes: number;
}
/**
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "PhoneCodeRequest".
 */
export interface PhoneCodeRequest {
  /**
   * A Rwandan mobile number. +250XXXXXXXXX, 07XXXXXXXX and 250XXXXXXXXX (spaces allowed) are accepted.
   */
  phoneNumber: string;
  /**
   * sign_in also starts sign-up for a new number. reset is account recovery.
   */
  purpose?: "sign_in" | "reset";
}
/**
 * The same answer whether or not the number has an account.
 *
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "PhoneCodeRequested".
 */
export interface PhoneCodeRequested {
  /**
   * The number, masked.
   */
  sentTo: string;
  expiresInMinutes: number;
  codeLength: 6;
}
/**
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "PhoneVerifyRequest".
 */
export interface PhoneVerifyRequest {
  /**
   * A Rwandan mobile number. +250XXXXXXXXX, 07XXXXXXXX and 250XXXXXXXXX (spaces allowed) are accepted.
   */
  phoneNumber: string;
  code: string;
}
/**
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "PhoneSignedIn".
 */
export interface PhoneSignedIn {
  status: "signed_in";
  accessToken: string;
  refreshToken: string;
  user: LoginUser;
}
/**
 * The number is proven but has no account: send the ticket with a name to /auth/phone/register within the time given.
 *
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "PhoneNeedsRegistration".
 */
export interface PhoneNeedsRegistration {
  status: "needs_registration";
  registrationToken: string;
  phoneNumber: string;
  expiresInMinutes: number;
}
/**
 * Creates a patient account for a proven number, with identification only (REG-1). Email and password are optional: without a password the account signs in by SMS code. Medical history, allergies, medications and payer fields are refused (400).
 *
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "PhoneRegisterRequest".
 */
export interface PhoneRegisterRequest {
  registrationToken: string;
  firstName: string;
  lastName: string;
  email?: string;
  password?: string;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  dateOfBirth: string;
  sex: "male" | "female" | "other";
  /**
   * A passport is accepted for foreigners.
   */
  idType: "national_id" | "passport" | "refugee_id" | "birth_certificate";
  /**
   * Unique per patient: an ID already on another account answers 409. Stored only as a keyed digest and the last 4 characters.
   */
  idNumber: string;
  dataUseConsent: {
    accepted: true;
    /**
     * The privacy_notice version (GET /patient/consents).
     */
    version: string;
  };
}
/**
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "PhoneResetPasswordRequest".
 */
export interface PhoneResetPasswordRequest {
  /**
   * A Rwandan mobile number. +250XXXXXXXXX, 07XXXXXXXX and 250XXXXXXXXX (spaces allowed) are accepted.
   */
  phoneNumber: string;
  code: string;
  newPassword: string;
  confirmPassword: string;
}
