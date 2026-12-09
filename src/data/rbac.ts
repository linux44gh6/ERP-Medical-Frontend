import { UserRole } from "@/types/erp";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: string;
  badge?: string;
}

export interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

export const SIDEBAR_GROUPS: NavGroup[] = [
  {
    id: "overview",
    label: "Overview",
    items: [{ id: "dashboard", label: "Dashboard", href: "/", icon: "LayoutDashboard" }],
  },
  {
    id: "clinical",
    label: "Patient & Clinical",
    items: [
      { id: "patients", label: "Patient Management", href: "/patients", icon: "Users" },
      { id: "appointments", label: "Appointment Management", href: "/appointments", icon: "CalendarClock" },
      { id: "opd", label: "OPD Management", href: "/opd", icon: "Stethoscope" },
      { id: "ipd", label: "IPD / Indoor Management", href: "/ipd", icon: "BedDouble" },
      { id: "emergency", label: "Emergency Management", href: "/emergency", icon: "Siren", badge: "3" },
      { id: "beds", label: "Bed & Ward Management", href: "/beds", icon: "Hospital" },
      { id: "ot", label: "Operation Theatre", href: "/operation-theatre", icon: "Scissors" },
    ],
  },
  {
    id: "diagnostics",
    label: "Diagnostic & Lab",
    items: [
      { id: "diagnostics", label: "Diagnostic Center", href: "/diagnostics", icon: "Microscope", badge: "8" },
      { id: "laboratory", label: "Laboratory Management", href: "/laboratory", icon: "FlaskConical" },
      { id: "radiology", label: "Radiology & Imaging", href: "/radiology", icon: "ScanLine" },
    ],
  },
  {
    id: "pharmacy-clinic",
    label: "Pharmacy & Clinics",
    items: [
      { id: "pharmacy", label: "Pharmacy Management", href: "/pharmacy", icon: "Pill" },
      { id: "medicine-inventory", label: "Medicine Inventory", href: "/medicine-inventory", icon: "PackageSearch", badge: "4" },
      { id: "clinics", label: "Clinic Management", href: "/clinics", icon: "Building2" },
    ],
  },
  {
    id: "medical-staff",
    label: "Medical Staff",
    items: [
      { id: "doctors", label: "Doctor Management", href: "/doctors", icon: "UserRoundCheck" },
      { id: "nurses", label: "Nurse Management", href: "/nurses", icon: "HeartPulse" },
    ],
  },
  {
    id: "finance",
    label: "Finance & Billing",
    items: [
      { id: "billing", label: "Billing & Payments", href: "/billing", icon: "Receipt" },
      { id: "insurance", label: "Insurance Management", href: "/insurance", icon: "ShieldCheck" },
      { id: "accounts", label: "Accounts & Finance", href: "/accounts", icon: "Landmark" },
    ],
  },
  {
    id: "operations",
    label: "HR & Operations",
    items: [
      { id: "hr", label: "HR & Employee Mgmt", href: "/hr", icon: "Briefcase" },
      { id: "payroll", label: "Payroll Management", href: "/payroll", icon: "Wallet" },
      { id: "inventory", label: "Inventory & Procurement", href: "/inventory", icon: "Boxes" },
    ],
  },
  {
    id: "system",
    label: "Analytics & System",
    items: [
      { id: "tenants", label: "SaaS Tenants", href: "/tenants", icon: "Globe" },
      { id: "calling", label: "IP Calling Center", href: "/calling", icon: "PhoneCall" },
      { id: "sms", label: "SMS Messaging", href: "/sms", icon: "MessageSquare" },
      { id: "reports", label: "Reports & Analytics", href: "/reports", icon: "BarChart3" },
      { id: "notifications", label: "Notifications", href: "/notifications", icon: "Bell", badge: "5" },
      { id: "settings", label: "Settings", href: "/settings", icon: "Settings" },
    ],
  },
];

export const ALL_MODULE_IDS = SIDEBAR_GROUPS.flatMap((g) => g.items.map((i) => i.id));

export const ROLE_PERMISSIONS: Record<
  UserRole,
  {
    allowedModules: string[];
    defaultRoute: string;
    description: string;
    badgeColor: string;
  }
> = {
  "Super Admin": {
    allowedModules: ALL_MODULE_IDS,
    defaultRoute: "/",
    description: "Full unrestricted enterprise access across all branches, clinical, lab, finance, and system modules.",
    badgeColor: "bg-navy text-white",
  },
  "Hospital Admin": {
    allowedModules: ALL_MODULE_IDS.filter((m) => m !== "tenants"),
    defaultRoute: "/",
    description: "Complete hospital administration, clinical operations, staff scheduling, and analytics.",
    badgeColor: "bg-primary text-white",
  },
  "Branch Manager": {
    allowedModules: [
      "dashboard", "patients", "appointments", "doctors", "nurses", "opd", "ipd", "beds",
      "diagnostics", "pharmacy", "clinics", "billing", "hr", "calling", "sms", "reports", "notifications", "settings"
    ],
    defaultRoute: "/clinics",
    description: "Manages clinic branches, local doctors, billing targets, and branch-level operations.",
    badgeColor: "bg-indigo-600 text-white",
  },
  Doctor: {
    allowedModules: [
      "dashboard", "patients", "appointments", "doctors", "opd", "ipd", "emergency", "ot",
      "diagnostics", "laboratory", "radiology", "clinics", "calling", "sms", "notifications"
    ],
    defaultRoute: "/opd",
    description: "Clinical consultations, OPD/IPD notes, e-prescriptions, lab orders, and surgical schedules.",
    badgeColor: "bg-teal-600 text-white",
  },
  Nurse: {
    allowedModules: [
      "dashboard", "patients", "appointments", "nurses", "opd", "ipd", "emergency", "beds", "ot", "calling", "sms", "notifications"
    ],
    defaultRoute: "/ipd",
    description: "Ward care, vitals monitoring, bed allocation, nursing records, and medication administration.",
    badgeColor: "bg-sky-600 text-white",
  },
  Receptionist: {
    allowedModules: [
      "dashboard", "patients", "appointments", "doctors", "opd", "clinics", "billing", "diagnostics", "calling", "sms", "notifications"
    ],
    defaultRoute: "/appointments",
    description: "Front-desk patient registration, appointment scheduling, check-in, and counter billing.",
    badgeColor: "bg-violet-600 text-white",
  },
  "Lab Technician": {
    allowedModules: ["dashboard", "patients", "diagnostics", "laboratory", "radiology", "calling", "sms", "notifications"],
    defaultRoute: "/laboratory",
    description: "Sample collection, barcode labeling, lab workbench processing, result entry, and verification.",
    badgeColor: "bg-emerald-600 text-white",
  },
  Pathologist: {
    allowedModules: ["dashboard", "patients", "diagnostics", "laboratory", "radiology", "calling", "sms", "reports", "notifications"],
    defaultRoute: "/diagnostics",
    description: "Clinical result review, abnormal flagging, pathologist sign-off, and diagnostic report approval.",
    badgeColor: "bg-cyan-700 text-white",
  },
  Pharmacist: {
    allowedModules: ["dashboard", "patients", "pharmacy", "medicine-inventory", "billing", "calling", "sms", "notifications"],
    defaultRoute: "/pharmacy",
    description: "Prescription dispensing, POS medicine sales, batch & expiry tracking, and low-stock management.",
    badgeColor: "bg-amber-600 text-white",
  },
  Accountant: {
    allowedModules: ["dashboard", "billing", "insurance", "accounts", "payroll", "calling", "sms", "reports", "notifications"],
    defaultRoute: "/billing",
    description: "Patient invoicing, payment collection, insurance claims, ledgers, and financial statements.",
    badgeColor: "bg-slate-700 text-white",
  },
  "HR Manager": {
    allowedModules: ["dashboard", "doctors", "nurses", "hr", "payroll", "calling", "sms", "reports", "notifications"],
    defaultRoute: "/hr",
    description: "Employee directory, shift attendance, leave approvals, and monthly payroll processing.",
    badgeColor: "bg-rose-600 text-white",
  },
  "Inventory Manager": {
    allowedModules: ["dashboard", "medicine-inventory", "inventory", "calling", "sms", "reports", "notifications"],
    defaultRoute: "/inventory",
    description: "Hospital consumables, medical equipment procurement, vendor purchase orders, and stock audits.",
    badgeColor: "bg-orange-600 text-white",
  },
};
