"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import {
  ActiveCallSession,
  Appointment,
  AppointmentStatus,
  Bed,
  CallContactType,
  CallLogEntry,
  ClinicBranch,
  DiagnosticOrder,
  DiagnosticOrderStatus,
  DiagnosticResultItem,
  DiagnosticTest,
  Doctor,
  EmergencyCase,
  InsuranceClaim,
  Invoice,
  IpdAdmission,
  LeaveRequest,
  Medicine,
  NotificationItem,
  Nurse,
  NurseRosterEntry,
  OpdVisit,
  OtSchedule,
  Patient,
  PharmacySale,
  RosterDay,
  RosterShiftType,
  SmsGatewayConfig,
  SmsLogEntry,
  SmsTarget,
  StaffMember,
  SubscriptionPlan,
  TenantFacilityType,
  TenantOrganization,
  UserAccount,
  UserRole,
  VoipConfig,
} from "@/types/erp";
import { INITIAL_TENANTS, PLAN_CATALOG } from "@/data/tenants";
import {
  DIAGNOSTIC_CATALOG,
  INITIAL_APPOINTMENTS,
  INITIAL_BEDS,
  INITIAL_CLINICS,
  INITIAL_DIAGNOSTIC_ORDERS,
  INITIAL_DOCTORS,
  INITIAL_EMERGENCY_CASES,
  INITIAL_INSURANCE_CLAIMS,
  INITIAL_INVOICES,
  INITIAL_IPD_ADMISSIONS,
  INITIAL_LEAVE_REQUESTS,
  INITIAL_MEDICINES,
  INITIAL_NOTIFICATIONS,
  INITIAL_NURSES,
  INITIAL_NURSE_ROSTER,
  INITIAL_OPD_VISITS,
  INITIAL_OT_SCHEDULES,
  INITIAL_PATIENTS,
  INITIAL_PHARMACY_SALES,
  INITIAL_STAFF,
  INITIAL_USERS,
} from "@/data/mockData";
import { generateId } from "@/lib/utils";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: "success" | "info" | "warning" | "error";
}

export interface HospitalSettings {
  hospitalName: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  taxRate: number;
  currency: string;
  accreditation: string;
  labDirector: string;
  enableAutoSms: boolean;
  enableCriticalLabAlerts: boolean;
}

interface ErpContextValue {
  // Multi-Tenant SaaS State
  tenants: TenantOrganization[];
  activeTenant: TenantOrganization;
  switchTenant: (tenantId: string) => void;
  registerTenantOrganization: (payload: {
    name: string;
    slug: string;
    facilityType: TenantFacilityType;
    plan: SubscriptionPlan;
    adminName: string;
    adminEmail: string;
    phone: string;
    city: string;
    address: string;
    bedCapacity?: number;
  }) => TenantOrganization;
  updateTenantStatus: (tenantId: string, status: TenantOrganization["status"]) => void;
  upgradeTenantPlan: (tenantId: string, plan: SubscriptionPlan) => void;

  // Auth & RBAC
  currentUser: UserAccount;
  isAuthenticated: boolean;
  loginAsRole: (role: UserRole, email?: string) => void;
  logout: () => void;
  users: UserAccount[];
  addUser: (user: Omit<UserAccount, "id" | "lastLogin" | "avatarInitials">) => void;

  // Entities
  patients: Patient[];
  addPatient: (patient: Omit<Patient, "id" | "registeredDate" | "lastVisit" | "outstandingBalance">) => Patient;
  doctors: Doctor[];
  addDoctor: (doc: Omit<Doctor, "id" | "assignedPatients" | "rating" | "completedConsultations">) => void;
  nurses: Nurse[];
  addNurse: (nurse: Omit<Nurse, "id">) => Nurse;
  updateNurseStatus: (id: string, status: Nurse["status"]) => void;
  nurseRoster: NurseRosterEntry[];
  assignNurseShift: (nurseId: string, day: RosterDay, shift: RosterShiftType, ward: string) => void;
  autoBalanceNurseRoster: () => void;
  appointments: Appointment[];
  addAppointment: (apt: Omit<Appointment, "id">) => void;
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  opdVisits: OpdVisit[];
  addOpdVisit: (visit: Omit<OpdVisit, "id">) => void;
  beds: Bed[];
  ipdAdmissions: IpdAdmission[];
  admitPatient: (data: {
    patientId: string;
    bedId: string;
    admittingDoctor: string;
    diagnosis: string;
    condition: IpdAdmission["condition"];
    expectedDischarge?: string;
    admissionVitals?: IpdAdmission["admissionVitals"];
  }) => void;
  dischargePatient: (admissionId: string) => void;
  emergencyCases: EmergencyCase[];
  addEmergencyCase: (er: Omit<EmergencyCase, "id" | "arrivalTime">) => void;
  updateEmergencyStatus: (id: string, status: EmergencyCase["status"]) => void;
  otSchedules: OtSchedule[];
  addOtSchedule: (ot: Omit<OtSchedule, "id">) => void;
  updateOtStatus: (id: string, status: OtSchedule["status"]) => void;

  // Diagnostics
  testCatalog: DiagnosticTest[];
  addDiagnosticTest: (test: Omit<DiagnosticTest, "id">) => void;
  diagnosticOrders: DiagnosticOrder[];
  createDiagnosticOrder: (order: {
    patientId: string;
    referringDoctor: string;
    testIds: string[];
    priority: DiagnosticOrder["priority"];
  }) => DiagnosticOrder;
  advanceDiagnosticOrder: (orderId: string, nextStatus: DiagnosticOrderStatus, meta?: Partial<DiagnosticOrder>) => void;
  saveDiagnosticResults: (orderId: string, results: DiagnosticResultItem[], remarks?: string) => void;

  // Pharmacy
  medicines: Medicine[];
  addMedicine: (med: Omit<Medicine, "id">) => void;
  pharmacySales: PharmacySale[];
  recordPharmacySale: (sale: {
    patientName: string;
    patientId?: string;
    items: { medicineId: string; qty: number }[];
    discount: number;
    paymentMethod: PharmacySale["paymentMethod"];
  }) => void;

  // Clinics & Billing & HR
  clinics: ClinicBranch[];
  addClinic: (clinic: Omit<ClinicBranch, "id" | "dailyPatients" | "monthlyRevenue" | "diagnosticReferrals">) => void;
  invoices: Invoice[];
  createInvoice: (inv: Omit<Invoice, "id" | "invoiceNo">) => void;
  recordInvoicePayment: (invoiceId: string, amount: number, method: string) => void;
  insuranceClaims: InsuranceClaim[];
  updateInsuranceClaimStatus: (id: string, status: InsuranceClaim["status"], approvedAmount?: number) => void;
  staff: StaffMember[];
  leaveRequests: LeaveRequest[];
  updateLeaveStatus: (id: string, status: LeaveRequest["status"]) => void;

  // VoIP / IP-PBX Calling System
  voipConfig: VoipConfig;
  updateVoipConfig: (next: Partial<VoipConfig>) => void;
  activeCall: ActiveCallSession | null;
  callLogs: CallLogEntry[];
  initiateCall: (target: {
    calleeName: string;
    calleeType: CallContactType;
    phoneNumber: string;
    calleeSubtitle?: string;
  }) => void;
  toggleCallMute: () => void;
  toggleCallHold: () => void;
  toggleCallSpeaker: () => void;
  endActiveCall: () => void;

  // SMS System
  smsConfig: SmsGatewayConfig;
  updateSmsConfig: (next: Partial<SmsGatewayConfig>) => void;
  smsLogs: SmsLogEntry[];
  smsModalTarget: SmsTarget | null;
  openSmsModal: (target: SmsTarget) => void;
  closeSmsModal: () => void;
  sendSms: (payload: {
    recipientName: string;
    recipientType: CallContactType;
    phoneNumber: string;
    message: string;
    templateName?: string;
  }) => void;
  sendBulkSms: (payload: {
    recipients: { name: string; type: CallContactType; phone: string }[];
    message: string;
    templateName?: string;
  }) => void;

  // Notifications & Settings & Toasts
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  settings: HospitalSettings;
  updateSettings: (next: Partial<HospitalSettings>) => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
}

const ErpContext = createContext<ErpContextValue | null>(null);

export function ErpProvider({ children }: { children: React.ReactNode }) {
  const [tenants, setTenants] = useState<TenantOrganization[]>(INITIAL_TENANTS);
  const [activeTenantId, setActiveTenantId] = useState<string>(INITIAL_TENANTS[0].id);
  const activeTenant = tenants.find((t) => t.id === activeTenantId) || tenants[0];

  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<UserAccount>(INITIAL_USERS[0]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);

  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [doctors, setDoctors] = useState<Doctor[]>(INITIAL_DOCTORS);
  const [nurses, setNurses] = useState<Nurse[]>(INITIAL_NURSES);
  const [nurseRoster, setNurseRoster] = useState<NurseRosterEntry[]>(INITIAL_NURSE_ROSTER);
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [opdVisits, setOpdVisits] = useState<OpdVisit[]>(INITIAL_OPD_VISITS);
  const [beds, setBeds] = useState<Bed[]>(INITIAL_BEDS);
  const [ipdAdmissions, setIpdAdmissions] = useState<IpdAdmission[]>(INITIAL_IPD_ADMISSIONS);
  const [emergencyCases, setEmergencyCases] = useState<EmergencyCase[]>(INITIAL_EMERGENCY_CASES);
  const [otSchedules, setOtSchedules] = useState<OtSchedule[]>(INITIAL_OT_SCHEDULES);

  const [testCatalog, setTestCatalog] = useState<DiagnosticTest[]>(DIAGNOSTIC_CATALOG);
  const [diagnosticOrders, setDiagnosticOrders] = useState<DiagnosticOrder[]>(INITIAL_DIAGNOSTIC_ORDERS);

  const [medicines, setMedicines] = useState<Medicine[]>(INITIAL_MEDICINES);
  const [pharmacySales, setPharmacySales] = useState<PharmacySale[]>(INITIAL_PHARMACY_SALES);

  const [clinics, setClinics] = useState<ClinicBranch[]>(INITIAL_CLINICS);
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [insuranceClaims, setInsuranceClaims] = useState<InsuranceClaim[]>(INITIAL_INSURANCE_CLAIMS);
  const [staff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(INITIAL_LEAVE_REQUESTS);

  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [voipConfig, setVoipConfig] = useState<VoipConfig>({
    serverIp: "",
    port: "8089",
    protocol: "HTTP Click-to-Call",
    callerExtension: "1001",
    apiEndpointPath: "/api/v1/call",
    enabled: false,
  });
  const [activeCall, setActiveCall] = useState<ActiveCallSession | null>(null);
  const [smsConfig, setSmsConfig] = useState<SmsGatewayConfig>({
    provider: "Custom HTTP Gateway",
    apiUrl: "",
    apiKey: "",
    senderId: "MedCoreERP",
    enabled: false,
  });
  const [smsModalTarget, setSmsModalTarget] = useState<SmsTarget | null>(null);
  const [smsLogs, setSmsLogs] = useState<SmsLogEntry[]>([
    {
      id: "SMS-401",
      recipientName: "Sophia Martinez",
      recipientType: "Patient",
      phoneNumber: "+1 (555) 391-4420",
      message: "Dear Sophia Martinez, reminder: your appointment with Dr. Aisha Rahman is scheduled for today at 11:15 AM at Downtown Medical Clinic.",
      templateName: "Appointment Reminder",
      sentBy: "Hannah Brooks",
      timestamp: "Today, 08:30 AM",
      status: "Delivered",
      gateway: "MedCoreERP (Sim)",
    },
    {
      id: "SMS-402",
      recipientName: "Arthur Pendelton",
      recipientType: "Patient",
      phoneNumber: "+1 (555) 234-8891",
      message: "Dear Arthur Pendelton, your Diagnostic Report (LAB-2026-8841) is approved and ready for collection at Central Diagnostic Hub.",
      templateName: "Lab Report Ready",
      sentBy: "Dr. Priya Nair",
      timestamp: "Today, 09:45 AM",
      status: "Delivered",
      gateway: "MedCoreERP (Sim)",
    },
    {
      id: "SMS-403",
      recipientName: "Sarah Jenkins, RN",
      recipientType: "Nurse",
      phoneNumber: "+1 (555) 201-1101",
      message: "Hi Sarah Jenkins, RN, your Morning Shift (07:00–15:00) in ICU Ward A has been confirmed on the weekly nursing roster.",
      templateName: "Duty Shift Alert",
      sentBy: "Marcus Sterling",
      timestamp: "Today, 07:00 AM",
      status: "Delivered",
      gateway: "MedCoreERP (Sim)",
    },
  ]);
  const [callLogs, setCallLogs] = useState<CallLogEntry[]>([
    {
      id: "CALL-901",
      calleeName: "Dr. Julian Thorne",
      calleeType: "Doctor",
      phoneNumber: "+1 (555) 100-2001",
      callerName: "Dr. Eleanor Vance",
      timestamp: "Today, 09:42 AM",
      durationSeconds: 184,
      status: "Completed",
      pbxServer: "Local PBX (Sim)",
    },
    {
      id: "CALL-902",
      calleeName: "Sarah Jenkins, RN",
      calleeType: "Nurse",
      phoneNumber: "+1 (555) 201-1101",
      callerName: "Dr. Eleanor Vance",
      timestamp: "Today, 10:15 AM",
      durationSeconds: 67,
      status: "Completed",
      pbxServer: "Local PBX (Sim)",
    },
    {
      id: "CALL-903",
      calleeName: "Arthur Pendelton",
      calleeType: "Patient",
      phoneNumber: "+1 (555) 234-8891",
      callerName: "Hannah Brooks",
      timestamp: "Today, 11:05 AM",
      durationSeconds: 0,
      status: "Missed",
      pbxServer: "Local PBX (Sim)",
    },
  ]);
  const [settings, setSettings] = useState<HospitalSettings>({
    hospitalName: "MedCore Enterprise Healthcare",
    tagline: "Integrated Hospital, Diagnostic Center & Multi-Clinic ERP",
    email: "admin@medcore.health",
    phone: "+1 (800) 555-0199",
    address: "500 Medical Center Blvd, Boston, MA 02115",
    taxRate: 5,
    currency: "USD",
    accreditation: "JCI & CAP Accredited Clinical Facility",
    labDirector: "Dr. Priya Nair, MD, FCAP",
    enableAutoSms: true,
    enableCriticalLabAlerts: true,
  });

  const pushToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = generateId("TST");
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const switchTenant = useCallback(
    (tenantId: string) => {
      const target = tenants.find((t) => t.id === tenantId);
      if (!target) return;
      setActiveTenantId(target.id);
      setSettings((prev) => ({
        ...prev,
        hospitalName: target.name,
        address: target.address,
        phone: target.phone,
        email: target.adminEmail,
      }));
      pushToast({
        title: `Switched Workspace`,
        description: `${target.name} (${target.plan})`,
        type: "info",
      });
    },
    [tenants, pushToast]
  );

  const registerTenantOrganization = useCallback(
    (payload: {
      name: string;
      slug: string;
      facilityType: TenantFacilityType;
      plan: SubscriptionPlan;
      adminName: string;
      adminEmail: string;
      phone: string;
      city: string;
      address: string;
      bedCapacity?: number;
    }) => {
      const planCfg = PLAN_CATALOG[payload.plan];
      const newTenant: TenantOrganization = {
        id: `TNT-${Math.floor(1004 + Math.random() * 8900)}`,
        name: payload.name.trim(),
        slug: payload.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-") || "clinic",
        facilityType: payload.facilityType,
        plan: payload.plan,
        status: "Trial",
        adminName: payload.adminName.trim(),
        adminEmail: payload.adminEmail.trim(),
        phone: payload.phone.trim(),
        city: payload.city.trim(),
        address: payload.address.trim(),
        bedCapacity: payload.bedCapacity || 0,
        activeUsers: 1,
        monthlyFee: planCfg.price,
        enabledModules: planCfg.modules,
        createdAt: new Date().toISOString().slice(0, 10),
      };

      const initials = payload.adminName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

      const adminUser: UserAccount = {
        id: generateId("USR"),
        name: payload.adminName.trim(),
        email: payload.adminEmail.trim(),
        role: "Hospital Admin",
        department: "Administration",
        branch: payload.name.trim(),
        status: "Active",
        lastLogin: "Just now",
        avatarInitials: initials || "AD",
      };

      setTenants((prev) => [newTenant, ...prev]);
      setActiveTenantId(newTenant.id);
      setUsers((prev) => [adminUser, ...prev]);
      setCurrentUser(adminUser);
      setIsAuthenticated(true);
      setSettings((prev) => ({
        ...prev,
        hospitalName: newTenant.name,
        address: newTenant.address,
        phone: newTenant.phone,
        email: newTenant.adminEmail,
      }));
      pushToast({
        title: `Workspace Provisioned!`,
        description: `${newTenant.name} (${newTenant.slug}.medcore.health) is now live.`,
        type: "success",
      });
      return newTenant;
    },
    [pushToast]
  );

  const updateTenantStatus = useCallback(
    (tenantId: string, status: TenantOrganization["status"]) => {
      setTenants((prev) => prev.map((t) => (t.id === tenantId ? { ...t, status } : t)));
      pushToast({ title: `Tenant Status Updated`, description: `Organization marked ${status}`, type: "info" });
    },
    [pushToast]
  );

  const upgradeTenantPlan = useCallback(
    (tenantId: string, plan: SubscriptionPlan) => {
      const planCfg = PLAN_CATALOG[plan];
      setTenants((prev) =>
        prev.map((t) =>
          t.id === tenantId
            ? { ...t, plan, monthlyFee: planCfg.price, enabledModules: planCfg.modules, status: "Active" }
            : t
        )
      );
      pushToast({
        title: `Subscription Updated`,
        description: `Upgraded tenant to ${plan} ($${planCfg.price}/mo)`,
        type: "success",
      });
    },
    [pushToast]
  );

  const loginAsRole = useCallback(
    (role: UserRole, email?: string) => {
      const match =
        users.find((u) => u.role === role) ||
        users.find((u) => email && u.email.toLowerCase() === email.toLowerCase()) ||
        users[0];
      setCurrentUser(match);
      setIsAuthenticated(true);
      pushToast({
        title: `Signed in as ${match.role}`,
        description: `Welcome back, ${match.name}`,
        type: "success",
      });
    },
    [users, pushToast]
  );

  const logout = useCallback(() => {
    setIsAuthenticated(false);
  }, []);

  const addUser = useCallback(
    (user: Omit<UserAccount, "id" | "lastLogin" | "avatarInitials">) => {
      const initials = user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
      setUsers((prev) => [
        {
          ...user,
          id: generateId("USR"),
          lastLogin: "Never",
          avatarInitials: initials,
        },
        ...prev,
      ]);
      pushToast({ title: "User account created", description: `${user.name} (${user.role})`, type: "success" });
    },
    [pushToast]
  );

  const addPatient = useCallback(
    (data: Omit<Patient, "id" | "registeredDate" | "lastVisit" | "outstandingBalance">) => {
      const today = new Date().toISOString().slice(0, 10);
      const newPatient: Patient = {
        ...data,
        id: `PT-2026-${String(patients.length + 1).padStart(3, "0")}`,
        registeredDate: today,
        lastVisit: today,
        outstandingBalance: 0,
      };
      setPatients((prev) => [newPatient, ...prev]);
      pushToast({
        title: "Patient Registered",
        description: `${newPatient.fullName} assigned ID ${newPatient.id}`,
        type: "success",
      });
      return newPatient;
    },
    [patients.length, pushToast]
  );

  const addDoctor = useCallback(
    (doc: Omit<Doctor, "id" | "assignedPatients" | "rating" | "completedConsultations">) => {
      const newDoc: Doctor = {
        ...doc,
        id: generateId("DOC"),
        assignedPatients: 0,
        rating: 5.0,
        completedConsultations: 0,
      };
      setDoctors((prev) => [newDoc, ...prev]);
      pushToast({ title: "Doctor Added", description: `${newDoc.name} joined ${newDoc.department}`, type: "success" });
    },
    [pushToast]
  );

  const addNurse = useCallback(
    (nurse: Omit<Nurse, "id">) => {
      const id = `NRS-${String(nurses.length + 1).padStart(2, "0")}`;
      const created: Nurse = { ...nurse, id };
      setNurses((prev) => [created, ...prev]);

      // Seed default 7-day weekly roster for the newly added nurse
      const days: RosterDay[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const defaultEntries: NurseRosterEntry[] = days.map((day, idx) => ({
        id: generateId("RST"),
        nurseId: id,
        day,
        shift: idx >= 5 ? "Off" : nurse.shift,
        ward: nurse.ward,
      }));
      setNurseRoster((prev) => [...defaultEntries, ...prev]);

      pushToast({
        title: "Nurse Registered & Rostered",
        description: `${created.name} (${id}) assigned to ${created.ward}`,
        type: "success",
      });
      return created;
    },
    [nurses.length, pushToast]
  );

  const updateNurseStatus = useCallback(
    (id: string, status: Nurse["status"]) => {
      setNurses((prev) => prev.map((n) => (n.id === id ? { ...n, status } : n)));
      pushToast({ title: "Nurse Status Updated", description: `Status set to ${status}`, type: "info" });
    },
    [pushToast]
  );

  const assignNurseShift = useCallback(
    (nurseId: string, day: RosterDay, shift: RosterShiftType, ward: string) => {
      setNurseRoster((prev) => {
        const exists = prev.some((r) => r.nurseId === nurseId && r.day === day);
        if (exists) {
          return prev.map((r) =>
            r.nurseId === nurseId && r.day === day ? { ...r, shift, ward } : r
          );
        }
        return [...prev, { id: generateId("RST"), nurseId, day, shift, ward }];
      });
      pushToast({
        title: "Roster Shift Updated",
        description: `${day} shift updated to ${shift} (${ward})`,
        type: "success",
      });
    },
    [pushToast]
  );

  const autoBalanceNurseRoster = useCallback(() => {
    const days: RosterDay[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const shifts: RosterShiftType[] = ["Morning", "Evening", "Night"];
    const nextRoster: NurseRosterEntry[] = [];

    nurses.forEach((nurse, nIdx) => {
      const offDay1 = (nIdx * 2) % 7;
      const offDay2 = (nIdx * 2 + 1) % 7;
      days.forEach((day, dIdx) => {
        const isOff = dIdx === offDay1 || dIdx === offDay2 || nurse.status === "On Leave";
        const shift: RosterShiftType = isOff
          ? "Off"
          : shifts[(nIdx + Math.floor(dIdx / 3)) % shifts.length];
        nextRoster.push({
          id: `RST-AUTO-${nurse.id}-${day}`,
          nurseId: nurse.id,
          day,
          shift,
          ward: nurse.ward,
        });
      });
    });

    setNurseRoster(nextRoster);
    pushToast({
      title: "Weekly Roster Auto-Balanced",
      description: `Balanced Morning, Evening & Night shifts across ${nurses.length} nurses with 2 rest days each.`,
      type: "success",
    });
  }, [nurses, pushToast]);

  const addAppointment = useCallback(
    (apt: Omit<Appointment, "id">) => {
      const created: Appointment = { ...apt, id: generateId("APT") };
      setAppointments((prev) => [created, ...prev]);
      pushToast({
        title: "Appointment Booked",
        description: `${created.patientName} with ${created.doctorName} on ${created.date} at ${created.time}`,
        type: "success",
      });
    },
    [pushToast]
  );

  const updateAppointmentStatus = useCallback(
    (id: string, status: AppointmentStatus) => {
      setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
      pushToast({ title: "Appointment Updated", description: `Status changed to ${status}`, type: "info" });
    },
    [pushToast]
  );

  const addOpdVisit = useCallback(
    (visit: Omit<OpdVisit, "id">) => {
      setOpdVisits((prev) => [{ ...visit, id: generateId("OPD") }, ...prev]);
      pushToast({ title: "OPD Consultation Saved", description: `${visit.patientName} (${visit.tokenNo})`, type: "success" });
    },
    [pushToast]
  );

  const admitPatient = useCallback(
    (data: {
      patientId: string;
      bedId: string;
      admittingDoctor: string;
      diagnosis: string;
      condition: IpdAdmission["condition"];
      expectedDischarge?: string;
      admissionVitals?: IpdAdmission["admissionVitals"];
    }) => {
      const patient = patients.find((p) => p.id === data.patientId);
      const bed = beds.find((b) => b.id === data.bedId);
      if (!patient || !bed) return;
      const today = new Date().toISOString().slice(0, 10);

      const vitalsSummary = data.admissionVitals
        ? `BP ${data.admissionVitals.bp}, Pulse ${data.admissionVitals.pulse}, SpO2 ${data.admissionVitals.spo2}, Weight ${data.admissionVitals.weight}${
            data.admissionVitals.isPregnant && data.admissionVitals.fetalHeartRate
              ? `, Fetal HR ${data.admissionVitals.fetalHeartRate}`
              : ""
          }`
        : "";

      const newAdmission: IpdAdmission = {
        id: generateId("IPD"),
        patientId: patient.id,
        patientName: patient.fullName,
        bedId: bed.id,
        bedNumber: bed.bedNumber,
        wardName: bed.wardName,
        admittingDoctor: data.admittingDoctor,
        admissionDate: today,
        expectedDischarge: data.expectedDischarge,
        diagnosis: data.diagnosis,
        condition: data.condition,
        status: "Admitted",
        admissionVitals: data.admissionVitals,
        dailyNotes: [
          {
            date: `${today} 09:00`,
            author: data.admittingDoctor,
            note: `Initial inpatient admission for ${data.diagnosis}.${vitalsSummary ? ` Admission Vitals: ${vitalsSummary}.` : ""}`,
          },
        ],
        nursingRecords: vitalsSummary
          ? [
              {
                time: "Admission",
                nurse: "Admission Triage RN",
                vitals: vitalsSummary,
                medicationGiven: "Initial admission vitals recorded",
              },
            ]
          : [],
      };

      setIpdAdmissions((prev) => [newAdmission, ...prev]);
      setBeds((prev) =>
        prev.map((b) =>
          b.id === bed.id
            ? {
                ...b,
                status: "Occupied",
                patientId: patient.id,
                patientName: patient.fullName,
                admittedDate: today,
                attendingDoctor: data.admittingDoctor,
              }
            : b
        )
      );
      setPatients((prev) =>
        prev.map((p) => (p.id === patient.id ? { ...p, status: data.condition === "Critical" ? "Critical" : "Admitted" } : p))
      );
      pushToast({
        title: "Patient Admitted",
        description: `${patient.fullName} allocated to ${bed.bedNumber} (${bed.wardName})`,
        type: "success",
      });
    },
    [patients, beds, pushToast]
  );

  const dischargePatient = useCallback(
    (admissionId: string) => {
      const adm = ipdAdmissions.find((a) => a.id === admissionId);
      if (!adm) return;
      setIpdAdmissions((prev) => prev.map((a) => (a.id === admissionId ? { ...a, status: "Discharged" } : a)));
      setBeds((prev) =>
        prev.map((b) =>
          b.id === adm.bedId
            ? { ...b, status: "Available", patientId: undefined, patientName: undefined, admittedDate: undefined, attendingDoctor: undefined }
            : b
        )
      );
      setPatients((prev) => prev.map((p) => (p.id === adm.patientId ? { ...p, status: "Discharged" } : p)));
      pushToast({ title: "Patient Discharged", description: `${adm.patientName} discharged and bed ${adm.bedNumber} released.`, type: "info" });
    },
    [ipdAdmissions, pushToast]
  );

  const addDiagnosticTest = useCallback(
    (test: Omit<DiagnosticTest, "id">) => {
      setTestCatalog((prev) => [{ ...test, id: generateId("TST") }, ...prev]);
      pushToast({ title: "Test Added to Catalog", description: `${test.name} ($${test.price})`, type: "success" });
    },
    [pushToast]
  );

  const createDiagnosticOrder = useCallback(
    (data: { patientId: string; referringDoctor: string; testIds: string[]; priority: DiagnosticOrder["priority"] }) => {
      const patient = patients.find((p) => p.id === data.patientId) || patients[0];
      const selectedTests = testCatalog.filter((t) => data.testIds.includes(t.id));
      const totalAmount = selectedTests.reduce((sum, t) => sum + t.price, 0);
      const num = Math.floor(8850 + Math.random() * 1000);
      const results: DiagnosticResultItem[] = selectedTests.flatMap((t) =>
        t.parameters.map((p) => ({
          parameterName: p.name,
          observedValue: "",
          unit: p.unit,
          referenceRange: p.referenceRange,
          flag: "Normal",
        }))
      );

      const newOrder: DiagnosticOrder = {
        id: generateId("DGO"),
        orderNumber: `LAB-2026-${num}`,
        patientId: patient.id,
        patientName: patient.fullName,
        patientAge: patient.age,
        patientGender: patient.gender,
        referringDoctor: data.referringDoctor,
        orderDate: new Date().toISOString().slice(0, 10),
        testIds: selectedTests.map((t) => t.id),
        testNames: selectedTests.map((t) => t.name),
        category: selectedTests[0]?.category || "Hematology",
        sampleBarcode: `SMP-${num}-X`,
        sampleType: selectedTests[0]?.sampleType || "Blood Specimen",
        status: "Ordered",
        paymentStatus: "Paid",
        totalAmount,
        priority: data.priority,
        results,
      };

      setDiagnosticOrders((prev) => [newOrder, ...prev]);

      // Also generate diagnostic invoice automatically
      const tax = Number((totalAmount * (settings.taxRate / 100)).toFixed(2));
      setInvoices((prev) => [
        {
          id: generateId("INV"),
          invoiceNo: `INV-2026-${num}`,
          patientId: patient.id,
          patientName: patient.fullName,
          department: "Diagnostic",
          date: newOrder.orderDate,
          dueDate: newOrder.orderDate,
          items: selectedTests.map((t) => ({ description: t.name, qty: 1, unitPrice: t.price, total: t.price })),
          subtotal: totalAmount,
          discount: 0,
          tax,
          totalAmount: totalAmount + tax,
          paidAmount: totalAmount + tax,
          status: "Paid",
          paymentMethod: "Card",
        },
        ...prev,
      ]);

      pushToast({
        title: "Diagnostic Order Created",
        description: `${newOrder.orderNumber} (${selectedTests.length} tests) & invoice generated.`,
        type: "success",
      });
      return newOrder;
    },
    [patients, testCatalog, settings.taxRate, pushToast]
  );

  const advanceDiagnosticOrder = useCallback(
    (orderId: string, nextStatus: DiagnosticOrderStatus, meta?: Partial<DiagnosticOrder>) => {
      setDiagnosticOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, ...meta, status: nextStatus } : o))
      );
      pushToast({
        title: "Diagnostic Workflow Updated",
        description: `Order moved to "${nextStatus}"`,
        type: "success",
      });
    },
    [pushToast]
  );

  const saveDiagnosticResults = useCallback(
    (orderId: string, results: DiagnosticResultItem[], remarks?: string) => {
      setDiagnosticOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                results,
                pathologistRemarks: remarks ?? o.pathologistRemarks,
                status: o.status === "In Lab Processing" || o.status === "Sample Collected" ? "Results Entered" : o.status,
              }
            : o
        )
      );
      pushToast({ title: "Lab Results Saved", description: "Observed values and abnormal flags recorded.", type: "success" });
    },
    [pushToast]
  );

  const addMedicine = useCallback(
    (med: Omit<Medicine, "id">) => {
      setMedicines((prev) => [{ ...med, id: generateId("MED") }, ...prev]);
      pushToast({ title: "Medicine Added", description: `${med.name} added to pharmacy inventory.`, type: "success" });
    },
    [pushToast]
  );

  const recordPharmacySale = useCallback(
    (sale: {
      patientName: string;
      patientId?: string;
      items: { medicineId: string; qty: number }[];
      discount: number;
      paymentMethod: PharmacySale["paymentMethod"];
    }) => {
      const lineItems = sale.items
        .map((i) => {
          const med = medicines.find((m) => m.id === i.medicineId);
          if (!med) return null;
          return {
            medicineId: med.id,
            medicineName: med.name,
            qty: i.qty,
            unitPrice: med.sellingPrice,
            total: Number((med.sellingPrice * i.qty).toFixed(2)),
          };
        })
        .filter(Boolean) as { medicineId: string; medicineName: string; qty: number; unitPrice: number; total: number }[];

      const subtotal = lineItems.reduce((s, x) => s + x.total, 0);
      const tax = Number(((subtotal - sale.discount) * 0.05).toFixed(2));
      const grandTotal = Number((subtotal - sale.discount + tax).toFixed(2));

      const created: PharmacySale = {
        id: generateId("PS"),
        invoiceNo: `PHM-2026-${Math.floor(3100 + Math.random() * 900)}`,
        patientName: sale.patientName || "Walk-in Customer",
        patientId: sale.patientId,
        date: new Date().toISOString().slice(0, 10),
        items: lineItems.map(({ medicineName, qty, unitPrice, total }) => ({ medicineName, qty, unitPrice, total })),
        subtotal,
        discount: sale.discount,
        tax,
        grandTotal,
        paymentMethod: sale.paymentMethod,
        pharmacist: currentUser.name,
      };

      setPharmacySales((prev) => [created, ...prev]);
      setMedicines((prev) =>
        prev.map((m) => {
          const sold = lineItems.find((li) => li.medicineId === m.id);
          return sold ? { ...m, stockQty: Math.max(0, m.stockQty - sold.qty) } : m;
        })
      );
      pushToast({
        title: "Medicine Dispensed",
        description: `Invoice ${created.invoiceNo} — $${grandTotal.toFixed(2)}`,
        type: "success",
      });
    },
    [medicines, currentUser.name, pushToast]
  );

  const addClinic = useCallback(
    (clinic: Omit<ClinicBranch, "id" | "dailyPatients" | "monthlyRevenue" | "diagnosticReferrals">) => {
      setClinics((prev) => [
        { ...clinic, id: generateId("CLN"), dailyPatients: 0, monthlyRevenue: 0, diagnosticReferrals: 0 },
        ...prev,
      ]);
      pushToast({ title: "Clinic Branch Registered", description: `${clinic.name} (${clinic.code})`, type: "success" });
    },
    [pushToast]
  );

  const createInvoice = useCallback(
    (inv: Omit<Invoice, "id" | "invoiceNo">) => {
      const invoiceNo = `INV-2026-${Math.floor(9920 + Math.random() * 900)}`;
      setInvoices((prev) => [{ ...inv, id: generateId("INV"), invoiceNo }, ...prev]);
      pushToast({ title: "Invoice Generated", description: `${invoiceNo} for ${inv.patientName}`, type: "success" });
    },
    [pushToast]
  );

  const recordInvoicePayment = useCallback(
    (invoiceId: string, amount: number, method: string) => {
      setInvoices((prev) =>
        prev.map((inv) => {
          if (inv.id !== invoiceId) return inv;
          const newPaid = Math.min(inv.totalAmount, Number((inv.paidAmount + amount).toFixed(2)));
          return {
            ...inv,
            paidAmount: newPaid,
            paymentMethod: method,
            status: newPaid >= inv.totalAmount ? "Paid" : "Partial",
          };
        })
      );
      pushToast({ title: "Payment Recorded", description: `$${amount.toFixed(2)} collected via ${method}`, type: "success" });
    },
    [pushToast]
  );

  const updateLeaveStatus = useCallback(
    (id: string, status: LeaveRequest["status"]) => {
      setLeaveRequests((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
      pushToast({ title: `Leave Request ${status}`, type: status === "Approved" ? "success" : "warning" });
    },
    [pushToast]
  );

  const addEmergencyCase = useCallback(
    (er: Omit<EmergencyCase, "id" | "arrivalTime">) => {
      const arrivalTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setEmergencyCases((prev) => [{ ...er, id: generateId("ER"), arrivalTime }, ...prev]);
      pushToast({
        title: "Emergency Case Logged",
        description: `${er.patientName} assigned to ${er.bay} (${er.triageLevel})`,
        type: er.triageLevel.includes("Red") ? "error" : "warning",
      });
    },
    [pushToast]
  );

  const updateEmergencyStatus = useCallback(
    (id: string, status: EmergencyCase["status"]) => {
      setEmergencyCases((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      pushToast({ title: "ER Case Updated", description: `Status changed to ${status}`, type: "info" });
    },
    [pushToast]
  );

  const addOtSchedule = useCallback(
    (ot: Omit<OtSchedule, "id">) => {
      setOtSchedules((prev) => [{ ...ot, id: generateId("OT") }, ...prev]);
      pushToast({
        title: "Surgery Scheduled",
        description: `${ot.procedure} in ${ot.otRoom} on ${ot.date}`,
        type: "success",
      });
    },
    [pushToast]
  );

  const updateOtStatus = useCallback(
    (id: string, status: OtSchedule["status"]) => {
      setOtSchedules((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
      pushToast({ title: "OT Status Updated", description: `Procedure marked ${status}`, type: "info" });
    },
    [pushToast]
  );

  const updateInsuranceClaimStatus = useCallback(
    (id: string, status: InsuranceClaim["status"], approvedAmount?: number) => {
      setInsuranceClaims((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                status,
                approvedAmount: approvedAmount !== undefined ? approvedAmount : status === "Approved" || status === "Settled" ? c.claimAmount : c.approvedAmount,
              }
            : c
        )
      );
      pushToast({ title: `Insurance Claim ${status}`, type: status === "Rejected" ? "warning" : "success" });
    },
    [pushToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const updateSettings = useCallback(
    (next: Partial<HospitalSettings>) => {
      setSettings((prev) => ({ ...prev, ...next }));
      pushToast({ title: "Hospital Settings Saved", description: "Configuration updated across all modules.", type: "success" });
    },
    [pushToast]
  );

  const updateVoipConfig = useCallback(
    (next: Partial<VoipConfig>) => {
      setVoipConfig((prev) => ({ ...prev, ...next }));
      pushToast({
        title: "VoIP / IP-PBX Settings Updated",
        description: next.serverIp ? `PBX Server IP set to ${next.serverIp}` : "Calling configuration saved.",
        type: "success",
      });
    },
    [pushToast]
  );

  const initiateCall = useCallback(
    (target: {
      calleeName: string;
      calleeType: CallContactType;
      phoneNumber: string;
      calleeSubtitle?: string;
    }) => {
      const id = generateId("CALL");
      const session: ActiveCallSession = {
        id,
        calleeName: target.calleeName,
        calleeType: target.calleeType,
        calleeSubtitle: target.calleeSubtitle,
        phoneNumber: target.phoneNumber,
        status: "Dialing",
        startedAt: Date.now(),
        muted: false,
        speaker: false,
      };
      setActiveCall(session);

      // If user configured a real IP-PBX server, dispatch click-to-call webhook
      if (voipConfig.enabled && voipConfig.serverIp.trim()) {
        const cleanIp = voipConfig.serverIp.trim().replace(/^https?:\/\//, "");
        const url = `http://${cleanIp}${voipConfig.port ? `:${voipConfig.port}` : ""}${voipConfig.apiEndpointPath || "/api/v1/call"}`;
        fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            extension: voipConfig.callerExtension,
            targetNumber: target.phoneNumber,
            calleeName: target.calleeName,
            calleeType: target.calleeType,
            protocol: voipConfig.protocol,
          }),
        }).catch(() => {
          // Non-blocking fallback to softphone UI when PBX is unreachable from browser
        });
      }

      pushToast({
        title: `Calling ${target.calleeName}`,
        description: `${target.calleeType} · ${target.phoneNumber}${
          voipConfig.serverIp ? ` via ${voipConfig.serverIp}` : ""
        }`,
        type: "info",
      });

      // Transition Dialing -> Ringing -> Connected
      setTimeout(() => {
        setActiveCall((curr) => (curr && curr.id === id && curr.status === "Dialing" ? { ...curr, status: "Ringing" } : curr));
      }, 900);

      setTimeout(() => {
        setActiveCall((curr) =>
          curr && curr.id === id && curr.status === "Ringing"
            ? { ...curr, status: "Connected", connectedAt: Date.now() }
            : curr
        );
      }, 2400);
    },
    [voipConfig, pushToast]
  );

  const toggleCallMute = useCallback(() => {
    setActiveCall((curr) => (curr ? { ...curr, muted: !curr.muted } : null));
  }, []);

  const toggleCallHold = useCallback(() => {
    setActiveCall((curr) => {
      if (!curr) return null;
      if (curr.status === "Connected") return { ...curr, status: "On Hold" };
      if (curr.status === "On Hold") return { ...curr, status: "Connected" };
      return curr;
    });
  }, []);

  const toggleCallSpeaker = useCallback(() => {
    setActiveCall((curr) => (curr ? { ...curr, speaker: !curr.speaker } : null));
  }, []);

  const endActiveCall = useCallback(() => {
    setActiveCall((curr) => {
      if (!curr) return null;
      const durationSeconds = curr.connectedAt
        ? Math.max(1, Math.floor((Date.now() - curr.connectedAt) / 1000))
        : 0;
      const logEntry: CallLogEntry = {
        id: curr.id,
        calleeName: curr.calleeName,
        calleeType: curr.calleeType,
        phoneNumber: curr.phoneNumber,
        callerName: currentUser.name,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        durationSeconds,
        status: curr.connectedAt ? "Completed" : "Cancelled",
        pbxServer: voipConfig.serverIp ? `${voipConfig.serverIp}:${voipConfig.port}` : "Local PBX (Sim)",
      };
      setCallLogs((prev) => [logEntry, ...prev]);
      return null;
    });
  }, [currentUser.name, voipConfig.serverIp, voipConfig.port]);

  const updateSmsConfig = useCallback(
    (next: Partial<SmsGatewayConfig>) => {
      setSmsConfig((prev) => ({ ...prev, ...next }));
      pushToast({
        title: "SMS Gateway Settings Saved",
        description: next.provider ? `Active provider: ${next.provider}` : "SMS configuration updated.",
        type: "success",
      });
    },
    [pushToast]
  );

  const openSmsModal = useCallback((target: SmsTarget) => {
    setSmsModalTarget(target);
  }, []);

  const closeSmsModal = useCallback(() => {
    setSmsModalTarget(null);
  }, []);

  const sendSms = useCallback(
    (payload: {
      recipientName: string;
      recipientType: CallContactType;
      phoneNumber: string;
      message: string;
      templateName?: string;
    }) => {
      if (smsConfig.enabled && smsConfig.apiUrl.trim()) {
        fetch(smsConfig.apiUrl.trim(), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(smsConfig.apiKey ? { Authorization: `Bearer ${smsConfig.apiKey}` } : {}),
          },
          body: JSON.stringify({
            senderId: smsConfig.senderId,
            to: payload.phoneNumber,
            message: payload.message,
            provider: smsConfig.provider,
          }),
        }).catch(() => {
          // Graceful fallback when gateway is offline from browser
        });
      }

      const entry: SmsLogEntry = {
        id: generateId("SMS"),
        recipientName: payload.recipientName,
        recipientType: payload.recipientType,
        phoneNumber: payload.phoneNumber,
        message: payload.message,
        templateName: payload.templateName,
        sentBy: currentUser.name,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        status: "Delivered",
        gateway: smsConfig.enabled && smsConfig.apiUrl ? smsConfig.provider : `${smsConfig.senderId} (Sim)`,
      };
      setSmsLogs((prev) => [entry, ...prev]);
      pushToast({
        title: `SMS Sent to ${payload.recipientName}`,
        description: `${payload.phoneNumber} · ${payload.message.slice(0, 56)}${payload.message.length > 56 ? "..." : ""}`,
        type: "success",
      });
    },
    [smsConfig, currentUser.name, pushToast]
  );

  const sendBulkSms = useCallback(
    (payload: {
      recipients: { name: string; type: CallContactType; phone: string }[];
      message: string;
      templateName?: string;
    }) => {
      const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const newEntries: SmsLogEntry[] = payload.recipients.map((r) => {
        const personalized = payload.message.replace(/\{name\}/gi, r.name);
        if (smsConfig.enabled && smsConfig.apiUrl.trim()) {
          fetch(smsConfig.apiUrl.trim(), {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(smsConfig.apiKey ? { Authorization: `Bearer ${smsConfig.apiKey}` } : {}),
            },
            body: JSON.stringify({
              senderId: smsConfig.senderId,
              to: r.phone,
              message: personalized,
              provider: smsConfig.provider,
            }),
          }).catch(() => {});
        }
        return {
          id: generateId("SMS"),
          recipientName: r.name,
          recipientType: r.type,
          phoneNumber: r.phone,
          message: personalized,
          templateName: payload.templateName || "Bulk Broadcast",
          sentBy: currentUser.name,
          timestamp: now,
          status: "Delivered",
          gateway: smsConfig.enabled && smsConfig.apiUrl ? smsConfig.provider : `${smsConfig.senderId} (Sim)`,
        };
      });
      setSmsLogs((prev) => [...newEntries, ...prev]);
      pushToast({
        title: `Bulk SMS Dispatched (${newEntries.length} recipients)`,
        description: `Broadcast delivered via ${smsConfig.senderId}`,
        type: "success",
      });
    },
    [smsConfig, currentUser.name, pushToast]
  );

  return (
    <ErpContext.Provider
      value={{
        tenants,
        activeTenant,
        switchTenant,
        registerTenantOrganization,
        updateTenantStatus,
        upgradeTenantPlan,
        currentUser,
        isAuthenticated,
        loginAsRole,
        logout,
        users,
        addUser,
        patients,
        addPatient,
        doctors,
        addDoctor,
        nurses,
        addNurse,
        updateNurseStatus,
        nurseRoster,
        assignNurseShift,
        autoBalanceNurseRoster,
        appointments,
        addAppointment,
        updateAppointmentStatus,
        opdVisits,
        addOpdVisit,
        beds,
        ipdAdmissions,
        admitPatient,
        dischargePatient,
        emergencyCases,
        addEmergencyCase,
        updateEmergencyStatus,
        otSchedules,
        addOtSchedule,
        updateOtStatus,
        testCatalog,
        addDiagnosticTest,
        diagnosticOrders,
        createDiagnosticOrder,
        advanceDiagnosticOrder,
        saveDiagnosticResults,
        medicines,
        addMedicine,
        pharmacySales,
        recordPharmacySale,
        clinics,
        addClinic,
        invoices,
        createInvoice,
        recordInvoicePayment,
        insuranceClaims,
        updateInsuranceClaimStatus,
        staff,
        leaveRequests,
        updateLeaveStatus,
        voipConfig,
        updateVoipConfig,
        activeCall,
        callLogs,
        initiateCall,
        toggleCallMute,
        toggleCallHold,
        toggleCallSpeaker,
        endActiveCall,
        smsConfig,
        updateSmsConfig,
        smsLogs,
        smsModalTarget,
        openSmsModal,
        closeSmsModal,
        sendSms,
        sendBulkSms,
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        settings,
        updateSettings,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </ErpContext.Provider>
  );
}

export function useErp() {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error("useErp must be used within ErpProvider");
  return ctx;
}
