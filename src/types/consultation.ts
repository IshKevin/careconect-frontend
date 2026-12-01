export interface Consultation {
    consultationId: string;
    patientId: string;
    doctorId: string;
    appointmentId: string;
    diagnosis?: string;
    prescription?: string;
    notes?: string;
    finalNotes?: string;
    interimNotes?: string | null;
    createdAt: string;
}

export interface CreateConsultationRequest {
    appointmentId: string;
    finalNotes?: string;
    interimNotes?: string;
}
