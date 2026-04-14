import { User, Patient, Appointment, MedicalRecord, Drug, RadiologyExam, Invoice, LabTest, AuditLog } from '../types';

const API_BASE = '/api';

export const api = {
  async getMe(): Promise<User> {
    const response = await fetch(`${API_BASE}/user/me`);
    if (!response.ok) {
      throw new Error('Failed to fetch user data');
    }
    return response.json();
  },

  async getHealth(): Promise<{ status: string; timestamp: string }> {
    const response = await fetch(`${API_BASE}/health`);
    if (!response.ok) {
      throw new Error('Health check failed');
    }
    return response.json();
  },

  async getPatients(): Promise<Patient[]> {
    const response = await fetch(`${API_BASE}/patients`);
    if (!response.ok) {
      throw new Error('Failed to fetch patients');
    }
    return response.json();
  },

  async getAppointments(): Promise<Appointment[]> {
    const response = await fetch(`${API_BASE}/appointments`);
    if (!response.ok) {
      throw new Error('Failed to fetch appointments');
    }
    return response.json();
  },

  async getRecords(): Promise<MedicalRecord[]> {
    const response = await fetch(`${API_BASE}/records`);
    if (!response.ok) {
      throw new Error('Failed to fetch medical records');
    }
    return response.json();
  },

  async getLabTests(): Promise<LabTest[]> {
    const response = await fetch(`${API_BASE}/lab-tests`);
    if (!response.ok) {
      throw new Error('Failed to fetch lab tests');
    }
    return response.json();
  },

  async getDrugs(): Promise<Drug[]> {
    const response = await fetch(`${API_BASE}/drugs`);
    if (!response.ok) {
      throw new Error('Failed to fetch drugs');
    }
    return response.json();
  },

  async getRadiologyExams(): Promise<RadiologyExam[]> {
    const response = await fetch(`${API_BASE}/radiology`);
    if (!response.ok) {
      throw new Error('Failed to fetch radiology exams');
    }
    return response.json();
  },

  async getInvoices(): Promise<Invoice[]> {
    const response = await fetch(`${API_BASE}/invoices`);
    if (!response.ok) {
      throw new Error('Failed to fetch invoices');
    }
    return response.json();
  },

  async getAuditLogs(): Promise<AuditLog[]> {
    const response = await fetch(`${API_BASE}/audit-logs`);
    if (!response.ok) {
      throw new Error('Failed to fetch audit logs');
    }
    return response.json();
  },

  async createPatient(patient: Omit<Patient, 'id' | 'status' | 'lastVisit'>): Promise<Patient> {
    const response = await fetch(`${API_BASE}/patients`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patient),
    });
    if (!response.ok) throw new Error('Failed to create patient');
    return response.json();
  },

  async createAppointment(appointment: Omit<Appointment, 'id' | 'status'>): Promise<Appointment> {
    const response = await fetch(`${API_BASE}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(appointment),
    });
    if (!response.ok) throw new Error('Failed to create appointment');
    return response.json();
  },

  async createRecord(record: Omit<MedicalRecord, 'id' | 'date'>): Promise<MedicalRecord> {
    const response = await fetch(`${API_BASE}/records`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    if (!response.ok) throw new Error('Failed to create medical record');
    return response.json();
  },

  async createLabTest(test: Omit<LabTest, 'id' | 'status' | 'date'>): Promise<LabTest> {
    const response = await fetch(`${API_BASE}/lab-tests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(test),
    });
    if (!response.ok) throw new Error('Failed to create lab test');
    return response.json();
  },

  async createDrug(drug: Omit<Drug, 'id'>): Promise<Drug> {
    const response = await fetch(`${API_BASE}/drugs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(drug),
    });
    if (!response.ok) throw new Error('Failed to create drug');
    return response.json();
  },

  async createRadiologyExam(exam: Omit<RadiologyExam, 'id' | 'status' | 'date'>): Promise<RadiologyExam> {
    const response = await fetch(`${API_BASE}/radiology`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(exam),
    });
    if (!response.ok) throw new Error('Failed to create radiology exam');
    return response.json();
  },

  async createInvoice(invoice: Omit<Invoice, 'id' | 'date'>): Promise<Invoice> {
    const response = await fetch(`${API_BASE}/invoices`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invoice),
    });
    if (!response.ok) throw new Error('Failed to create invoice');
    return response.json();
  }
};
