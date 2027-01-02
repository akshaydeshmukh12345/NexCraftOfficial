// Grouped module map for the standalone admin console.
import {
  Activity,
  BarChart3,
  BookOpen,
  Briefcase,
  Calculator,
  FileText,
  FolderKanban,
  GaugeCircle,
  HelpCircle,
  Image,
  ShieldCheck,
  Inbox,
  LayoutDashboard,
  MessageSquareQuote,
  MonitorSmartphone,
  Settings,
  Sparkles,
  Users,
  UserRoundPlus,
  UsersRound,
} from "lucide-react";
import { ADMIN_PERMISSION, hasPermission } from "./permissions";

export const navGroups = [
  {
    label: "Workspace",
    items: [
      {
        label: "Overview",
        to: "/",
        end: true,
        icon: LayoutDashboard,
        requiredPermission: ADMIN_PERMISSION.dashboardRead,
      },
    ],
  },
  {
    label: "Revenue",
    items: [
      {
        label: "Enquiries",
        to: "/enquiries",
        icon: Inbox,
        badgeKey: "enquiries",
        requiredPermission: ADMIN_PERMISSION.enquiriesRead,
      },
      { label: "Clients", to: "/clients", icon: Users, requiredPermission: ADMIN_PERMISSION.clientsRead },
      { label: "Estimator", to: "/estimator", icon: Calculator, requiredPermission: ADMIN_PERMISSION.clientsRead },
    ],
  },
  {
    label: "Delivery",
    items: [
      { label: "Projects", to: "/projects", icon: FolderKanban, requiredPermission: ADMIN_PERMISSION.projectsRead },
      { label: "Team", to: "/team", icon: UsersRound, requiredPermission: ADMIN_PERMISSION.teamRead },
      { label: "Client portal", to: "/portal", icon: MonitorSmartphone, requiredPermission: ADMIN_PERMISSION.projectsRead },
    ],
  },
  {
    label: "Content",
    items: [
      { label: "Services", to: "/services", icon: Briefcase, requiredPermission: ADMIN_PERMISSION.contentRead },
      { label: "Insights", to: "/insights", icon: BookOpen, requiredPermission: ADMIN_PERMISSION.contentRead },
      { label: "Portfolio", to: "/portfolio", icon: Image, requiredPermission: ADMIN_PERMISSION.contentRead },
      { label: "Testimonials", to: "/testimonials", icon: MessageSquareQuote, requiredPermission: ADMIN_PERMISSION.contentRead },
      { label: "FAQs", to: "/faqs", icon: HelpCircle, requiredPermission: ADMIN_PERMISSION.contentRead },
      { label: "Terms & Conditions", to: "/terms", icon: FileText, requiredPermission: ADMIN_PERMISSION.contentRead },
      { label: "Privacy Policy", to: "/privacy-policy", icon: ShieldCheck, requiredPermission: ADMIN_PERMISSION.contentRead },
    ],
  },
  {
    label: "Growth",
    items: [
      { label: "Analytics", to: "/analytics", icon: BarChart3, requiredPermission: ADMIN_PERMISSION.dashboardRead },
      { label: "Website audit", to: "/audit", icon: GaugeCircle, requiredPermission: ADMIN_PERMISSION.dashboardRead },
      { label: "AI brief assistant", to: "/brief-assistant", icon: Sparkles, requiredPermission: ADMIN_PERMISSION.dashboardRead },
    ],
  },
  {
    label: "System",
    items: [
      {
        label: "Team Access",
        to: "/team-access",
        icon: UserRoundPlus,
        requiredPermission: ADMIN_PERMISSION.accountsManage,
      },
      {
        label: "Activity log",
        to: "/activity",
        icon: Activity,
        requiredPermission: ADMIN_PERMISSION.activityRead,
      },
      // Settings contains self-service profile, appearance, notifications and
      // authentication-phone controls, so it stays available to every active admin.
      { label: "Settings", to: "/settings", icon: Settings },
    ],
  },
];

export const flatNav = navGroups.flatMap((group) =>
  group.items.map((item) => ({ ...item, group: group.label })),
);

export function firstPermittedPath(account) {
  const match = flatNav.find(
    (item) => item.requiredPermission && hasPermission(account, item.requiredPermission),
  );
  if (match) return match.to;
  return "/settings";
}

export const routeLabels = {
  "": "Overview",
  enquiries: "Enquiries",
  contacts: "Contact messages",
  projects: "Projects",
  clients: "Clients",
  team: "Team",
  "team-access": "Team Access",
  services: "Services",
  insights: "Insights",
  portfolio: "Portfolio",
  testimonials: "Testimonials",
  faqs: "FAQs",
  terms: "Terms & Conditions",
  "privacy-policy": "Privacy Policy",
  analytics: "Analytics",
  audit: "Website audit",
  estimator: "Project estimator",
  portal: "Client portal",
  "brief-assistant": "AI brief assistant",
  activity: "Activity log",
  settings: "Settings",
  login: "Sign in",
};

export function breadcrumbsFor(pathname) {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return [{ label: "Overview", to: "/" }];

  const crumbs = [];
  let path = "";

  segments.forEach((segment, index) => {
    path += `/${segment}`;
    const isId = /^[a-z]+_|^[0-9a-f]{24}$/i.test(segment) && index > 0;
    crumbs.push({
      label: isId
        ? "Detail"
        : routeLabels[segment] ||
          segment.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()),
      to: path,
    });
  });

  return crumbs;
}
