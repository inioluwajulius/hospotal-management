import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser middleware
  app.use(express.json());

  // Request logger
  app.use((req, res, next) => {
    if (req.url.startsWith('/api')) {
      console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    }
    next();
  });

  // In-memory data stores
  let patients = [
    { id: '1', name: 'Sarah Johnson', age: 34, gender: 'Female', bloodGroup: 'A+', phone: '+1 (555) 123-4567', email: 'sarah.j@example.com', address: '123 Maple St, Springfield', lastVisit: '2024-03-15', status: 'Active' },
    { id: '2', name: 'Michael Chen', age: 45, gender: 'Male', bloodGroup: 'O-', phone: '+1 (555) 987-6543', email: 'm.chen@example.com', address: '456 Oak Ave, Metropolis', lastVisit: '2024-03-20', status: 'Active' },
    { id: '3', name: 'Emma Wilson', age: 28, gender: 'Female', bloodGroup: 'B+', phone: '+1 (555) 456-7890', email: 'emma.w@example.com', address: '789 Pine Rd, Gotham', lastVisit: '2024-02-10', status: 'Inactive' },
    { id: '4', name: 'David Miller', age: 52, gender: 'Male', bloodGroup: 'AB+', phone: '+1 (555) 234-5678', email: 'd.miller@example.com', address: '321 Elm St, Star City', lastVisit: '2024-03-25', status: 'Active' },
    { id: '5', name: 'Lisa Anderson', age: 39, gender: 'Female', bloodGroup: 'O+', phone: '+1 (555) 876-5432', email: 'l.anderson@example.com', address: '654 Cedar Ln, Central City', lastVisit: '2024-03-28', status: 'Active' }
  ];

  let appointments = [
    { id: '1', patientId: '1', patientName: 'Sarah Johnson', doctorId: '1', doctorName: 'Dr. Julius Ini', date: '2024-04-10', time: '09:30 AM', status: 'Scheduled', reason: 'Annual physical checkup', type: 'Checkup', notes: 'Patient reports feeling well. No major concerns since last visit.' },
    { id: '2', patientId: '2', patientName: 'Michael Chen', doctorId: '1', doctorName: 'Dr. Julius Ini', date: '2024-04-10', time: '10:15 AM', status: 'In-Progress', reason: 'Post-surgery follow-up', type: 'Follow-up', notes: 'Surgical site healing well. Mild discomfort reported.' },
    { id: '3', patientId: '3', patientName: 'Emma Wilson', doctorId: '2', doctorName: 'Dr. Sarah Smith', date: '2024-04-10', time: '11:00 AM', status: 'Scheduled', reason: 'Severe abdominal pain', type: 'Emergency', notes: 'Pain started 2 hours ago. Nausea present.' },
    { id: '4', patientId: '4', patientName: 'David Miller', doctorId: '1', doctorName: 'Dr. Julius Ini', date: '2024-04-10', time: '01:30 PM', status: 'Scheduled', reason: 'Routine blood work review', type: 'Checkup', notes: 'Reviewing results from last week.' }
  ];

  let medicalRecords = [
    { id: 'REC-001', patientId: '1', patientName: 'Sarah J. Miller', date: '2023-10-12', time: '10:45 AM', type: 'Post-Op Follow-up', diagnosis: 'Normal postoperative convalescence following aortic valve replacement.', treatment: 'Continue current medication. Increase light walking to 20 mins/day.', prescription: ['Amoxicillin 500mg', 'Paracetamol 500mg'], notes: 'Patient reports significant reduction in chest pressure. Surgical incision sites are healing well with no signs of infection or erythema. BP stabilized at 120/80. Resting heart rate at 72bpm. Recommended follow-up in 4 weeks for full stress test.', doctorId: '1', doctorName: 'Dr. Elena Rodriguez', doctorSpecialization: 'Senior Cardiologist', doctorAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCrOHFc5CuN_wQSMqeruy1U1tNzZwoNL44meTRiWpxyRcYS9OS1bcMcWJNdpaBArM3OEd2i3U6sRwh3pLDUFxutVQ34kGQba4rUi_bQ2-I0HrEy2KDcf6na4TT-7jfCJPrfeKKvAFQ1-BeGHzfzkAkmEVnyHkKp9h8iDq_ZcQoz03xoTrKolo576Kd4YvMUvskLIaDB8INoqSRnLLlbiHRMYWa8YQI4iLG2LjfXzXF6a7ayeDoMYh4lDj5VR4NsfQOupdF5GsIlX_I', isImmutable: true },
    { id: 'REC-002', patientId: '1', date: '2023-09-28', time: '03:20 AM', type: 'Emergency Observation', diagnosis: 'Acute Symptom Review', treatment: 'Observation and diagnostic imaging.', prescription: [], notes: 'Sharp pain in upper thoracic region during deep inspiration.', chiefComplaint: 'Sharp pain in upper thoracic region during deep inspiration.', doctorId: '2', doctorName: 'Dr. Marcus Thorne' },
    { id: 'REC-003', patientId: '1', date: '2023-08-15', time: '09:00 AM', type: 'Routine Screening', diagnosis: 'Annual Wellness Exam', treatment: 'Routine checkup completed.', prescription: [], notes: 'Patient in good health. No significant findings.', doctorId: '2', doctorName: 'Dr. Marcus Thorne' }
  ];

  let labTests = [
    { id: 'LB-992384-01', patientId: '1', patientName: 'Benjamin Miller', testName: 'Complete Blood Count (CBC)', category: 'Blood', requestedBy: 'Dr. Marcus Thorne', date: '2023-10-24', status: 'In-Progress', parameters: [{ name: 'Hemoglobin (Hb)', value: '11.2', unit: 'g/dL', referenceRange: '13.5 - 17.5', status: 'Abnormal' }, { name: 'Platelet Count', value: '210', unit: '10³/µL', referenceRange: '150 - 450', status: 'Normal' }, { name: 'White Blood Cell (WBC)', value: '2.8', unit: '10³/µL', referenceRange: '4.5 - 11.0', status: 'Critical' }] },
    { id: 'LAB-1024', patientName: 'Julianna Davis', testName: 'Thyroid Profile (T3, T4, TSH)', requestedBy: 'Dr. Marcus Thorne', date: '2023-10-24', status: 'Completed', category: 'Blood' },
    { id: 'LAB-1025', patientName: 'Robert Kim', testName: 'Cardiac Enzymes Panel', requestedBy: 'Dr. Elena Vance', date: '2023-10-24', status: 'Urgent', category: 'Blood' },
    { id: 'LAB-1026', patientName: 'Sarah Lopez', testName: 'Urinalysis Microscopic', requestedBy: 'Dr. Sarah Smith', date: '2023-10-23', status: 'Pending', category: 'Urine' }
  ];

  let drugs = [
    { id: '1', name: 'Amoxicillin 500mg', category: 'Tablet', stock: 1240, unit: 'units', price: 12.50, status: 'Stable', manufacturer: 'PharmaCorp', expiryDate: '2025-10-12', batch: 'AMX-2024-001' },
    { id: '2', name: 'Paracetamol Syrup', category: 'Syrup', stock: 12, unit: 'bottles', price: 5.00, status: 'Low Stock', manufacturer: 'HealthPlus', expiryDate: '2025-01-05', batch: 'PCM-S-992' },
    { id: '3', name: 'Lisinopril 10mg', category: 'Tablet', stock: 85, unit: 'units', price: 24.00, status: 'Reorder Soon', manufacturer: 'MediCare', expiryDate: '2024-12-15', batch: 'LSN-HYP-11' },
    { id: '4', name: 'Insulin Glargine', category: 'Injection', stock: 420, unit: 'vials', price: 85.00, status: 'Expired', manufacturer: 'NovoPharma', expiryDate: 'EXPIRED', batch: 'INS-GL-440' }
  ];

  let radiologyExams = [
    { id: 'RAD-9021-01', patientName: 'Elena Rodriguez', type: 'Brain w/ Contrast', modality: 'MRI', date: '2024-04-10', status: 'In-Progress', priority: 'STAT', radiologist: 'Dr. Marcus Vance', radiologistSpecialization: 'Neuro-Oncology' },
    { id: 'RAD-9021-02', patientName: 'Julian Chen', type: 'Abdomen/Pelvis', modality: 'CT Scan', date: '2024-04-10', status: 'Pending Technician', priority: 'Urgent', radiologist: 'Dr. Sarah Larke', radiologistSpecialization: 'Emergency Medicine' },
    { id: 'RAD-9021-03', patientName: 'Amara Okafor', type: 'OB-GYN Routine', modality: 'Ultrasound', date: '2024-04-10', status: 'Completed', priority: 'Normal', radiologist: 'Dr. Kevin Nguyen', radiologistSpecialization: 'Obstetrics' }
  ];

  let invoices = [
    { id: 'INV-2024-001', patient: 'Sarah Johnson', date: '2024-04-10', amount: 450.00, status: 'Paid', method: 'Insurance', items: [{ description: 'Consultation', price: 150 }, { description: 'Lab Tests', price: 300 }] },
    { id: 'INV-2024-002', patient: 'Michael Chen', date: '2024-04-10', amount: 1200.00, status: 'Pending', method: 'Credit Card', items: [{ description: 'MRI Scan', price: 1200 }] },
    { id: 'INV-2024-003', patient: 'Emma Wilson', date: '2024-04-09', amount: 85.00, status: 'Overdue', method: 'Cash', items: [{ description: 'Pharmacy', price: 85 }] },
    { id: 'INV-2024-004', patient: 'David Miller', date: '2024-04-09', amount: 320.00, status: 'Paid', method: 'Insurance', items: [{ description: 'X-Ray', price: 200 }, { description: 'Consultation', price: 120 }] },
    { id: 'INV-2024-005', patient: 'Lisa Anderson', date: '2024-04-08', amount: 150.00, status: 'Paid', method: 'Debit Card', items: [{ description: 'Consultation', price: 150 }] }
  ];

  let auditLogs = [
    { id: '1', timestamp: '2023-11-24 14:02:11', userId: '8921', userName: 'Dr. Julian Danvers', userRole: 'Physician', userAvatar: 'https://ui-avatars.com/api/?name=Julian+Danvers&background=0D9488&color=fff', action: 'Unauthorized Export', resourceId: 'PAT-99201-XR', ipAddress: '192.168.1.144', status: '403 FORBIDDEN' },
    { id: '2', timestamp: '2023-11-24 13:58:45', userId: '0001', userName: 'SysAdmin Alpha', userRole: 'Root Admin', userAvatar: 'https://ui-avatars.com/api/?name=SysAdmin+Alpha&background=0D9488&color=fff', action: 'DELETE_PATIENT_RECORD', resourceId: 'PAT-77218-MM', ipAddress: '10.0.4.52', status: '200 OK' },
    { id: '3', timestamp: '2023-11-24 13:45:10', userId: '4432', userName: 'Elena Martinez', userRole: 'Nurse', userAvatar: 'https://ui-avatars.com/api/?name=Elena+Martinez&background=0D9488&color=fff', action: 'SYSTEM_AUTHENTICATION', resourceId: 'PORTAL_AUTH_V2', ipAddress: '192.168.1.12', status: '200 OK' },
    { id: '4', timestamp: '2023-11-24 13:30:22', userId: 'ANON', userName: 'Anonymous User', userRole: 'External Access Attempt', action: 'LOGIN_FAILED_ATTEMPT', resourceId: 'ADMIN_DASHBOARD', ipAddress: '185.22.41.109', status: '401 UNAUTHORIZED' },
    { id: '5', timestamp: '2023-11-24 13:22:15', userId: '0001', userName: 'SysAdmin Alpha', userRole: 'Root Admin', action: 'VIEW_AUDIT_LOG_EXPORT', resourceId: 'LOGS_2023_Q4', ipAddress: '10.0.4.52', status: '200 OK' }
  ];

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // User
  app.get("/api/user/me", (req, res) => {
    res.json({
      id: '1',
      name: 'Dr. Julius Ini',
      email: 'inijulius37@gmail.com',
      role: 'ADMIN',
      avatar: 'https://picsum.photos/seed/doctor/200/200',
      staffId: 'STAFF001',
      department: 'Administration',
      shift: 'Morning',
      phone: '+1234567890'
    });
  });

  // Patients
  app.get("/api/patients", (req, res) => res.json(patients));
  app.post("/api/patients", (req, res) => {
    const newPatient = { ...req.body, id: String(patients.length + 1), status: 'Active', lastVisit: new Date().toISOString().split('T')[0] };
    patients.push(newPatient);
    res.status(201).json(newPatient);
  });

  // Appointments
  app.get("/api/appointments", (req, res) => res.json(appointments));
  app.post("/api/appointments", (req, res) => {
    const newAppointment = { ...req.body, id: String(appointments.length + 1), status: 'Scheduled' };
    appointments.push(newAppointment);
    res.status(201).json(newAppointment);
  });

  // Medical Records
  app.get("/api/records", (req, res) => res.json(medicalRecords));
  app.post("/api/records", (req, res) => {
    const newRecord = { ...req.body, id: `REC-${String(medicalRecords.length + 1).padStart(3, '0')}`, date: new Date().toISOString().split('T')[0] };
    medicalRecords.push(newRecord);
    res.status(201).json(newRecord);
  });

  // Lab Tests
  app.get("/api/lab-tests", (req, res) => res.json(labTests));
  app.post("/api/lab-tests", (req, res) => {
    const newTest = { ...req.body, id: `LB-${Math.random().toString(36).substr(2, 9).toUpperCase()}`, status: 'Pending', date: new Date().toISOString().split('T')[0] };
    labTests.push(newTest);
    res.status(201).json(newTest);
  });

  // Pharmacy
  app.get("/api/drugs", (req, res) => res.json(drugs));
  app.post("/api/drugs", (req, res) => {
    const newDrug = { ...req.body, id: String(drugs.length + 1) };
    drugs.push(newDrug);
    res.status(201).json(newDrug);
  });

  // Radiology
  app.get("/api/radiology", (req, res) => res.json(radiologyExams));
  app.post("/api/radiology", (req, res) => {
    const newExam = { ...req.body, id: `RAD-${Math.random().toString(36).substr(2, 9).toUpperCase()}`, status: 'Pending', date: new Date().toISOString().split('T')[0] };
    radiologyExams.push(newExam);
    res.status(201).json(newExam);
  });

  // Invoices
  app.get("/api/invoices", (req, res) => res.json(invoices));
  app.post("/api/invoices", (req, res) => {
    const newInvoice = { ...req.body, id: `INV-${new Date().getFullYear()}-${String(invoices.length + 1).padStart(3, '0')}`, date: new Date().toISOString().split('T')[0] };
    invoices.push(newInvoice);
    res.status(201).json(newInvoice);
  });

  // Audit Logs
  app.get("/api/audit-logs", (req, res) => res.json(auditLogs));

  // Fallback for unknown API routes
  app.all("/api/*", (req, res) => {
    res.status(404).json({ error: `API route not found: ${req.method} ${req.url}` });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
