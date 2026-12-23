import type {
    MedicalHistoryCreateRequest,
    MedicalHistoryEntry,
} from '@/contracts/generated/patient-records/patient-records.v1';
import type {
    PatientPreferences as ContractPatientPreferences,
    PatientProfile as ContractPatientProfile,
    PatientProfileRequest,
} from '@/contracts/generated/patient-profile/patient-profile.v1';

/** GET /patient/profile (patient-profile contract). */
export type PatientProfile = ContractPatientProfile;
/** POST/PUT /patient/profile body (patient-profile contract). */
export type PatientProfileInput = PatientProfileRequest;

/** GET /patient/medical-history rows (patient-records contract). */
export type MedicalHistory = MedicalHistoryEntry;
export type CreateMedicalHistoryRequest = MedicalHistoryCreateRequest;

export type AllergenType = 'drug' | 'food' | 'environmental' | 'other';
export type Severity = 'mild' | 'moderate' | 'severe' | 'critical';

export interface Allergy {
    allergyId: string;
    allergenType: AllergenType;
    allergenName: string;
    reactionSeverity: Severity | null;
    symptoms: string | null;
    firstOccurrence?: string | null;
    lastOccurrence?: string | null;
    treatmentNotes?: string | null;
    verifiedByDoctor?: boolean;
    createdAt?: string;
}

export interface CreateAllergyRequest {
    allergenType: AllergenType;
    allergenName: string;
    reactionSeverity?: Severity;
    symptoms?: string;
    firstOccurrence?: string;
    lastOccurrence?: string;
    treatmentNotes?: string;
}

export type MedicationRoute = 'oral' | 'injection' | 'topical' | 'inhalation' | 'other';

export interface Medication {
    medicationId: string;
    medicationName: string;
    genericName?: string | null;
    dosage?: string | null;
    frequency?: string | null;
    route?: MedicationRoute | null;
    startDate?: string | null;
    endDate?: string | null;
    pharmacyFilled?: string | null;
    sideEffects?: string | null;
    isActive: boolean;
    createdAt?: string;
}

export interface CreateMedicationRequest {
    medicationName: string;
    genericName?: string;
    dosage?: string;
    frequency?: string;
    route?: MedicationRoute;
    startDate?: string;
    endDate?: string;
    pharmacyFilled?: string;
    sideEffects?: string;
    isActive?: boolean;
}

/** GET/PUT /patient/preferences (patient-profile contract). */
export type PatientPreferences = ContractPatientPreferences;
