/**
 * Compile-time check that the web app's API types agree with the shared contracts
 * (isanomed-contracts, vendored in ./generated). `tsc --noEmit` fails when a contract changes
 * in a way the app does not follow.
 *
 * For each call in src/lib/api whose method + path is in isanomed-contracts/schemas/catalogue.json:
 *   - responses: Assert<Extends<Contract, AppType>>  (what the server sends fits what the app reads)
 *   - requests:  Assert<Extends<AppBody, Contract>>  (what the app sends is allowed by the contract)
 * App types are taken from the API functions themselves (Res<typeof fn>, Arg<typeof fn, n>) so the
 * check follows the code. Everything here is types only; nothing is emitted.
 *
 * No pair is left out at the moment. A pair skipped because the contract (not the app) looks wrong
 * would be marked `// MISMATCH:`.
 */
/* eslint-disable @typescript-eslint/no-unused-vars */

import type * as Auth from './generated/auth-identity/auth-identity.v1';
import type * as Appt from './generated/appointment/appointment.v1';
import type * as Profile from './generated/patient-profile/patient-profile.v1';
import type * as Consent from './generated/consent/consent.v1';
import type * as Records from './generated/patient-records/patient-records.v1';
import type * as Symptoms from './generated/symptoms-measurements/symptoms-measurements.v1';
import type * as IntakeC from './generated/intake/intake.v1';
import type * as Summary from './generated/clinical-summary/clinical-summary.v1';
import type * as Assess from './generated/clinical-assessment/clinical-assessment.v1';
import type * as Rx from './generated/prescription/prescription.v1';
import type * as Pharm from './generated/pharmacy-order/pharmacy-order.v1';
import type * as Lab from './generated/laboratory/laboratory.v1';
import type * as Ref from './generated/referral/referral.v1';
import type * as Emerg from './generated/emergency-alert/emergency-alert.v1';
import type * as Fac from './generated/facility-membership/facility-membership.v1';
import type * as Notif from './generated/notification/notification.v1';
import type * as Audit from './generated/audit-event/audit-event.v1';
import type * as Support from './generated/patient-support/patient-support.v1';

import type * as apiCore from '@/lib/api/api';
import type * as users from '@/lib/api/users';
import type * as password from '@/lib/api/password';
import type * as verification from '@/lib/api/verification';
import type * as appointments from '@/lib/api/appointments';
import type * as doctors from '@/lib/api/doctors';
import type * as schedule from '@/lib/api/schedule';
import type * as patient from '@/lib/api/patient';
import type * as health from '@/lib/api/patient-health';
import type * as intake from '@/lib/api/intake';
import type * as clinical from '@/lib/api/clinical';
import type * as pharmacyLab from '@/lib/api/pharmacy-lab';
import type * as emergency from '@/lib/api/emergency';
import type * as facilities from '@/lib/api/facilities';
import type * as workspace from '@/lib/api/facility-workspace';
import type * as admin from '@/lib/api/admin';
import type * as notifications from '@/lib/api/notifications';
import type * as aiData from '@/lib/api/ai-data';

import type { LoginCredentials, RegisterCredentials } from '@/types/auth';
import type { UpdateUserProfileRequest } from '@/types/user';
import type {
  Appointment as AppAppointment,
  BookAppointmentRequest,
  CancelAppointmentRequest,
  DoctorBookAppointmentRequest,
  RescheduleAppointmentRequest,
  UpdateAppointmentStatusRequest,
  AdminUpdateAppointmentRequest,
} from '@/types/appointment';
import type {
  DoctorAvailability as AppDoctorAvailability,
  CreateAvailabilityRequest,
  UpdateAvailabilityRequest,
  BulkUpdateAvailabilityRequest,
} from '@/types/schedule';
import type {
  PatientProfile as AppPatientProfile,
  MedicalHistory,
  CreateMedicalHistoryRequest,
  Allergy as AppAllergy,
  CreateAllergyRequest,
  Medication as AppMedication,
  CreateMedicationRequest,
  PatientPreferences as AppPatientPreferences,
} from '@/types/patient';

type Assert<T extends true> = T;
type Extends<A, B> = [A] extends [B] ? true : false;
/**
 * The contract with array length limits (minItems/maxItems, generated as tuple unions) relaxed to
 * plain arrays. Used for request bodies only: the server checks lengths at run time; the shape of
 * every item is still compared. No other part of the contract is relaxed.
 */
type Loose<T> = T extends readonly unknown[]
  ? Loose<T[number]>[]
  : T extends object
    ? { [K in keyof T]: Loose<T[K]> }
    : T;
/** Request check: what the app sends is allowed by the contract (array lengths aside, see Loose). */
type Sends<App, Contract> = Extends<App, Loose<Contract>>;
/** What an API function resolves to. */
type Res<F extends (...args: never[]) => unknown> = Awaited<ReturnType<F>>;
/** The n-th argument of an API function. */
type Arg<F extends (...args: never[]) => unknown, N extends number> = Parameters<F>[N];

// ---------------------------------------------------------------- auth-identity
type _loginReq = Assert<Sends<LoginCredentials, Auth.LoginRequest>>;
type _loginRes = Assert<Extends<Auth.LoginResponse, Res<typeof apiCore.login>>>;
type _registerReq = Assert<Sends<RegisterCredentials, Auth.RegisterRequest>>;
type _registerRes = Assert<Extends<Auth.RegisteredUser, Res<typeof apiCore.register>>>;
type _forgotReq = Assert<Sends<{ email: Arg<typeof password.requestPasswordReset, 0> }, Auth.ForgotPasswordRequest>>;
type _resetReq = Assert<
  Sends<
    {
      token: Arg<typeof password.confirmPasswordReset, 0>;
      newPassword: Arg<typeof password.confirmPasswordReset, 1>;
      confirmPassword: Arg<typeof password.confirmPasswordReset, 2>;
    },
    Auth.ResetPasswordRequest
  >
>;
type _verifyRequestRes = Assert<Extends<Auth.EmailVerificationRequested, Res<typeof verification.requestEmailVerification>>>;
type _verifyConfirmReq = Assert<Sends<{ token: Arg<typeof verification.confirmEmailVerification, 0> }, Auth.EmailVerificationConfirmRequest>>;
type _verifyConfirmRes = Assert<Extends<Auth.EmailVerificationConfirmed, Res<typeof verification.confirmEmailVerification>>>;
type _currentUser = Assert<Extends<Auth.CurrentUser, Res<typeof users.getUserProfile>>>;
type _updateProfileReq = Assert<Sends<UpdateUserProfileRequest, Auth.UpdateMeRequest>>;
type _updateProfileRes = Assert<Extends<Auth.UserAccount, Res<typeof users.updateUserProfile>>>;
type _updateMeReq = Assert<Sends<Arg<typeof users.updateCurrentUser, 0>, Auth.UpdateMeRequest>>;
type _updateMeRes = Assert<Extends<Auth.UserAccount, Res<typeof users.updateCurrentUser>>>;
type _completeness = Assert<Extends<Auth.ProfileCompleteness, Res<typeof users.getUserProfileCompleteness>>>;
type _exists = Assert<Extends<Auth.UserExistsResult, Res<typeof users.checkUserExists>>>;

// ---------------------------------------------------------------- appointment
type _doctorSearch = Assert<Extends<Appt.DoctorSearchResult[], Res<typeof doctors.searchPublicDoctors>>>;
type _doctorPublic = Assert<Extends<Appt.DoctorPublicProfile, Res<typeof doctors.getPublicDoctorProfile>>>;
type _doctorDetail = Assert<Extends<Appt.DoctorDetail, Res<typeof doctors.getDoctorById>>>;
type _availabilityTimes = Assert<Extends<Appt.SlotTime[], Res<typeof appointments.getAvailability>>>;
type _availabilityList = Assert<Extends<Appt.DoctorAvailability[], Res<typeof schedule.getDoctorAvailability>>>;
type _slots = Assert<Extends<Appt.TimeSlot[], Res<typeof schedule.getSlots>>>;
type _availabilityCreateReq = Assert<Sends<CreateAvailabilityRequest, Appt.AvailabilityCreateRequest>>;
type _availabilityCreateRes = Assert<Extends<Appt.DoctorAvailability, AppDoctorAvailability>>;
type _availabilityUpdateReq = Assert<Sends<UpdateAvailabilityRequest, Appt.AvailabilityUpdateRequest>>;
type _availabilityUpdateRes = Assert<Extends<Appt.DoctorAvailability, Res<typeof schedule.updateAvailability>>>;
type _availabilityStatusRes = Assert<Extends<Appt.DoctorAvailability, Res<typeof schedule.updateAvailabilityStatus>>>;
type _availabilityDelete = Assert<Extends<Appt.MessageResult, Res<typeof schedule.deleteAvailability>>>;
type _availabilityBulkRes = Assert<Extends<Appt.DoctorAvailability[], Res<typeof schedule.bulkUpdateAvailability>>>;
type _availabilityStatusReq = Assert<Sends<{ status: Arg<typeof schedule.updateAvailabilityStatus, 1> }, Appt.AvailabilityStatusRequest>>;
type _availabilityBulkReq = Assert<Sends<BulkUpdateAvailabilityRequest, Appt.AvailabilityBulkUpdateRequest>>;
type _bookReq = Assert<Sends<BookAppointmentRequest, Appt.AppointmentBookRequest>>;
type _serviceBookReq = Assert<Sends<Arg<typeof workspace.bookServiceAppointment, 0>, Appt.AppointmentBookRequest>>;
type _appointment = Assert<Extends<Appt.Appointment, AppAppointment>>;
type _appointmentListItem = Assert<Extends<Appt.AppointmentListItem, AppAppointment>>;
type _adminAppointments = Assert<Extends<Appt.AppointmentListItem[], Res<typeof appointments.getAllAppointments>>>;
type _serviceBookRes = Assert<Extends<Appt.Appointment, Res<typeof workspace.bookServiceAppointment>>>;
type _rescheduleReq = Assert<Sends<RescheduleAppointmentRequest, Appt.RescheduleRequest>>;
type _cancelReq = Assert<Sends<CancelAppointmentRequest, Appt.CancelRequest>>;
type _doctorBookReq = Assert<Sends<DoctorBookAppointmentRequest, Appt.DoctorBookRequest>>;
type _statusReq = Assert<Sends<UpdateAppointmentStatusRequest, Appt.AppointmentStatusRequest>>;
type _adminUpdateReq = Assert<Sends<AdminUpdateAppointmentRequest, Appt.AdminAppointmentUpdateRequest>>;
type _deleteAppointment = Assert<Extends<Appt.MessageResult, Res<typeof appointments.deleteAppointment>>>;

// ---------------------------------------------------------------- patient-profile
type _patientProfile = Assert<Extends<Profile.PatientProfile, AppPatientProfile>>;
type _patientProfileReq = Assert<Sends<Arg<typeof patient.updatePatientProfile, 0>, Profile.PatientProfileRequest>>;
type _patientProfileCreateReq = Assert<Sends<Arg<typeof patient.createPatientProfile, 0>, Profile.PatientProfileRequest>>;
type _doctorPatientProfile = Assert<Extends<Profile.PatientProfile, Res<typeof patient.getDoctorPatientProfile>>>;
type _adminPatientProfile = Assert<Extends<Profile.PatientProfile, Res<typeof patient.getAdminPatientProfile>>>;
type _patientPreferences = Assert<Extends<Profile.PatientPreferences, AppPatientPreferences>>;
type _patientPreferencesReq = Assert<Sends<Arg<typeof patient.updatePatientPreferences, 0>, Profile.PatientPreferencesRequest>>;
type _healthPreferences = Assert<Extends<Profile.PatientPreferences, Res<typeof health.getPreferences>>>;
type _healthPreferencesReq = Assert<Sends<Arg<typeof health.savePreferences, 0>, Profile.PatientPreferencesRequest>>;

// ---------------------------------------------------------------- consent
type _consents = Assert<Extends<Consent.ConsentState[], Res<typeof health.getConsents>>>;
type _consentHistory = Assert<Extends<Consent.ConsentHistoryItem[], Res<typeof health.getConsentHistory>>>;
type _consentReq = Assert<Sends<{ decision: Arg<typeof health.setConsent, 1> }, Consent.ConsentDecisionRequest>>;
type _consentRes = Assert<Extends<Consent.ConsentState, Res<typeof health.setConsent>>>;

// ---------------------------------------------------------------- patient-records
type _medicalSummary = Assert<Extends<Records.MedicalSummary, Res<typeof patient.getMedicalSummary>>>;
type _medicalHistory = Assert<Extends<Records.MedicalHistoryEntry, MedicalHistory>>;
type _medicalHistoryReq = Assert<Sends<CreateMedicalHistoryRequest, Records.MedicalHistoryCreateRequest>>;
type _allergy = Assert<Extends<Records.Allergy, AppAllergy>>;
type _allergyReq = Assert<Sends<CreateAllergyRequest, Records.AllergyCreateRequest>>;
type _allergyUpdateReq = Assert<Sends<Arg<typeof patient.updateAllergy, 1>, Records.AllergyUpdateRequest>>;
type _allergyUpdateRes = Assert<Extends<Records.Allergy, Res<typeof patient.updateAllergy>>>;
type _medication = Assert<Extends<Records.Medication, AppMedication>>;
type _medicationReq = Assert<Sends<CreateMedicationRequest, Records.MedicationCreateRequest>>;
type _medicationUpdateReq = Assert<Sends<Arg<typeof patient.updateMedication, 1>, Records.MedicationUpdateRequest>>;
type _medicationUpdateRes = Assert<Extends<Records.Medication, Res<typeof patient.updateMedication>>>;
type _medicationStatusReq = Assert<Sends<{ isActive: Arg<typeof patient.updateMedicationStatus, 1> }, Records.MedicationStatusRequest>>;
type _contacts = Assert<Extends<Records.EmergencyContact[], Res<typeof health.getEmergencyContacts>>>;
type _contactCreateReq = Assert<Sends<Arg<typeof health.addEmergencyContact, 0>, Records.EmergencyContactCreateRequest>>;
type _contactCreateRes = Assert<Extends<Records.EmergencyContact, Res<typeof health.addEmergencyContact>>>;
type _contactUpdateReq = Assert<Sends<Arg<typeof health.updateEmergencyContact, 1>, Records.EmergencyContactUpdateRequest>>;
type _contactUpdateRes = Assert<Extends<Records.EmergencyContact, Res<typeof health.updateEmergencyContact>>>;
type _contactRemoved = Assert<Extends<Records.RemovedResult, Res<typeof health.removeEmergencyContact>>>;
type _contactVerification = Assert<Extends<Records.EmergencyContactVerificationSent, Res<typeof health.sendContactVerification>>>;
type _contactLookupReq = Assert<Sends<{ token: Arg<typeof health.lookupContactInvitation, 0> }, Records.EmergencyContactTokenRequest>>;
type _contactLookupRes = Assert<Extends<Records.EmergencyContactInvitation, Res<typeof health.lookupContactInvitation>>>;
type _contactRespondReq = Assert<
  Sends<
    { token: Arg<typeof health.respondToContactInvitation, 0>; decision: Arg<typeof health.respondToContactInvitation, 1> },
    Records.EmergencyContactRespondRequest
  >
>;
type _contactRespondRes = Assert<Extends<Records.EmergencyContactResponse, Res<typeof health.respondToContactInvitation>>>;
type _doctorContacts = Assert<Extends<Records.EmergencyContact[], Res<typeof health.getPatientEmergencyContacts>>>;
type _verifyRecordReq = Assert<Sends<{ verified: Arg<typeof health.verifyRecord, 3> }, Records.RecordVerificationRequest>>;
type _verifyRecordRes = Assert<Extends<Records.RecordVerificationResult, Res<typeof health.verifyRecord>>>;
type _timeline = Assert<Extends<Records.TimelinePage, Res<typeof health.getTimeline>>>;
type _doctorTimeline = Assert<Extends<Records.TimelinePage, Res<typeof health.getPatientTimeline>>>;

// ---------------------------------------------------------------- symptoms-measurements
type _measurementTypes = Assert<Extends<Symptoms.MeasurementTypeInfo[], Res<typeof health.getMeasurementTypes>>>;
type _measurements = Assert<Extends<Symptoms.Measurement[], Res<typeof health.getMeasurements>>>;
type _measurementReq = Assert<Sends<Arg<typeof health.addMeasurement, 0>, Symptoms.MeasurementCreateRequest>>;
type _measurementRes = Assert<Extends<Symptoms.MeasurementCreated, Res<typeof health.addMeasurement>>>;
type _measurementRemoved = Assert<Extends<Symptoms.RemovedResult, Res<typeof health.deleteMeasurement>>>;
type _warningSigns = Assert<Extends<Symptoms.WarningSign[], Res<typeof health.getWarningSigns>>>;
type _symptoms = Assert<Extends<Symptoms.SymptomCheckin[], Res<typeof health.getSymptomCheckins>>>;
type _symptomReq = Assert<Sends<Arg<typeof health.addSymptomCheckin, 0>, Symptoms.SymptomCheckinCreateRequest>>;
type _symptomRes = Assert<Extends<Symptoms.SymptomCheckinCreated, Res<typeof health.addSymptomCheckin>>>;
type _carePlans = Assert<Extends<Symptoms.CarePlan[], Res<typeof health.getCarePlans>>>;
type _carePlanVersions = Assert<Extends<Symptoms.CarePlanVersion[], Res<typeof health.getCarePlanVersions>>>;
type _doctorMeasurements = Assert<Extends<Symptoms.Measurement[], Res<typeof health.getPatientMeasurements>>>;
type _doctorMeasurementReq = Assert<Sends<Arg<typeof health.addPatientMeasurement, 1>, Symptoms.MeasurementCreateRequest>>;
type _doctorMeasurementRes = Assert<Extends<Symptoms.MeasurementCreated, Res<typeof health.addPatientMeasurement>>>;
type _doctorSymptoms = Assert<Extends<Symptoms.SymptomCheckin[], Res<typeof health.getPatientSymptoms>>>;
type _doctorCarePlans = Assert<Extends<Symptoms.CarePlan[], Res<typeof health.getPatientCarePlans>>>;
type _doctorCarePlanVersions = Assert<Extends<Symptoms.CarePlanVersion[], Res<typeof health.getPatientCarePlanVersions>>>;
type _carePlanCreateReq = Assert<Sends<Arg<typeof health.createCarePlan, 1>, Symptoms.CarePlanCreateRequest>>;
type _carePlanCreateRes = Assert<Extends<Symptoms.CarePlan, Res<typeof health.createCarePlan>>>;
type _carePlanReviseReq = Assert<Sends<Arg<typeof health.reviseCarePlan, 2>, Symptoms.CarePlanReviseRequest>>;
type _carePlanReviseRes = Assert<Extends<Symptoms.CarePlan, Res<typeof health.reviseCarePlan>>>;
type _carePlanStatusReq = Assert<Sends<{ status: Arg<typeof health.closeCarePlan, 2> }, Symptoms.CarePlanStatusRequest>>;
type _carePlanStatusRes = Assert<Extends<Symptoms.CarePlan, Res<typeof health.closeCarePlan>>>;

// ---------------------------------------------------------------- intake
type _intakes = Assert<Extends<IntakeC.IntakeListItem[], Res<typeof intake.listIntakes>>>;
type _intakeStartReq = Assert<Sends<Arg<typeof intake.startIntake, 0>, IntakeC.IntakeStartRequest>>;
type _intakeStartRes = Assert<Extends<IntakeC.Intake, Res<typeof intake.startIntake>>>;
type _intake = Assert<Extends<IntakeC.Intake, Res<typeof intake.getIntake>>>;
type _intakeAnswersReq = Assert<Sends<{ answers: Arg<typeof intake.answerIntake, 1> }, IntakeC.IntakeAnswersRequest>>;
type _intakeAnswersRes = Assert<Extends<IntakeC.Intake, Res<typeof intake.answerIntake>>>;
type _intakeSubmit = Assert<Extends<IntakeC.Intake, Res<typeof intake.submitIntake>>>;
type _intakeCancel = Assert<Extends<IntakeC.Intake, Res<typeof intake.cancelIntake>>>;
type _aiUsage = Assert<Extends<IntakeC.AiUsageSummary, Res<typeof intake.getAiUsage>>>;

// ---------------------------------------------------------------- clinical-summary
type _clinicianIntakes = Assert<Extends<Summary.ClinicianIntakeListItem[], Res<typeof intake.listPatientIntakes>>>;
type _clinicianIntake = Assert<Extends<Summary.ClinicianIntake, Res<typeof intake.getPatientIntake>>>;
type _aiFeedbackReq = Assert<Sends<Arg<typeof intake.sendAiFeedback, 3>, Summary.AiFeedbackRequest>>;
type _aiFeedbackRes = Assert<Extends<Summary.AiFeedbackRecorded, Res<typeof intake.sendAiFeedback>>>;

// ---------------------------------------------------------------- clinical-assessment
type _clinicalDashboard = Assert<Extends<Assess.ClinicalDashboard, Res<typeof clinical.getClinicalDashboard>>>;
type _cases = Assert<Extends<Assess.CaseListItem[], Res<typeof clinical.listCases>>>;
type _caseCreateReq = Assert<Sends<Arg<typeof clinical.createCase, 0>, Assess.CreateCaseRequest>>;
type _caseCreateRes = Assert<Extends<Assess.CaseDetail, Res<typeof clinical.createCase>>>;
type _case = Assert<Extends<Assess.CaseDetail, Res<typeof clinical.getCase>>>;
type _caseClaim = Assert<Extends<Assess.CaseDetail, Res<typeof clinical.claimCase>>>;
type _caseAssignReq = Assert<Sends<Arg<typeof clinical.assignCase, 1>, Assess.AssignCaseRequest>>;
type _caseAssignRes = Assert<Extends<Assess.CaseDetail, Res<typeof clinical.assignCase>>>;
type _caseReleaseReq = Assert<Sends<{ reason: Arg<typeof clinical.releaseCase, 1> }, Assess.ReleaseCaseRequest>>;
type _caseReleaseRes = Assert<Extends<Assess.ReleasedCase, Res<typeof clinical.releaseCase>>>;
type _caseEscalateReq = Assert<Sends<Arg<typeof clinical.escalateCase, 1>, Assess.EscalateCaseRequest>>;
type _caseEscalateRes = Assert<Extends<Assess.CaseDetail, Res<typeof clinical.escalateCase>>>;
type _caseUrgencyReq = Assert<Sends<Arg<typeof clinical.setCaseUrgency, 1>, Assess.SetUrgencyRequest>>;
type _caseUrgencyRes = Assert<Extends<Assess.CaseDetail, Res<typeof clinical.setCaseUrgency>>>;
type _caseCloseReq = Assert<Sends<{ note: Arg<typeof clinical.closeCase, 1> }, Assess.CloseCaseRequest>>;
type _caseCloseRes = Assert<Extends<Assess.CaseDetail, Res<typeof clinical.closeCase>>>;
type _assessments = Assert<Extends<Assess.AssessmentListItem[], Res<typeof clinical.listAssessments>>>;
type _assessmentCreateReq = Assert<Sends<Arg<typeof clinical.createAssessment, 1>, Assess.CreateAssessmentRequest>>;
type _assessmentCreateRes = Assert<Extends<Assess.Assessment, Res<typeof clinical.createAssessment>>>;
type _assessmentAmendReq = Assert<Sends<Arg<typeof clinical.amendAssessment, 1>, Assess.AmendAssessmentRequest>>;
type _assessmentAmendRes = Assert<Extends<Assess.Assessment, Res<typeof clinical.amendAssessment>>>;
type _patientAssessments = Assert<Extends<Assess.PatientAssessment[], Res<typeof clinical.myAssessments>>>;

// ---------------------------------------------------------------- prescription
type _medicines = Assert<Extends<Rx.MedicineCatalog, Res<typeof clinical.getMedicines>>>;
type _prescriptions = Assert<Extends<Rx.Prescription[], Res<typeof clinical.listPrescriptions>>>;
type _prescriptionCreateReq = Assert<Sends<Arg<typeof clinical.createPrescription, 1>, Rx.CreatePrescriptionRequest>>;
type _prescriptionCreateRes = Assert<Extends<Rx.Prescription, Res<typeof clinical.createPrescription>>>;
type _prescriptionUpdateReq = Assert<Sends<Arg<typeof clinical.updatePrescription, 1>, Rx.UpdatePrescriptionRequest>>;
type _prescriptionUpdateRes = Assert<Extends<Rx.Prescription, Res<typeof clinical.updatePrescription>>>;
type _prescriptionSignReq = Assert<Sends<{ password: Arg<typeof clinical.signPrescription, 1> }, Rx.SignPrescriptionRequest>>;
type _prescriptionSignRes = Assert<Extends<Rx.Prescription, Res<typeof clinical.signPrescription>>>;
type _prescriptionCancelReq = Assert<Sends<{ reason: Arg<typeof clinical.cancelPrescription, 1> }, Rx.CancelPrescriptionRequest>>;
type _prescriptionCancelRes = Assert<Extends<Rx.Prescription, Res<typeof clinical.cancelPrescription>>>;
type _prescriptionVerify = Assert<Extends<Rx.PrescriptionVerification, Res<typeof clinical.verifyPrescription>>>;
type _myPrescriptions = Assert<Extends<Rx.Prescription[], Res<typeof clinical.myPrescriptions>>>;

// ---------------------------------------------------------------- pharmacy-order
type _pharmacyDirectory = Assert<Extends<Pharm.PharmacyDirectoryEntry[], Res<typeof pharmacyLab.pharmacyDirectory>>>;
type _sendPrescriptionReq = Assert<Sends<Arg<typeof pharmacyLab.sendPrescription, 0>, Pharm.SendPrescriptionRequest>>;
type _sendPrescriptionRes = Assert<Extends<Pharm.PatientPharmacyOrder, Res<typeof pharmacyLab.sendPrescription>>>;
type _myPharmacyOrders = Assert<Extends<Pharm.PatientPharmacyOrder[], Res<typeof pharmacyLab.myPharmacyOrders>>>;
type _cancelMyOrderReq = Assert<Sends<{ reason?: Arg<typeof pharmacyLab.cancelMyPharmacyOrder, 1> }, Pharm.CancelPharmacyOrderRequest>>;
type _cancelMyOrderRes = Assert<Extends<Pharm.PatientPharmacyOrder, Res<typeof pharmacyLab.cancelMyPharmacyOrder>>>;
type _products = Assert<Extends<Pharm.PharmacyProductListEntry[], Res<typeof pharmacyLab.listProducts>>>;
type _productCreateReq = Assert<Sends<Arg<typeof pharmacyLab.createProduct, 1>, Pharm.ProductCreateRequest>>;
type _productCreateRes = Assert<Extends<Pharm.PharmacyProduct, Res<typeof pharmacyLab.createProduct>>>;
type _productUpdateReq = Assert<Sends<Arg<typeof pharmacyLab.updateProduct, 2>, Pharm.ProductUpdateRequest>>;
type _productUpdateRes = Assert<Extends<Pharm.PharmacyProduct, Res<typeof pharmacyLab.updateProduct>>>;
type _movements = Assert<Extends<Pharm.StockMovementListEntry[], Res<typeof pharmacyLab.listMovements>>>;
type _movementReq = Assert<Sends<Arg<typeof pharmacyLab.recordMovement, 1>, Pharm.StockMovementRequest>>;
type _movementRes = Assert<Extends<Pharm.StockMovementRecorded, Res<typeof pharmacyLab.recordMovement>>>;
type _reconciliation = Assert<Extends<Pharm.Reconciliation, Res<typeof pharmacyLab.getReconciliation>>>;
type _pharmacyInbox = Assert<Extends<Pharm.PharmacyInboxRow[], Res<typeof pharmacyLab.pharmacyInbox>>>;
type _pharmacyOrderDetail = Assert<Extends<Pharm.PharmacyOrderDetail, Res<typeof pharmacyLab.pharmacyOrder>>>;
type _verifyOrder = Assert<Extends<Pharm.PharmacyOrder, Res<typeof pharmacyLab.verifyOrder>>>;
type _availabilityReq = Assert<Sends<{ items: Arg<typeof pharmacyLab.confirmAvailability, 2> }, Pharm.ConfirmAvailabilityRequest>>;
type _availabilityRes = Assert<Extends<Pharm.PharmacyOrder, Res<typeof pharmacyLab.confirmAvailability>>>;
type _acceptOrder = Assert<Extends<Pharm.PharmacyOrder, Res<typeof pharmacyLab.acceptOrder>>>;
type _rejectOrderReq = Assert<Sends<{ reason: Arg<typeof pharmacyLab.rejectOrder, 2> }, Pharm.RejectPharmacyOrderRequest>>;
type _rejectOrderRes = Assert<Extends<Pharm.PharmacyOrder, Res<typeof pharmacyLab.rejectOrder>>>;
type _substitutionReq = Assert<Sends<Arg<typeof pharmacyLab.requestSubstitution, 2>, Pharm.SubstitutionCreateRequest>>;
type _substitutionRes = Assert<Extends<Pharm.SubstitutionRequest, Res<typeof pharmacyLab.requestSubstitution>>>;
type _substitutionWithdraw = Assert<Extends<Pharm.SubstitutionRequest, Res<typeof pharmacyLab.withdrawSubstitution>>>;
type _dispenseReq = Assert<Sends<{ lines: Arg<typeof pharmacyLab.dispenseOrder, 2> }, Pharm.DispenseRequest>>;
type _dispenseRes = Assert<Extends<Pharm.PharmacyOrder, Res<typeof pharmacyLab.dispenseOrder>>>;
type _fulfilReq = Assert<Sends<Arg<typeof pharmacyLab.fulfilOrder, 3>, Pharm.FulfilmentActionRequest>>;
type _fulfilRes = Assert<Extends<Pharm.PharmacyOrder, Res<typeof pharmacyLab.fulfilOrder>>>;
type _prescriberSubstitutions = Assert<Extends<Pharm.SubstitutionForPrescriber[], Res<typeof pharmacyLab.mySubstitutions>>>;
type _decideSubstitutionReq = Assert<Sends<Arg<typeof pharmacyLab.decideSubstitution, 1>, Pharm.SubstitutionDecisionRequest>>;
type _decideSubstitutionRes = Assert<Extends<Pharm.SubstitutionRequest, Res<typeof pharmacyLab.decideSubstitution>>>;

// ---------------------------------------------------------------- laboratory
type _labDirectory = Assert<Extends<Lab.LabDirectoryEntry[], Res<typeof pharmacyLab.laboratoryDirectory>>>;
type _myLabOrders = Assert<Extends<Lab.LabOrderView[], Res<typeof pharmacyLab.myLabOrders>>>;
type _myResultHistory = Assert<Extends<Lab.ResultHistoryEntry[], Res<typeof pharmacyLab.myResultHistory>>>;
type _labTests = Assert<Extends<Lab.LabTest[], Res<typeof pharmacyLab.listLabTests>>>;
type _labTestCreateReq = Assert<Sends<Arg<typeof pharmacyLab.createLabTest, 1>, Lab.LabTestCreateRequest>>;
type _labTestCreateRes = Assert<Extends<Lab.LabTest, Res<typeof pharmacyLab.createLabTest>>>;
type _labTestUpdateReq = Assert<Sends<Arg<typeof pharmacyLab.updateLabTest, 2>, Lab.LabTestUpdateRequest>>;
type _labTestUpdateRes = Assert<Extends<Lab.LabTest, Res<typeof pharmacyLab.updateLabTest>>>;
type _labTestSubmit = Assert<Extends<Lab.LabTest, Res<typeof pharmacyLab.submitLabTest>>>;
type _labTestRetire = Assert<Extends<Lab.LabTest, Res<typeof pharmacyLab.retireLabTest>>>;
type _labInbox = Assert<Extends<Lab.LabInboxRow[], Res<typeof pharmacyLab.labInbox>>>;
type _labOrderDetail = Assert<Extends<Lab.LabOrderDetail, Res<typeof pharmacyLab.labOrder>>>;
type _labAccept = Assert<Extends<Lab.LabOrder, Res<typeof pharmacyLab.acceptLabOrder>>>;
type _labRejectReq = Assert<Sends<{ reason: Arg<typeof pharmacyLab.rejectLabOrder, 2> }, Lab.RejectLabOrderRequest>>;
type _labRejectRes = Assert<Extends<Lab.LabOrder, Res<typeof pharmacyLab.rejectLabOrder>>>;
type _sampleReq = Assert<Sends<Arg<typeof pharmacyLab.collectSample, 2>, Lab.CollectSampleRequest>>;
type _sampleRes = Assert<Extends<Lab.LabSample, Res<typeof pharmacyLab.collectSample>>>;
type _sampleActionReq = Assert<Sends<{ note?: Arg<typeof pharmacyLab.moveSample, 3> }, Lab.SampleActionRequest>>;
type _sampleActionRes = Assert<Extends<Lab.LabSample, Res<typeof pharmacyLab.moveSample>>>;
type _resultReq = Assert<Sends<Arg<typeof pharmacyLab.enterResult, 3>, Lab.ResultEntryRequest>>;
type _resultRes = Assert<Extends<Lab.LabResult, Res<typeof pharmacyLab.enterResult>>>;
type _resultRelease = Assert<Extends<Lab.ResultReleased, Res<typeof pharmacyLab.releaseResult>>>;
type _resultDiscard = Assert<Extends<Lab.LabResult, Res<typeof pharmacyLab.discardResult>>>;
type _labOrderCreateReq = Assert<Sends<Arg<typeof pharmacyLab.orderLabTests, 0>, Lab.LabOrderCreateRequest>>;
type _labOrderCreateRes = Assert<Extends<Lab.LabOrderView, Res<typeof pharmacyLab.orderLabTests>>>;
type _labOrderCancelReq = Assert<Sends<{ reason: Arg<typeof pharmacyLab.cancelLabOrder, 1> }, Lab.CancelLabOrderRequest>>;
type _labOrderCancelRes = Assert<Extends<Lab.LabOrder, Res<typeof pharmacyLab.cancelLabOrder>>>;
type _patientLabOrders = Assert<Extends<Lab.LabOrderView[], Res<typeof pharmacyLab.patientLabOrders>>>;
type _patientResultHistory = Assert<Extends<Lab.ResultHistoryEntry[], Res<typeof pharmacyLab.patientResultHistory>>>;
type _pendingLabTests = Assert<Extends<Lab.PendingLabTest[], Res<typeof pharmacyLab.pendingLabTests>>>;
type _labTestReviewReq = Assert<Sends<Arg<typeof pharmacyLab.reviewLabTest, 1>, Lab.LabTestReviewRequest>>;
type _labTestReviewRes = Assert<Extends<Lab.LabTest, Res<typeof pharmacyLab.reviewLabTest>>>;

// ---------------------------------------------------------------- referral
type _patientReferrals = Assert<Extends<Ref.Referral[], Res<typeof clinical.listPatientReferrals>>>;
// The schema also requires at least one target (toUserId, toFacilityId or toSpecialty); the form checks that.
type _referralCreateReq = Assert<Sends<Arg<typeof clinical.createReferral, 1>, Ref.CreateReferralRequest>>;
type _referralCreateRes = Assert<Extends<Ref.Referral, Res<typeof clinical.createReferral>>>;
type _incomingReferrals = Assert<Extends<Ref.Referral[], Res<typeof clinical.incomingReferrals>>>;
type _outgoingReferrals = Assert<Extends<Ref.Referral[], Res<typeof clinical.outgoingReferrals>>>;
type _referralRespondReq = Assert<Sends<Arg<typeof clinical.respondToReferral, 1>, Ref.RespondToReferralRequest>>;
type _referralRespondRes = Assert<Extends<Ref.Referral, Res<typeof clinical.respondToReferral>>>;
type _referralFinishReq = Assert<Sends<Arg<typeof clinical.finishReferral, 1>, Ref.FinishReferralRequest>>;
type _referralFinishRes = Assert<Extends<Ref.Referral, Res<typeof clinical.finishReferral>>>;
type _myReferrals = Assert<Extends<Ref.PatientReferral[], Res<typeof clinical.myReferrals>>>;

// ---------------------------------------------------------------- emergency-alert
type _emergencyInfo = Assert<Extends<Emerg.EmergencyInfo, Res<typeof emergency.getEmergencyInfo>>>;
type _sosReq = Assert<Sends<Arg<typeof emergency.pressSos, 0>, Emerg.SosRequest>>;
type _sosRes = Assert<Extends<Emerg.SosResult, Res<typeof emergency.pressSos>>>;
type _ownCases = Assert<Extends<Emerg.PatientEmergencyCase[], Res<typeof emergency.listOwnCases>>>;
type _ownCase = Assert<Extends<Emerg.PatientEmergencyCase, Res<typeof emergency.getOwnCase>>>;
type _locationReq = Assert<Sends<Arg<typeof emergency.addLocation, 1>, Emerg.LocationInput>>;
type _locationRes = Assert<Extends<Emerg.PatientEmergencyCase, Res<typeof emergency.addLocation>>>;
type _cancelOwnReq = Assert<Sends<Arg<typeof emergency.cancelOwnCase, 1>, Emerg.CancelOwnCaseRequest>>;
type _cancelOwnRes = Assert<Extends<Emerg.PatientEmergencyCase, Res<typeof emergency.cancelOwnCase>>>;
type _responderStatus = Assert<Extends<Emerg.ResponderStatus, Res<typeof emergency.getResponderStatus>>>;
type _consoleCases = Assert<Extends<Emerg.ConsoleCase[], Res<typeof emergency.listCases>>>;
type _consoleCase = Assert<Extends<Emerg.ConsoleCaseDetail, Res<typeof emergency.getCase>>>;
type _acknowledgeReq = Assert<Sends<{ takeOver: NonNullable<Arg<typeof emergency.acknowledgeCase, 1>> }, Emerg.AcknowledgeRequest>>;
type _acknowledgeRes = Assert<Extends<Emerg.ConsoleCaseDetail, Res<typeof emergency.acknowledgeCase>>>;
type _escalateReq = Assert<Sends<{ reason: Arg<typeof emergency.escalateCase, 1> }, Emerg.EscalateRequest>>;
type _escalateRes = Assert<Extends<Emerg.ConsoleCaseDetail, Res<typeof emergency.escalateCase>>>;
type _noteReq = Assert<Sends<{ text: Arg<typeof emergency.addCaseNote, 1> }, Emerg.AddNoteRequest>>;
type _noteRes = Assert<Extends<Emerg.ConsoleCaseDetail, Res<typeof emergency.addCaseNote>>>;
type _closeReq = Assert<Sends<Arg<typeof emergency.closeCase, 1>, Emerg.CloseCaseRequest>>;
type _closeRes = Assert<Extends<Emerg.ConsoleCaseDetail, Res<typeof emergency.closeCase>>>;
type _dispatchPartners = Assert<Extends<Emerg.DispatchPartner[], Res<typeof emergency.getDispatchPartners>>>;
type _dispatchReq = Assert<Sends<{ partnerId: Arg<typeof emergency.requestDispatch, 1> }, Emerg.RequestDispatchRequest>>;
type _dispatchRes = Assert<Extends<Emerg.Dispatch, Res<typeof emergency.requestDispatch>>>;
type _phoneOutcomeReq = Assert<Sends<Arg<typeof emergency.recordPhoneOutcome, 1>, Emerg.PhoneOutcomeRequest>>;
type _phoneOutcomeRes = Assert<Extends<Emerg.Dispatch, Res<typeof emergency.recordPhoneOutcome>>>;
type _cancelDispatchReq = Assert<Sends<{ reason: Arg<typeof emergency.cancelDispatch, 1> }, Emerg.CancelDispatchRequest>>;
type _cancelDispatchRes = Assert<Extends<Emerg.Dispatch, Res<typeof emergency.cancelDispatch>>>;
type _responders = Assert<Extends<Emerg.Responder[], Res<typeof emergency.listResponders>>>;
// The schema also requires userId or email; the form sends one.
type _responderReq = Assert<Sends<Arg<typeof emergency.saveResponder, 0>, Emerg.UpsertResponderRequest>>;
type _responderRes = Assert<Extends<Emerg.Responder[], Res<typeof emergency.saveResponder>>>;
type _responderRemove = Assert<Extends<Emerg.Responder[], Res<typeof emergency.removeResponder>>>;

// ---------------------------------------------------------------- facility-membership
type _directory = Assert<Extends<Fac.DirectoryFacility[], Res<typeof workspace.getDirectory>>>;
type _directoryFacility = Assert<Extends<Fac.DirectoryFacilityDetail, Res<typeof workspace.getDirectoryFacility>>>;
type _directorySlots = Assert<Extends<Fac.DirectorySlots, Res<typeof workspace.getServiceSlots>>>;
type _registrationReq = Assert<Sends<Arg<typeof workspace.registerFacility, 0>, Fac.FacilityRegistrationRequest>>;
type _registrationRes = Assert<Extends<Fac.FacilityRegistrationResponse, Res<typeof workspace.registerFacility>>>;
type _myRegistrations = Assert<Extends<Fac.MyRegistration[], Res<typeof workspace.getMyRegistrations>>>;
type _myMemberships = Assert<Extends<Fac.MyMembership[], Res<typeof facilities.getMyMemberships>>>;
type _acceptMembership = Assert<Extends<Fac.Membership, Res<typeof facilities.acceptInvitation>>>;
type _leaveMembership = Assert<Extends<Fac.Membership, Res<typeof facilities.leaveMembership>>>;
type _facility = Assert<Extends<Fac.FacilityProfile, Res<typeof facilities.getFacility>>>;
type _facilityProfile = Assert<Extends<Fac.FacilityProfile, Res<typeof workspace.getFacilityProfile>>>;
type _facilityProfileReq = Assert<Sends<Arg<typeof workspace.updateFacilityProfile, 1>, Fac.UpdateFacilityProfileRequest>>;
type _facilityProfileRes = Assert<Extends<Fac.UpdateFacilityProfileResponse, Res<typeof workspace.updateFacilityProfile>>>;
type _departments = Assert<Extends<Fac.DepartmentWithCount[], Res<typeof facilities.getDepartments>>>;
type _departmentCreateReq = Assert<Sends<Arg<typeof facilities.createDepartment, 1>, Fac.CreateDepartmentRequest>>;
type _departmentCreateRes = Assert<Extends<Fac.Department, Res<typeof facilities.createDepartment>>>;
type _departmentUpdateReq = Assert<Sends<Arg<typeof facilities.updateDepartment, 2>, Fac.UpdateDepartmentRequest>>;
type _departmentUpdateRes = Assert<Extends<Fac.Department, Res<typeof facilities.updateDepartment>>>;
type _members = Assert<Extends<Fac.FacilityMember[], Res<typeof facilities.getMembers>>>;
type _inviteReq = Assert<Sends<Arg<typeof facilities.inviteMember, 1>, Fac.InviteMemberRequest>>;
type _inviteRes = Assert<Extends<Fac.Membership, Res<typeof facilities.inviteMember>>>;
type _memberUpdateReq = Assert<Sends<Arg<typeof facilities.updateMember, 2>, Fac.UpdateMembershipRequest>>;
type _memberUpdateRes = Assert<Extends<Fac.Membership, Res<typeof facilities.updateMember>>>;
type _memberActionReq = Assert<Sends<{ reason?: Arg<typeof facilities.changeMemberStatus, 3> }, Fac.MembershipActionRequest>>;
type _memberActionRes = Assert<Extends<Fac.Membership, Res<typeof facilities.changeMemberStatus>>>;
type _organizations = Assert<Extends<Fac.OrganizationListItem[], Res<typeof admin.getOrganizations>>>;
type _organizationCreateReq = Assert<Sends<Arg<typeof admin.createOrganization, 0>, Fac.CreateOrganizationRequest>>;
type _organizationCreateRes = Assert<Extends<Fac.Organization, Res<typeof admin.createOrganization>>>;
type _organizationUpdateReq = Assert<Sends<Arg<typeof admin.updateOrganization, 1>, Fac.UpdateOrganizationRequest>>;
type _organizationUpdateRes = Assert<Extends<Fac.Organization, Res<typeof admin.updateOrganization>>>;
type _adminFacilities = Assert<Extends<Fac.FacilityListItem[], Res<typeof admin.getFacilities>>>;
type _adminFacilityCreateReq = Assert<Sends<Arg<typeof admin.createFacility, 0>, Fac.AdminCreateFacilityRequest>>;
type _adminFacilityCreateRes = Assert<Extends<Fac.Facility, Res<typeof admin.createFacility>>>;
type _adminFacilityUpdateReq = Assert<Sends<Arg<typeof admin.updateFacility, 1>, Fac.AdminUpdateFacilityRequest>>;
type _adminFacilityUpdateRes = Assert<Extends<Fac.Facility, Res<typeof admin.updateFacility>>>;
type _pendingRegistrations = Assert<Extends<Fac.PendingRegistration[], Res<typeof workspace.getPendingRegistrations>>>;
type _reviewRegistrationReq = Assert<Sends<Arg<typeof workspace.reviewRegistration, 1>, Fac.ReviewRegistrationRequest>>;
type _reviewRegistrationRes = Assert<Extends<Fac.Facility, Res<typeof workspace.reviewRegistration>>>;
type _suspendReq = Assert<Sends<{ reason: Arg<typeof workspace.suspendFacility, 1> }, Fac.SuspendFacilityRequest>>;
type _suspendRes = Assert<Extends<Fac.SuspendFacilityResponse, Res<typeof workspace.suspendFacility>>>;
type _reinstateReq = Assert<Sends<{ note?: Arg<typeof workspace.reinstateFacility, 1> }, Fac.ReinstateFacilityRequest>>;
type _reinstateRes = Assert<Extends<Fac.Facility, Res<typeof workspace.reinstateFacility>>>;
type _licenceReq = Assert<Sends<Arg<typeof pharmacyLab.recordLicence, 1>, Fac.RecordLicenceRequest>>;
type _licenceRes = Assert<Extends<Fac.Facility, Res<typeof pharmacyLab.recordLicence>>>;

// ---------------------------------------------------------------- notification
type _inbox = Assert<Extends<Notif.Inbox, Res<typeof notifications.listInbox>>>;
type _markRead = Assert<Extends<Notif.MarkReadResult, Res<typeof notifications.markRead>>>;
type _markAllRead = Assert<Extends<Notif.MarkAllReadResult, Res<typeof notifications.markAllRead>>>;
type _preferences = Assert<Extends<Notif.NotificationPreferences, Res<typeof notifications.getPreferences>>>;
type _preferenceReq = Assert<Sends<Arg<typeof notifications.setPreference, 0>, Notif.NotificationPreferenceRequest>>;
type _preferenceRes = Assert<Extends<Notif.NotificationPreferences, Res<typeof notifications.setPreference>>>;
type _phoneStart = Assert<Extends<Notif.PhoneVerificationStarted, Res<typeof notifications.startPhoneVerification>>>;
type _phoneConfirmReq = Assert<Sends<{ code: Arg<typeof notifications.confirmPhone, 0> }, Notif.PhoneVerificationConfirmRequest>>;
type _phoneConfirmRes = Assert<Extends<Notif.PhoneVerificationConfirmed, Res<typeof notifications.confirmPhone>>>;
type _deliverySummary = Assert<Extends<Notif.DeliverySummary, Res<typeof notifications.deliverySummary>>>;
type _deliveries = Assert<Extends<Notif.Delivery[], Res<typeof notifications.listDeliveries>>>;
type _retryReq = Assert<Sends<{ note?: Arg<typeof notifications.retryDelivery, 1> }, Notif.DeliveryRetryRequest>>;
type _retryRes = Assert<Extends<Notif.Delivery, Res<typeof notifications.retryDelivery>>>;
type _acknowledgeDeliveryReq = Assert<Sends<{ note: Arg<typeof notifications.acknowledgeDelivery, 1> }, Notif.DeliveryAcknowledgeRequest>>;
type _acknowledgeDeliveryRes = Assert<Extends<Notif.Delivery, Res<typeof notifications.acknowledgeDelivery>>>;

// ---------------------------------------------------------------- audit-event
type _auditLogs = Assert<Extends<Audit.AuditLogPage, Res<typeof admin.getAuditLogs>>>;
type _facilityAudit = Assert<Extends<Audit.FacilityAuditPage, Res<typeof workspace.getFacilityAudit>>>;
type _accessHistory = Assert<Extends<Audit.PatientAccessEvent[], Res<typeof health.getAccessHistory>>>;

// ---------------------------------------------------------------- health education and AI explanations (Ask IsanoMed AI)
type _education = Assert<Extends<Support.ArticleList, Res<typeof aiData.listEducation>>>;
type _educationArticle = Assert<Extends<Support.Article, Res<typeof aiData.getEducationArticle>>>;
type _explainReq = Assert<Sends<{ language: Arg<typeof aiData.explainEducationArticle, 1> }, Support.ExplainRequest>>;
type _explainRes = Assert<Extends<Support.Explanation, Res<typeof aiData.explainEducationArticle>>>;
type _myData = Assert<Extends<Records.MyData, Res<typeof aiData.getMyData>>>;
