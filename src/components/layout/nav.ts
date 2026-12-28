import {
  LayoutDashboard,
  CalendarDays,
  MessageSquare,
  FileHeart,
  ShieldAlert,
  Pill,
  SlidersHorizontal,
  HeartHandshake,
  Receipt,
  UserRound,
  Search,
  Users,
  Stethoscope,
  BarChart3,
  Building2,
  Undo2,
  Scale,
  ScrollText,
  Settings,
  Clock,
  ClipboardList,
  Link2,
  Landmark,
  Activity,
  Stethoscope as SymptomIcon,
  ClipboardCheck,
  History,
  NotebookPen,
  PhoneCall,
  ShieldCheck,
  Eye,
  MessageSquareText,
  Siren,
  LifeBuoy,
  Inbox,
  ListTodo,
  ArrowRightLeft,
  BadgeCheck,
  UserCog,
  ShieldQuestion,
  HelpCircle,
  Briefcase,
  Bell,
  Plus,
  FileCheck2,
  FlaskConical,
  Replace,
  Store,
  Bot,
  BookCheck,
  ToggleLeft,
  Gauge,
  OctagonAlert,
  Plug,
  Umbrella,
  FileStack,
  UserCheck,
  BellRing,
  BellDot,
  Sparkles,
  Database,
  HeartPulse,
  Video,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { FeatureKey } from '@/types/platform';

/** responderOnly: shown only to people on the emergency responder roster (admins always are). */
/** feature: hidden while that feature is switched off for the user (AD14). */
export type NavItem = { name: string; href: string; icon: ComponentType<{ className?: string }>; responderOnly?: boolean; feature?: FeatureKey };
/** collapsed: the group starts folded (the "More" group); every labelled group can be folded and the choice is remembered. */
export type NavGroup = { label?: string; collapsed?: boolean; items: NavItem[] };

// Navigation per role. Hrefs must match pages under src/app/(ds).
export const NAV: Record<string, NavGroup[]> = {
  patient: [
    {
      items: [
        { name: 'Dashboard', href: '/patient', icon: LayoutDashboard },
        { name: 'Talk to Isano', href: '/patient/isano', icon: HeartPulse },
        { name: 'Online check-ups', href: '/patient/screening', icon: Video },
        { name: 'Ask IsanoMed AI', href: '/patient/ai', icon: Sparkles },
        { name: 'Emergency (SOS)', href: '/patient/emergency', icon: Siren },
      ],
    },
    {
      label: 'Care',
      items: [
        { name: 'Appointments', href: '/patient/appointments', icon: CalendarDays },
        { name: 'Find a doctor', href: '/patient/search', icon: Search },
        { name: 'Describe a concern', href: '/patient/intake', icon: MessageSquareText },
        { name: 'Messages', href: '/patient/messages', icon: MessageSquare },
        { name: 'Prescriptions', href: '/patient/prescriptions', icon: Pill },
        { name: 'Lab results', href: '/patient/lab-results', icon: FlaskConical },
        { name: 'Consultations', href: '/patient/consultations', icon: NotebookPen },
      ],
    },
    {
      label: 'My health',
      items: [
        { name: 'Measurements', href: '/patient/measurements', icon: Activity },
        { name: 'Symptom check-in', href: '/patient/symptoms', icon: SymptomIcon },
        { name: 'Medications', href: '/patient/medications', icon: Pill },
        { name: 'Allergies', href: '/patient/allergies', icon: ShieldAlert },
        { name: 'Timeline', href: '/patient/timeline', icon: History },
      ],
    },
    {
      label: 'Account',
      items: [
        { name: 'Invoices', href: '/patient/invoices', icon: Receipt },
        { name: 'My data', href: '/patient/my-data', icon: Database },
        { name: 'Privacy & consent', href: '/patient/consents', icon: ShieldCheck },
        { name: 'Profile', href: '/patient/profile', icon: UserRound },
      ],
    },
    {
      label: 'More',
      collapsed: true,
      items: [
        { name: 'Care plans', href: '/patient/care-plans', icon: ClipboardCheck },
        { name: 'Diagnoses and plans', href: '/patient/diagnoses', icon: Stethoscope },
        { name: 'Pharmacy orders', href: '/patient/pharmacy-orders', icon: Store },
        { name: 'Referrals', href: '/patient/referrals', icon: ArrowRightLeft },
        { name: 'Questions from my doctor', href: '/patient/questions', icon: HelpCircle },
        { name: 'Medical history', href: '/patient/medical-history', icon: FileHeart },
        { name: 'Emergency contacts', href: '/patient/emergency-contacts', icon: PhoneCall },
        { name: 'Insurance', href: '/patient/insurance', icon: Umbrella },
        { name: 'Sponsors', href: '/patient/sponsors', icon: HeartHandshake },
        { name: 'Who viewed my record', href: '/patient/access-history', icon: Eye },
        { name: 'Notifications', href: '/notifications', icon: Bell },
        { name: 'Notification settings', href: '/notifications/preferences', icon: BellRing },
        { name: 'Preferences', href: '/patient/preferences', icon: SlidersHorizontal },
        { name: 'Help & support', href: '/support', icon: LifeBuoy },
      ],
    },
  ],
  doctor: [
    { items: [{ name: 'Dashboard', href: '/doctor', icon: LayoutDashboard }] },
    {
      label: 'Practice',
      items: [
        { name: 'Appointments', href: '/doctor/appointments', icon: CalendarDays },
        { name: 'Schedule', href: '/doctor/schedule', icon: Clock },
        { name: 'Consultations', href: '/doctor/consultations', icon: ClipboardList },
        { name: 'Patients', href: '/doctor/patients', icon: Users },
        { name: 'Find a patient', href: '/doctor/search', icon: Search },
        { name: 'Emergency console', href: '/emergency', icon: LifeBuoy, responderOnly: true },
      ],
    },
    {
      label: 'Clinical work',
      items: [
        { name: 'Clinical workspace', href: '/clinical', icon: Briefcase },
        { name: 'Cases', href: '/clinical/cases', icon: Inbox },
        { name: 'Tasks', href: '/clinical/tasks', icon: ListTodo },
        { name: 'Referrals', href: '/clinical/referrals', icon: ArrowRightLeft },
        { name: 'Messages', href: '/clinical/messages', icon: MessageSquare },
        { name: 'Verify a prescription', href: '/clinical/prescriptions/verify', icon: ShieldCheck },
        { name: 'Substitution requests', href: '/clinical/substitutions', icon: Replace },
        { name: 'Safety incidents', href: '/incidents', icon: OctagonAlert },
      ],
    },
    {
      label: 'Account',
      items: [
        { name: 'Registration', href: '/clinical/profile', icon: BadgeCheck },
        { name: 'My facilities', href: '/doctor/facilities', icon: Building2 },
        { name: 'Facility workspace', href: '/facility', icon: Briefcase },
        { name: 'Facility notices', href: '/facility/notifications', icon: Bell },
        { name: 'Invoices', href: '/doctor/invoices', icon: Receipt },
        { name: 'Notifications', href: '/notifications', icon: Bell },
        { name: 'Notification settings', href: '/notifications/preferences', icon: BellRing },
        { name: 'Profile', href: '/doctor/profile', icon: UserRound },
        { name: 'Help & support', href: '/support', icon: HelpCircle },
      ],
    },
  ],
  nurse: [
    { items: [{ name: 'Dashboard', href: '/clinical', icon: LayoutDashboard }] },
    {
      label: 'Care',
      items: [
        { name: 'Tasks', href: '/clinical/tasks', icon: ListTodo },
        { name: 'Cases', href: '/clinical/cases', icon: Inbox },
        { name: 'Messages', href: '/clinical/messages', icon: MessageSquare },
        { name: 'Safety incidents', href: '/incidents', icon: OctagonAlert },
      ],
    },
    {
      label: 'Account',
      items: [
        { name: 'Registration', href: '/clinical/profile', icon: BadgeCheck },
        { name: 'My facilities', href: '/clinical/facilities', icon: Building2 },
        { name: 'Facility workspace', href: '/facility', icon: Briefcase },
        { name: 'Facility notices', href: '/facility/notifications', icon: Bell },
        { name: 'Notifications', href: '/notifications', icon: Bell },
        { name: 'Notification settings', href: '/notifications/preferences', icon: BellRing },
        { name: 'Help & support', href: '/support', icon: HelpCircle },
      ],
    },
  ],
  staff: [
    {
      items: [
        { name: 'Facility workspace', href: '/facility', icon: Briefcase },
        { name: 'Notices', href: '/facility/notifications', icon: Bell },
        { name: 'Register a facility', href: '/facility/register', icon: Plus },
        { name: 'My licence', href: '/facility/licence', icon: BadgeCheck },
        { name: 'Safety incidents', href: '/incidents', icon: OctagonAlert },
        { name: 'Notifications', href: '/notifications', icon: Bell },
        { name: 'Notification settings', href: '/notifications/preferences', icon: BellRing },
        { name: 'Help & support', href: '/support', icon: HelpCircle },
      ],
    },
  ],
  sponsor: [
    {
      items: [
        { name: 'Dashboard', href: '/sponsor', icon: LayoutDashboard },
        { name: 'Patient links', href: '/sponsor/links', icon: Link2 },
        { name: 'Invoices', href: '/sponsor/invoices', icon: Receipt },
        { name: 'Verification', href: '/sponsor/profile', icon: BadgeCheck },
      ],
    },
    {
      label: 'More',
      collapsed: true,
      items: [
        { name: 'Notifications', href: '/notifications', icon: Bell },
        { name: 'Notification settings', href: '/notifications/preferences', icon: BellRing },
        { name: 'Help & support', href: '/support', icon: HelpCircle },
      ],
    },
  ],
  admin: [
    { items: [{ name: 'Dashboard', href: '/admin', icon: LayoutDashboard }] },
    {
      label: 'People',
      items: [
        { name: 'Users', href: '/admin/users', icon: Users },
        { name: 'Doctors', href: '/admin/doctors', icon: Stethoscope },
        { name: 'Organizations', href: '/admin/organizations', icon: Landmark },
        { name: 'Facilities', href: '/admin/facilities', icon: Building2 },
        { name: 'Facility registrations', href: '/admin/facility-registrations', icon: FileCheck2 },
        { name: 'Service approvals', href: '/admin/facility-services', icon: ClipboardCheck },
        { name: 'Lab test approvals', href: '/admin/lab-tests', icon: FlaskConical },
        { name: 'Credentials', href: '/admin/credentials', icon: BadgeCheck },
        { name: 'Profile changes', href: '/admin/profile-changes', icon: UserCog },
      ],
    },
    {
      label: 'Clinical',
      items: [
        { name: 'Clinical cases', href: '/clinical/cases', icon: Inbox },
        { name: 'Safety review', href: '/admin/safety-reviews', icon: ShieldQuestion },
        { name: 'Safety incidents', href: '/admin/incidents', icon: OctagonAlert },
        { name: 'Clinical content', href: '/admin/clinical-content', icon: BookCheck },
        { name: 'Verify a prescription', href: '/clinical/prescriptions/verify', icon: ShieldCheck },
      ],
    },
    {
      label: 'Operations',
      items: [
        { name: 'Appointments', href: '/admin/appointments', icon: CalendarDays },
        { name: 'Refunds', href: '/admin/refunds', icon: Undo2 },
        { name: 'Reconciliation', href: '/admin/reconciliation', icon: Scale },
        { name: 'Reports', href: '/admin/reports', icon: BarChart3 },
        { name: 'Support requests', href: '/admin/support', icon: Inbox },
        { name: 'Service health', href: '/admin/monitoring', icon: Gauge },
        { name: 'Security events', href: '/admin/security', icon: ShieldAlert },
        { name: 'Message delivery', href: '/admin/notifications', icon: BellDot },
        { name: 'Audit logs', href: '/admin/audit-logs', icon: ScrollText },
        { name: 'Emergency console', href: '/emergency', icon: LifeBuoy },
        { name: 'Emergency responders', href: '/admin/emergency-responders', icon: Siren },
      ],
    },
    {
      label: 'Care coordination',
      items: [
        { name: 'Sponsor verification', href: '/admin/sponsors', icon: UserCheck },
        { name: 'Insurance checks', href: '/admin/insurance', icon: Umbrella },
        { name: 'Insurance claims', href: '/admin/claims', icon: FileStack },
        { name: 'Insurers', href: '/admin/insurers', icon: Landmark },
        { name: 'Outside partners', href: '/admin/integrations', icon: Plug },
      ],
    },
    {
      label: 'Account',
      items: [
        { name: 'Settings', href: '/admin/settings', icon: Settings },
        { name: 'AI configuration', href: '/admin/ai', icon: Bot },
        { name: 'Feature switches', href: '/admin/feature-flags', icon: ToggleLeft },
        { name: 'Notifications', href: '/notifications', icon: Bell },
        { name: 'Notification settings', href: '/notifications/preferences', icon: BellRing },
        { name: 'Profile', href: '/admin/profile', icon: UserRound },
      ],
    },
  ],
};

/** The nav item for the current path: exact match, else the longest prefix (so /patient/invoices/return → Invoices). */
// Pages with no menu entry of their own that belong to another entry (title and highlight).
const BELONGS_TO: [string, string][] = [['/patient/treatment-requests', '/patient/isano']];

export const activeItem = (groups: NavGroup[], path: string): NavItem | undefined => {
  const items = groups.flatMap((g) => g.items);
  const alias = BELONGS_TO.find(([prefix]) => path === prefix || path.startsWith(prefix + '/'));
  const pathname = alias ? alias[1] : path;
  return (
    items.find((i) => i.href === pathname) ??
    items.filter((i) => pathname.startsWith(i.href + '/')).sort((a, b) => b.href.length - a.href.length)[0]
  );
};

/** Dictionary key (src/i18n/messages/nav) of each patient and sponsor menu entry and group, by href / label. */
export const NAV_TEXT_KEY: Record<string, string> = {
  '/patient': 'dashboard', '/sponsor': 'dashboard', '/patient/emergency': 'emergency',
  Care: 'groupCare', 'Health record': 'groupRecord', 'My health': 'groupHealth', Account: 'groupAccount', More: 'groupMore',
  '/patient/ai': 'ai', '/patient/my-data': 'myData', '/patient/isano': 'isano', '/patient/screening': 'screening',
  '/patient/intake': 'intake', '/patient/appointments': 'appointments', '/patient/search': 'search',
  '/patient/consultations': 'consultations', '/patient/care-plans': 'carePlans', '/patient/diagnoses': 'diagnoses',
  '/patient/prescriptions': 'prescriptions', '/patient/pharmacy-orders': 'pharmacyOrders', '/patient/lab-results': 'labResults',
  '/patient/referrals': 'referrals', '/patient/questions': 'questions', '/patient/messages': 'messages',
  '/patient/timeline': 'timeline', '/patient/measurements': 'measurements', '/patient/symptoms': 'symptoms',
  '/patient/medical-history': 'medicalHistory', '/patient/allergies': 'allergies', '/patient/medications': 'medications',
  '/patient/emergency-contacts': 'emergencyContacts', '/patient/invoices': 'invoices', '/patient/insurance': 'insurance',
  '/patient/sponsors': 'sponsors', '/patient/consents': 'consents', '/patient/access-history': 'accessHistory',
  '/notifications': 'notifications', '/notifications/preferences': 'notificationSettings', '/patient/preferences': 'preferences',
  '/patient/profile': 'profile', '/support': 'support', '/sponsor/links': 'patientLinks', '/sponsor/invoices': 'invoices',
  '/sponsor/profile': 'verification',
};
