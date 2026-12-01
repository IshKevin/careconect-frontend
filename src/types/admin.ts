export interface AdminSettings {
    systemMaintenance: boolean;
    maxFileUploadSize: number;
    sessionTimeout: number;
}

export interface AdminMetrics {
    users: {
        total: number;
        patients: number;
        doctors: number;
        active: number;
        pendingVerification: number;
        inactive: number;
    };
    appointments: {
        total: number;
        completed: number;
        scheduled: number;
    };
    invoices: {
        total: number;
        paid: number;
        pending: number;
    };
    generatedAt: string;
}

export interface AuditLog {
    id: string;
    userId?: string;
    action: string;
    details: Record<string, unknown>;
    timestamp: string;
    ipAddress: string | null;
}

export interface GenerateReportRequest {
    reportType: 'user_activity' | 'appointments' | 'financial';
    dateRange: {
        startDate: string;
        endDate: string;
    };
    format: 'pdf' | 'csv';
}
