import api from './api';
import {
    Consultation,
    CreateConsultationRequest
} from '../../types/consultation';

export const createConsultation = async (data: CreateConsultationRequest) => {
    return (await api.post<Consultation>('/consultation/consultations', data)).data;
};

export const updateConsultation = async (consultationId: string, data: Partial<Pick<Consultation, 'finalNotes' | 'interimNotes'>>) => {
    return (await api.patch<Consultation>(`/consultation/consultations/${consultationId}`, data)).data;
};
