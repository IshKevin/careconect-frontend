/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "AccountStatus".
 */
export type AccountStatus = "active" | "inactive" | "suspended" | "pending_verification";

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
  address: string | null;
}
/**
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
  userType: "patient" | "doctor" | "nurse" | "staff" | "sponsor";
  firstName: string;
  lastName: string;
}
/**
 * The new account. No tokens: the app signs in next.
 *
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "RegisteredUser".
 */
export interface RegisteredUser {
  userId: string;
  email: string;
  phoneNumber: string | null;
  /**
   * The account type. Facility roles (pharmacist, laboratory, facility admin) are memberships of a 'staff' account, and data roles are grants, not account types.
   */
  userType: "patient" | "doctor" | "nurse" | "staff" | "admin" | "super_admin" | "sponsor";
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
 * This interface was referenced by `IsanoMedSignInAndAccountVersion1`'s JSON-Schema
 * via the `definition` "LoginRequest".
 */
export interface LoginRequest {
  email: string;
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
  email: string;
  phoneNumber: string | null;
  /**
   * The account type. Facility roles (pharmacist, laboratory, facility admin) are memberships of a 'staff' account, and data roles are grants, not account types.
   */
  userType: "patient" | "doctor" | "nurse" | "staff" | "admin" | "super_admin" | "sponsor";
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
  email: string;
  phoneNumber: string | null;
  /**
   * The account type. Facility roles (pharmacist, laboratory, facility admin) are memberships of a 'staff' account, and data roles are grants, not account types.
   */
  userType: "patient" | "doctor" | "nurse" | "staff" | "admin" | "super_admin" | "sponsor";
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
  email: string;
  phoneNumber: string | null;
  /**
   * The account type. Facility roles (pharmacist, laboratory, facility admin) are memberships of a 'staff' account, and data roles are grants, not account types.
   */
  userType: "patient" | "doctor" | "nurse" | "staff" | "admin" | "super_admin" | "sponsor";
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
   * The account type, plus "sponsor" when the person sponsors a patient.
   *
   * @minItems 1
   */
  roles: [
    "patient" | "doctor" | "nurse" | "staff" | "admin" | "super_admin" | "sponsor",
    ...("patient" | "doctor" | "nurse" | "staff" | "admin" | "super_admin" | "sponsor")[]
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
