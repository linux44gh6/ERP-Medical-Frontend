import { ALL_MODULE_IDS } from "@/data/rbac";
import { SubscriptionPlan, TenantOrganization } from "@/types/erp";

export const PLAN_CATALOG: Record<
  SubscriptionPlan,
  {
    price: number;
    tagline: string;
    highlight: string;
    modules: string[];
    features: string[];
  }
> = {
  "Clinic Starter": {
    price: 99,
    tagline: "Built for independent clinics & outpatient practices",
    highlight: "Up to 15 Staff · Multi-Doctor OPD",
    modules: [
      "dashboard",
      "patients",
      "appointments",
      "opd",
      "doctors",
      "pharmacy",
      "medicine-inventory",
      "clinics",
      "billing",
      "calling",
      "sms",
      "reports",
      "notifications",
      "settings",
    ],
    features: [
      "Patient Registry & 7-Tab EMR Profile",
      "Appointment Calendar & OPD Workbench",
      "Pharmacy POS & Clinic Billing",
      "IP Calling & SMS Reminders",
    ],
  },
  "Diagnostic Pro": {
    price: 199,
    tagline: "Tailored for diagnostic centers, pathology & imaging labs",
    highlight: "Unlimited Lab Orders · A4 Reports",
    modules: [
      "dashboard",
      "patients",
      "appointments",
      "doctors",
      "diagnostics",
      "laboratory",
      "radiology",
      "billing",
      "insurance",
      "accounts",
      "calling",
      "sms",
      "reports",
      "notifications",
      "settings",
    ],
    features: [
      "13-Category Test Catalog & Sample Barcoding",
      "Lab Result Entry with Auto Abnormal Flags",
      "A4 Print-Ready Pathologist Reports",
      "Diagnostic Billing, Calling & SMS Alerts",
    ],
  },
  "Hospital Enterprise": {
    price: 449,
    tagline: "Full-stack ERP for multi-bed hospitals & healthcare networks",
    highlight: "All 27 Modules · Unlimited Branches",
    modules: ALL_MODULE_IDS,
    features: [
      "Full OPD, IPD, Emergency, OT & Bed Management",
      "Complete Diagnostic Center, Lab & Radiology",
      "Pharmacy, Nurse Roster, HR, Payroll & Accounts",
      "Multi-Branch Clinics, IP Calling, Bulk SMS & RBAC",
    ],
  },
};

export const INITIAL_TENANTS: TenantOrganization[] = [
  {
    id: "TNT-1001",
    name: "MedCore Flagship Hospital",
    slug: "medcore",
    facilityType: "Integrated Healthcare Network",
    plan: "Hospital Enterprise",
    status: "Active",
    adminName: "Dr. Eleanor Vance",
    adminEmail: "eleanor.vance@medcore.health",
    phone: "+1 (800) 555-0199",
    city: "Boston, MA",
    address: "500 Medical Center Blvd, Boston, MA 02115",
    bedCapacity: 360,
    activeUsers: 148,
    monthlyFee: 449,
    enabledModules: PLAN_CATALOG["Hospital Enterprise"].modules,
    createdAt: "2024-01-12",
  },
  {
    id: "TNT-1002",
    name: "PrimeCare Diagnostic Center",
    slug: "primecare-dx",
    facilityType: "Diagnostic Center",
    plan: "Diagnostic Pro",
    status: "Active",
    adminName: "Dr. Priya Nair",
    adminEmail: "admin@primecaredx.health",
    phone: "+1 (555) 740-2200",
    city: "Cambridge, MA",
    address: "215 Kendall Square, Suite 300, Cambridge, MA",
    bedCapacity: 0,
    activeUsers: 42,
    monthlyFee: 199,
    enabledModules: PLAN_CATALOG["Diagnostic Pro"].modules,
    createdAt: "2025-06-18",
  },
  {
    id: "TNT-1003",
    name: "CityWell Multi-Specialty Clinic",
    slug: "citywell",
    facilityType: "Clinic",
    plan: "Clinic Starter",
    status: "Trial",
    adminName: "Dr. Aisha Rahman",
    adminEmail: "admin@citywellclinic.health",
    phone: "+1 (555) 890-4411",
    city: "Newton, MA",
    address: "840 Washington St, Floor 2, Newton, MA",
    bedCapacity: 12,
    activeUsers: 19,
    monthlyFee: 99,
    enabledModules: PLAN_CATALOG["Clinic Starter"].modules,
    createdAt: "2026-11-28",
  },
];
