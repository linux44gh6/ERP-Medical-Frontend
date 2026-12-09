export type UserRole =
  | "Super Admin"
  | "Hospital Admin"
  | "Branch Manager"
  | "Doctor"
  | "Nurse"
  | "Receptionist"
  | "Lab Technician"
  | "Pathologist"
  | "Pharmacist"
  | "Accountant"
  | "HR Manager"
  | "Inventory Manager";

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  branch: string;
  status: "Active" | "Inactive";
  lastLogin: string;
  avatarInitials: string;
}

export interface Patient {
  id: string;
  fullName: string;
  gender: "Male" | "Female" | "Other";
  dob: string;
  age: number;
  bloodGroup: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
  phone: string;
  email: string;
  address: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  guardianName?: string;
  guardianRelation?: string;
  medicalHistory: string[];
  allergies: string[];
  registeredDate: string;
  status: "Active" | "Admitted" | "Discharged" | "Critical";
  insuranceProvider?: string;
  insurancePolicyNo?: string;
  lastVisit: string;
  outstandingBalance: number;
}

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  department: string;
  qualifications: string;
  experienceYears: number;
  consultationFee: number;
  phone: string;
  email: string;
  availability: "Available" | "In Consultation" | "In Surgery" | "On Leave";
  schedule: string;
  assignedPatients: number;
  rating: number;
  branch: string;
  completedConsultations: number;
}

export interface Nurse {
  id: string;
  name: string;
  licenseNo?: string;
  email?: string;
  ward: string;
  shift: "Morning" | "Evening" | "Night";
  qualification: string;
  experienceYears: number;
  phone: string;
  status: "On Duty" | "Off Duty" | "On Leave";
  assignedBeds: number;
  certifications?: string[];
}

export type RosterDay = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";
export type RosterShiftType = "Morning" | "Evening" | "Night" | "Off";

export interface NurseRosterEntry {
  id: string;
  nurseId: string;
  day: RosterDay;
  shift: RosterShiftType;
  ward: string;
}

export type AppointmentStatus =
  | "Scheduled"
  | "Confirmed"
  | "Checked In"
  | "Completed"
  | "Cancelled"
  | "No Show";

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  department: string;
  date: string;
  time: string;
  type: "New Visit" | "Follow-up" | "Emergency" | "Teleconsult" | "Diagnostic Referral";
  status: AppointmentStatus;
  notes?: string;
  fee: number;
  branch: string;
}

export interface OpdVisit {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  department: string;
  visitDate: string;
  tokenNo: string;
  vitals: {
    bp: string;
    pulse: string;
    temp: string;
    spo2: string;
    weight: string;
  };
  chiefComplaint: string;
  diagnosis: string;
  clinicalNotes: string;
  prescriptions: {
    medicine: string;
    dosage: string;
    frequency: string;
    duration: string;
  }[];
  labRequests: string[];
  followUpDate?: string;
  status: "Waiting" | "In Consultation" | "Completed";
}

export interface Bed {
  id: string;
  bedNumber: string;
  wardName: string;
  wardType: "ICU" | "General Ward" | "Private Suite" | "Semi-Private" | "NICU" | "Emergency";
  floor: string;
  dailyRate: number;
  status: "Available" | "Occupied" | "Maintenance" | "Reserved";
  patientId?: string;
  patientName?: string;
  admittedDate?: string;
  attendingDoctor?: string;
}

export interface IpdAdmission {
  id: string;
  patientId: string;
  patientName: string;
  bedId: string;
  bedNumber: string;
  wardName: string;
  admittingDoctor: string;
  admissionDate: string;
  expectedDischarge?: string;
  diagnosis: string;
  condition: "Stable" | "Critical" | "Improving" | "Observation";
  status: "Admitted" | "Discharged";
  admissionVitals?: {
    bp: string;
    pulse: string;
    spo2: string;
    weight: string;
    isPregnant?: boolean;
    fetalHeartRate?: string;
  };
  dailyNotes: { date: string; author: string; note: string }[];
  nursingRecords: { time: string; nurse: string; vitals: string; medicationGiven: string }[];
}

export interface EmergencyCase {
  id: string;
  patientName: string;
  age: number;
  gender: "Male" | "Female";
  arrivalTime: string;
  triageLevel: "Critical (Red)" | "Urgent (Orange)" | "Moderate (Yellow)" | "Non-Urgent (Green)";
  chiefComplaint: string;
  assignedDoctor: string;
  bay: string;
  status: "Triage" | "In Treatment" | "Admitted to ICU" | "Stabilized" | "Discharged";
}

export interface OtSchedule {
  id: string;
  otRoom: string;
  patientName: string;
  patientId: string;
  procedure: string;
  leadSurgeon: string;
  anesthetist: string;
  date: string;
  startTime: string;
  duration: string;
  status: "Scheduled" | "In Progress" | "Completed" | "Postponed";
}

export type DiagnosticCategory =
  | "Hematology"
  | "Biochemistry"
  | "Immunology"
  | "Microbiology"
  | "Pathology"
  | "Urine Analysis"
  | "Hormone Tests"
  | "Radiology"
  | "ECG"
  | "Ultrasonography"
  | "X-Ray"
  | "CT Scan"
  | "MRI";

export interface TestParameter {
  name: string;
  unit: string;
  referenceRange: string;
  minNormal?: number;
  maxNormal?: number;
}

export interface DiagnosticTest {
  id: string;
  code: string;
  name: string;
  category: DiagnosticCategory;
  price: number;
  sampleType: string;
  turnaroundTime: string;
  preparation: string;
  parameters: TestParameter[];
}

export type DiagnosticOrderStatus =
  | "Ordered"
  | "Sample Collected"
  | "In Lab Processing"
  | "Results Entered"
  | "Technician Verified"
  | "Pathologist Approved"
  | "Delivered";

export interface DiagnosticResultItem {
  parameterName: string;
  observedValue: string;
  unit: string;
  referenceRange: string;
  flag: "Normal" | "High" | "Low" | "Critical";
}

export interface DiagnosticOrder {
  id: string;
  orderNumber: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  referringDoctor: string;
  orderDate: string;
  testIds: string[];
  testNames: string[];
  category: DiagnosticCategory;
  sampleBarcode: string;
  sampleType: string;
  status: DiagnosticOrderStatus;
  paymentStatus: "Paid" | "Pending" | "Partial";
  totalAmount: number;
  priority: "Routine" | "Urgent" | "STAT";
  collectedBy?: string;
  collectedAt?: string;
  verifiedBy?: string;
  approvedBy?: string;
  approvedAt?: string;
  results: DiagnosticResultItem[];
  pathologistRemarks?: string;
}

export interface Medicine {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  genericName: string;
  category: "Antibiotics" | "Analgesics" | "Cardiovascular" | "Antidiabetic" | "Gastrointestinal" | "Vitamins" | "Injectables" | "Respiratory";
  manufacturer: string;
  batchNumber: string;
  expiryDate: string;
  stockQty: number;
  reorderLevel: number;
  unitPrice: number;
  sellingPrice: number;
  supplier: string;
  location: string;
}

export interface PharmacySale {
  id: string;
  invoiceNo: string;
  patientName: string;
  patientId?: string;
  date: string;
  items: { medicineName: string; qty: number; unitPrice: number; total: number }[];
  subtotal: number;
  discount: number;
  tax: number;
  grandTotal: number;
  paymentMethod: "Cash" | "Card" | "Insurance" | "Mobile Pay";
  pharmacist: string;
}

export interface ClinicBranch {
  id: string;
  name: string;
  code: string;
  city: string;
  address: string;
  phone: string;
  manager: string;
  activeDoctors: number;
  dailyPatients: number;
  monthlyRevenue: number;
  diagnosticReferrals: number;
  status: "Operational" | "Maintenance";
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  patientId: string;
  patientName: string;
  department: "OPD" | "IPD" | "Diagnostic" | "Pharmacy" | "Clinic" | "Emergency";
  date: string;
  dueDate: string;
  items: { description: string; qty: number; unitPrice: number; total: number }[];
  subtotal: number;
  discount: number;
  tax: number;
  totalAmount: number;
  paidAmount: number;
  status: "Paid" | "Partial" | "Unpaid" | "Refunded" | "Insurance Pending";
  paymentMethod?: string;
}

export interface InsuranceClaim {
  id: string;
  claimNo: string;
  patientName: string;
  provider: string;
  policyNumber: string;
  invoiceNo: string;
  claimAmount: number;
  approvedAmount: number;
  submittedDate: string;
  status: "Submitted" | "Under Review" | "Approved" | "Rejected" | "Settled";
}

export interface StaffMember {
  id: string;
  employeeCode: string;
  name: string;
  role: string;
  department: string;
  phone: string;
  email: string;
  joinDate: string;
  baseSalary: number;
  attendanceRate: number;
  status: "Active" | "On Leave" | "Probation";
  shift: string;
}

export interface LeaveRequest {
  id: string;
  employeeName: string;
  department: string;
  leaveType: "Annual" | "Sick" | "Emergency" | "Maternity";
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: "Clinical" | "Diagnostic" | "Pharmacy" | "Billing" | "System";
  severity: "info" | "warning" | "critical" | "success";
  timestamp: string;
  read: boolean;
}

export type CallContactType = "Patient" | "Doctor" | "Nurse" | "Staff" | "External";

export interface VoipConfig {
  serverIp: string;
  port: string;
  protocol: "HTTP Click-to-Call" | "SIP over WebSocket (WSS)" | "Asterisk ARI";
  callerExtension: string;
  apiEndpointPath: string;
  enabled: boolean;
}

export interface ActiveCallSession {
  id: string;
  calleeName: string;
  calleeType: CallContactType;
  calleeSubtitle?: string;
  phoneNumber: string;
  status: "Dialing" | "Ringing" | "Connected" | "On Hold" | "Ended";
  startedAt: number;
  connectedAt?: number;
  muted: boolean;
  speaker: boolean;
}

export interface CallLogEntry {
  id: string;
  calleeName: string;
  calleeType: CallContactType;
  phoneNumber: string;
  callerName: string;
  timestamp: string;
  durationSeconds: number;
  status: "Completed" | "Missed" | "Cancelled";
  pbxServer: string;
}

export interface SmsGatewayConfig {
  provider: "Custom HTTP Gateway" | "Twilio" | "BulkSMS BD" | "SSL Wireless" | "Vonage";
  apiUrl: string;
  apiKey: string;
  senderId: string;
  enabled: boolean;
}

export interface SmsLogEntry {
  id: string;
  recipientName: string;
  recipientType: CallContactType;
  phoneNumber: string;
  message: string;
  templateName?: string;
  sentBy: string;
  timestamp: string;
  status: "Delivered" | "Sent" | "Failed";
  gateway: string;
}

export interface SmsTarget {
  recipientName: string;
  recipientType: CallContactType;
  phoneNumber: string;
  subtitle?: string;
}

export type TenantFacilityType =
  | "Hospital"
  | "Diagnostic Center"
  | "Clinic"
  | "Integrated Healthcare Network";

export type SubscriptionPlan =
  | "Clinic Starter"
  | "Diagnostic Pro"
  | "Hospital Enterprise";

export interface TenantOrganization {
  id: string;
  name: string;
  slug: string;
  facilityType: TenantFacilityType;
  plan: SubscriptionPlan;
  status: "Active" | "Trial" | "Suspended";
  adminName: string;
  adminEmail: string;
  phone: string;
  city: string;
  address: string;
  bedCapacity: number;
  activeUsers: number;
  monthlyFee: number;
  enabledModules: string[];
  createdAt: string;
}
