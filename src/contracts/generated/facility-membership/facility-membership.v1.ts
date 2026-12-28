/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "OrganizationType".
 */
export type OrganizationType = "public" | "private" | "faith_based" | "ngo" | "other";
/**
 * Only an active organization's facilities give their staff access.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "OrganizationStatus".
 */
export type OrganizationStatus = "pending" | "active" | "suspended" | "closed";
/**
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "FacilityType".
 */
export type FacilityType = "hospital" | "clinic" | "private_practice" | "health_center" | "pharmacy" | "laboratory";
/**
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "FacilityVerificationStatus".
 */
export type FacilityVerificationStatus = "pending" | "verified" | "rejected" | "suspended";
/**
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "DepartmentStatus".
 */
export type DepartmentStatus = "active" | "inactive";
/**
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "MembershipRole".
 */
export type MembershipRole =
  "facility_admin" | "doctor" | "nurse" | "pharmacist" | "lab_technician" | "receptionist" | "staff";
/**
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "MembershipStatus".
 */
export type MembershipStatus = "invited" | "pending_approval" | "active" | "suspended" | "removed";
/**
 * The :action path segment of POST /facilities/:facilityId/memberships/:membershipId/:action.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "MembershipAction".
 */
export type MembershipAction = "approve" | "suspend" | "reactivate" | "remove";
/**
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "AccountStatus".
 */
export type AccountStatus = "active" | "inactive" | "suspended" | "pending_verification";
/**
 * Open start times (HH:MM:SS) for a doctor and service on one date, sorted. Past and booked times are left out.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "DirectorySlots".
 */
export type DirectorySlots = string[];

/**
 * Request bodies and response payloads (the `data` of SuccessEnvelope) for organizations, facilities, facility registration and profile, the public facility directory, departments and staff memberships. See README.md in this folder.
 */
export interface IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * Opening hours per weekday, keyed '0' (Sunday) to '6'. A missing day means closed. Close must be after open.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "OpeningHours".
 */
export interface OpeningHours {
  /**
   * This interface was referenced by `OpeningHours`'s JSON-Schema definition
   * via the `patternProperty` "^[0-6]$".
   */
  [k: string]: {
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    open: string;
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    close: string;
  };
}
/**
 * An organization row (PF07). registeredBy is set when a facility's own registration created it.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "Organization".
 */
export interface Organization {
  organizationId: string;
  name: string;
  registrationNumber: string;
  organizationType: OrganizationType;
  status: OrganizationStatus;
  district: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  registeredBy: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
}
/**
 * GET /admin/organizations item: the organization and how many facilities it owns.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "OrganizationListItem".
 */
export interface OrganizationListItem {
  organizationId: string;
  name: string;
  registrationNumber: string;
  organizationType: OrganizationType;
  status: OrganizationStatus;
  district: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  registeredBy: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  facilityCount: number;
}
/**
 * GET /admin/organizations/:organizationId: the organization with every facility it owns, by name.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "OrganizationDetail".
 */
export interface OrganizationDetail {
  organizationId: string;
  name: string;
  registrationNumber: string;
  organizationType: OrganizationType;
  status: OrganizationStatus;
  district: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  registeredBy: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  facilities: Facility[];
}
/**
 * A facility row (PF08, FA01, FA02, FA15, PH01, PH02). Returned whole to platform admins and to the facility's own active members.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "Facility".
 */
export interface Facility {
  facilityId: string;
  organizationId: string;
  name: string;
  facilityType: FacilityType;
  registrationNumber: string;
  district: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  verificationStatus: FacilityVerificationStatus;
  settlementAccountRef: string | null;
  address: string | null;
  latitude: string | null;
  longitude: string | null;
  openingHours: OpeningHours | null;
  description: string | null;
  registeredBy: string | null;
  reviewNote: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  suspensionReason: string | null;
  suspendedBy: string | null;
  suspendedAt: string | null;
  licenceNumber: string | null;
  licenceIssuer: string | null;
  licenceExpiresOn: string | null;
  licenceDocumentRef: string | null;
  offersCollection: boolean;
  offersDelivery: boolean;
  deliveryDistricts: string[] | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  /**
   * The uploaded licence document (PF18), opened from GET /api/v1/facilities/{facilityId}/licence-document.
   */
  licenceFileId?: string | null;
}
/**
 * Platform admins. Strict: unknown keys are refused. organizationType defaults to 'private'; a new organization starts 'pending'.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "CreateOrganizationRequest".
 */
export interface CreateOrganizationRequest {
  name: string;
  registrationNumber: string;
  organizationType?: OrganizationType;
  /**
   * One of Rwanda's 30 districts, written as the district's official name. RwandaDistrictsByProvince says which province each is in.
   */
  district?:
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
    | "Rutsiro";
  contactEmail?: string;
  contactPhone?: string;
}
/**
 * Platform admins. Every field optional; strict. Setting status suspended or closed removes all staff access at the organization's facilities on the next request.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "UpdateOrganizationRequest".
 */
export interface UpdateOrganizationRequest {
  name?: string;
  registrationNumber?: string;
  organizationType?: OrganizationType;
  /**
   * One of Rwanda's 30 districts, written as the district's official name. RwandaDistrictsByProvince says which province each is in.
   */
  district?:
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
    | "Rutsiro";
  contactEmail?: string;
  contactPhone?: string;
  status?: OrganizationStatus;
}
/**
 * GET /admin/facilities item. doctorCount counts doctors whose settlement facility is this one.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "FacilityListItem".
 */
export interface FacilityListItem {
  facilityId: string;
  organizationId: string;
  name: string;
  facilityType: FacilityType;
  registrationNumber: string;
  district: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  verificationStatus: FacilityVerificationStatus;
  settlementAccountRef: string | null;
  address: string | null;
  latitude: string | null;
  longitude: string | null;
  openingHours: OpeningHours | null;
  description: string | null;
  registeredBy: string | null;
  reviewNote: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  suspensionReason: string | null;
  suspendedBy: string | null;
  suspendedAt: string | null;
  licenceNumber: string | null;
  licenceIssuer: string | null;
  licenceExpiresOn: string | null;
  licenceDocumentRef: string | null;
  offersCollection: boolean;
  offersDelivery: boolean;
  deliveryDistricts: string[] | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  organizationName: string;
  organizationStatus: OrganizationStatus;
  doctorCount: number;
  /**
   * The uploaded licence document (PF18), opened from GET /api/v1/facilities/{facilityId}/licence-document.
   */
  licenceFileId?: string | null;
}
/**
 * Platform admins. The organization must not be suspended or closed. The server strips unknown keys rather than refusing them.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "AdminCreateFacilityRequest".
 */
export interface AdminCreateFacilityRequest {
  organizationId: string;
  name: string;
  facilityType: FacilityType;
  registrationNumber: string;
  /**
   * One of Rwanda's 30 districts, written as the district's official name. RwandaDistrictsByProvince says which province each is in.
   */
  district?:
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
    | "Rutsiro";
  contactEmail?: string;
  contactPhone?: string;
  settlementAccountRef?: string;
}
/**
 * Platform admins. Every field optional. A verificationStatus change goes through the review, suspend and reinstate rules; statusReason is the reason or note it records.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "AdminUpdateFacilityRequest".
 */
export interface AdminUpdateFacilityRequest {
  organizationId?: string;
  name?: string;
  facilityType?: FacilityType;
  registrationNumber?: string;
  /**
   * One of Rwanda's 30 districts, written as the district's official name. RwandaDistrictsByProvince says which province each is in.
   */
  district?:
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
    | "Rutsiro";
  contactEmail?: string;
  contactPhone?: string;
  settlementAccountRef?: string;
  verificationStatus?: FacilityVerificationStatus;
  statusReason?: string;
}
/**
 * Platform admins. A note is required to reject. An admin cannot review a facility they registered.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "ReviewRegistrationRequest".
 */
export interface ReviewRegistrationRequest {
  decision: "approve" | "reject";
  note?: string;
}
/**
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "SuspendFacilityRequest".
 */
export interface SuspendFacilityRequest {
  reason: string;
}
/**
 * The suspended facility and how many upcoming appointments were kept (not cancelled).
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "SuspendFacilityResponse".
 */
export interface SuspendFacilityResponse {
  facility: Facility;
  upcomingAppointmentsKept: number;
}
/**
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "ReinstateFacilityRequest".
 */
export interface ReinstateFacilityRequest {
  note?: string;
}
/**
 * Platform admins; pharmacies and laboratories only. The expiry date must not be in the past.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "RecordLicenceRequest".
 */
export interface RecordLicenceRequest {
  licenceNumber: string;
  licenceIssuer: string;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  licenceExpiresOn: string;
  licenceDocumentRef?: string;
}
/**
 * GET /admin/facility-registrations item: a pending facility, oldest first, with its organization and registrant. The registrant's email is shown in full to platform admins.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "PendingRegistration".
 */
export interface PendingRegistration {
  facilityId: string;
  organizationId: string;
  name: string;
  facilityType: FacilityType;
  registrationNumber: string;
  district: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  verificationStatus: FacilityVerificationStatus;
  settlementAccountRef: string | null;
  address: string | null;
  latitude: string | null;
  longitude: string | null;
  openingHours: OpeningHours | null;
  description: string | null;
  registeredBy: string | null;
  reviewNote: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  suspensionReason: string | null;
  suspendedBy: string | null;
  suspendedAt: string | null;
  licenceNumber: string | null;
  licenceIssuer: string | null;
  licenceExpiresOn: string | null;
  licenceDocumentRef: string | null;
  offersCollection: boolean;
  offersDelivery: boolean;
  deliveryDistricts: string[] | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  organizationName: string;
  organizationRegistrationNumber: string;
  organizationStatus: OrganizationStatus;
  registrantEmail: string | null;
  registrantFirstName: string | null;
  registrantLastName: string | null;
  /**
   * The uploaded licence document (PF18), opened from GET /api/v1/facilities/{facilityId}/licence-document.
   */
  licenceFileId?: string | null;
}
/**
 * FA01: any signed-in, email-verified account. Strict. Pharmacies and laboratories must give licenceNumber, licenceIssuer and an unexpired licenceExpiresOn. At most 3 pending registrations per person.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "FacilityRegistrationRequest".
 */
export interface FacilityRegistrationRequest {
  organizationName: string;
  organizationRegistrationNumber: string;
  organizationType: OrganizationType;
  facilityName: string;
  facilityType: FacilityType;
  facilityRegistrationNumber: string;
  /**
   * One of Rwanda's 30 districts, written as the district's official name. RwandaDistrictsByProvince says which province each is in.
   */
  district?:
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
    | "Rutsiro";
  address?: string;
  contactEmail?: string;
  contactPhone?: string;
  description?: string;
  licenceNumber?: string;
  licenceIssuer?: string;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  licenceExpiresOn?: string;
  licenceDocumentRef?: string;
}
/**
 * The new pending organization and facility. A pending facility_admin membership for the registrant is created too but not returned.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "FacilityRegistrationResponse".
 */
export interface FacilityRegistrationResponse {
  organization: Organization;
  facility: Facility;
}
/**
 * GET /facilities/registrations/mine item, newest first.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "MyRegistration".
 */
export interface MyRegistration {
  facilityId: string;
  name: string;
  facilityType: FacilityType;
  registrationNumber: string;
  verificationStatus: FacilityVerificationStatus;
  reviewNote: string | null;
  reviewedAt: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  organizationName: string;
  organizationStatus: OrganizationStatus;
}
/**
 * FA13: whether a staff access review is due. overdue is true when none was ever completed.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "AccessReviewStatus".
 */
export interface AccessReviewStatus {
  intervalDays: number;
  lastCompletedAt: string | null;
  dueAt: string | null;
  overdue: boolean;
  openReviewId: string | null;
}
/**
 * GET /facilities/:facilityId for active members and platform admins. myRole is the caller's role ('platform_admin' for platform admins). accessReview is present only for facility admins and platform admins.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "FacilityProfile".
 */
export interface FacilityProfile {
  facilityId: string;
  organizationId: string;
  name: string;
  facilityType: FacilityType;
  registrationNumber: string;
  district: string | null;
  /**
   * Worked out from the district; null when the district is not on the shared list (an older value waiting for review).
   */
  province?: ("kigali" | "northern" | "southern" | "eastern" | "western") | null;
  sector?: string | null;
  cell?: string | null;
  village?: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  verificationStatus: FacilityVerificationStatus;
  settlementAccountRef: string | null;
  address: string | null;
  latitude: string | null;
  longitude: string | null;
  openingHours: OpeningHours | null;
  description: string | null;
  registeredBy: string | null;
  reviewNote: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  suspensionReason: string | null;
  suspendedBy: string | null;
  suspendedAt: string | null;
  licenceNumber: string | null;
  licenceIssuer: string | null;
  licenceExpiresOn: string | null;
  licenceDocumentRef: string | null;
  offersCollection: boolean;
  offersDelivery: boolean;
  deliveryDistricts: string[] | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  organizationName: string;
  organizationStatus: OrganizationStatus;
  myRole: (MembershipRole | "platform_admin") | null;
  accessReview?: AccessReviewStatus;
  /**
   * The uploaded licence document (PF18), opened from GET /api/v1/facilities/{facilityId}/licence-document.
   */
  licenceFileId?: string | null;
}
/**
 * FA02: facility admins and platform admins. Strict. Name, type and registration number are not editable here. offersCollection, offersDelivery and deliveryDistricts are for pharmacies only, and a pharmacy must offer at least one of collection or delivery.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "UpdateFacilityProfileRequest".
 */
export interface UpdateFacilityProfileRequest {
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
  /**
   * Free text until the official NISR list is imported.
   */
  sector?: string | null;
  cell?: string | null;
  village?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  openingHours?: OpeningHours | null;
  description?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  offersCollection?: boolean;
  offersDelivery?: boolean;
  deliveryDistricts?:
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
      )[]
    | null;
}
/**
 * The facility after the change, with the names of the fields that changed (empty when nothing changed).
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "UpdateFacilityProfileResponse".
 */
export interface UpdateFacilityProfileResponse {
  facilityId: string;
  organizationId: string;
  name: string;
  facilityType: FacilityType;
  registrationNumber: string;
  district: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  verificationStatus: FacilityVerificationStatus;
  settlementAccountRef: string | null;
  address: string | null;
  latitude: string | null;
  longitude: string | null;
  openingHours: OpeningHours | null;
  description: string | null;
  registeredBy: string | null;
  reviewNote: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  suspensionReason: string | null;
  suspendedBy: string | null;
  suspendedAt: string | null;
  licenceNumber: string | null;
  licenceIssuer: string | null;
  licenceExpiresOn: string | null;
  licenceDocumentRef: string | null;
  offersCollection: boolean;
  offersDelivery: boolean;
  deliveryDistricts: string[] | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  changed: string[];
  /**
   * The uploaded licence document (PF18), opened from GET /api/v1/facilities/{facilityId}/licence-document.
   */
  licenceFileId?: string | null;
}
/**
 * GET /facilities/directory item (no sign-in). Verified facilities of active organizations only, with their approved services. No staff, patient, email, licence or settlement data.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "DirectoryFacility".
 */
export interface DirectoryFacility {
  facilityId: string;
  name: string;
  facilityType: FacilityType;
  district: string | null;
  address: string | null;
  latitude: string | null;
  longitude: string | null;
  openingHours: OpeningHours | null;
  description: string | null;
  contactPhone: string | null;
  organizationName: string;
  services: {
    serviceId: string;
    name: string;
    specialty: string | null;
    mode: "in_person" | "telemedicine";
    durationMinutes: number;
    /**
     * A money amount as a decimal string, never a float, e.g. '15000.00'.
     */
    price: string;
    departmentName: string | null;
  }[];
}
/**
 * GET /facilities/directory/:facilityId (no sign-in): the directory entry with the doctors who offer each service.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "DirectoryFacilityDetail".
 */
export interface DirectoryFacilityDetail {
  facilityId: string;
  name: string;
  facilityType: FacilityType;
  district: string | null;
  address: string | null;
  latitude: string | null;
  longitude: string | null;
  openingHours: OpeningHours | null;
  description: string | null;
  contactPhone: string | null;
  organizationName: string;
  services: {
    serviceId: string;
    name: string;
    specialty: string | null;
    mode: "in_person" | "telemedicine";
    durationMinutes: number;
    /**
     * A money amount as a decimal string, never a float, e.g. '15000.00'.
     */
    price: string;
    departmentName: string | null;
    doctors: {
      doctorId: string;
      name: string;
      specialty: string;
    }[];
  }[];
}
/**
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "Department".
 */
export interface Department {
  departmentId: string;
  facilityId: string;
  name: string;
  code: string | null;
  status: DepartmentStatus;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
}
/**
 * GET /facilities/:facilityId/departments item. memberCount counts active and suspended members.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "DepartmentWithCount".
 */
export interface DepartmentWithCount {
  departmentId: string;
  facilityId: string;
  name: string;
  code: string | null;
  status: DepartmentStatus;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  memberCount: number;
}
/**
 * Facility admins and platform admins. Strict. Names are unique per facility, ignoring case.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "CreateDepartmentRequest".
 */
export interface CreateDepartmentRequest {
  name: string;
  code?: string;
}
/**
 * Strict. A department with members (not removed) cannot be made inactive.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "UpdateDepartmentRequest".
 */
export interface UpdateDepartmentRequest {
  name?: string;
  code?: string;
  status?: DepartmentStatus;
}
/**
 * A facility membership row. Returned by invite, request, accept, leave, update and the status actions.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "Membership".
 */
export interface Membership {
  membershipId: string;
  facilityId: string;
  userId: string;
  departmentId: string | null;
  role: MembershipRole;
  status: MembershipStatus;
  invitedBy: string | null;
  invitedAt: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  statusChangedBy: string | null;
  statusChangedAt: string | null;
  statusReason: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
}
/**
 * GET /facilities/:facilityId/memberships item, newest change first. email is the member's full sign-in email (unmasked), visible to every active member of the facility.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "FacilityMember".
 */
export interface FacilityMember {
  membershipId: string;
  facilityId: string;
  userId: string;
  departmentId: string | null;
  role: MembershipRole;
  status: MembershipStatus;
  invitedBy: string | null;
  invitedAt: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  statusChangedBy: string | null;
  statusChangedAt: string | null;
  statusReason: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  email: string;
  /**
   * The account type. Facility roles (pharmacist, laboratory, facility admin) are memberships of a 'staff' account, and data roles are grants, not account types.
   */
  userType: "patient" | "doctor" | "nurse" | "staff" | "admin" | "super_admin";
  accountStatus: AccountStatus;
  firstName: string | null;
  lastName: string | null;
  departmentName: string | null;
}
/**
 * GET /facilities/memberships/mine item, by facility name. Removed memberships are left out. givesAccess is true only when the membership is active, the facility verified and the organization active.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "MyMembership".
 */
export interface MyMembership {
  membershipId: string;
  facilityId: string;
  userId: string;
  departmentId: string | null;
  role: MembershipRole;
  status: MembershipStatus;
  invitedBy: string | null;
  invitedAt: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  statusChangedBy: string | null;
  statusChangedAt: string | null;
  statusReason: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  facilityName: string;
  facilityType: FacilityType;
  facilityStatus: FacilityVerificationStatus;
  organizationName: string;
  organizationStatus: OrganizationStatus;
  departmentName: string | null;
  givesAccess: boolean;
}
/**
 * Facility admins and platform admins. Strict. The email must belong to an active account; only platform admins can invite a facility_admin; the doctor role needs a doctor account.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "InviteMemberRequest".
 */
export interface InviteMemberRequest {
  email: string;
  role: MembershipRole;
  departmentId?: string;
}
/**
 * Any signed-in account asks to join a verified facility of an active organization. Strict. facility_admin cannot be requested.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "RequestMembershipRequest".
 */
export interface RequestMembershipRequest {
  role: MembershipRole;
  departmentId?: string;
}
/**
 * Facility admins and platform admins. Strict. departmentId null takes the member out of any department. Facility admins cannot change their own membership or another facility admin's.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "UpdateMembershipRequest".
 */
export interface UpdateMembershipRequest {
  role?: MembershipRole;
  departmentId?: string | null;
}
/**
 * Body of POST .../memberships/:membershipId/:action. Optional reason, stored as statusReason.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "MembershipActionRequest".
 */
export interface MembershipActionRequest {
  reason?: string;
}
/**
 * PC03: the facility's rule for patients (and guardians) moving or cancelling appointments in the apps. patientChangeCutoffHours is the facility's own cut-off before the start, or null when the facility follows the platform default (system settings). effectiveHours is what applies. Staff can still change appointments themselves.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "FacilityAppointmentRules".
 */
export interface FacilityAppointmentRules {
  facilityId: string;
  patientChangeCutoffHours: number | null;
  platformDefaultHours: number;
  effectiveHours: number;
  updatedAt: string | null;
}
/**
 * PC03: facility admins and platform admins. Strict. A whole number of hours from 0 to 72, or null to follow the platform default again.
 *
 * This interface was referenced by `IsanoMedOrganizationsFacilitiesDepartmentsAndMembershipsVersion1`'s JSON-Schema
 * via the `definition` "UpdateFacilityAppointmentRulesRequest".
 */
export interface UpdateFacilityAppointmentRulesRequest {
  patientChangeCutoffHours: number | null;
}
