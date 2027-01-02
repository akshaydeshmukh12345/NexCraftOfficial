// Route map for the standalone NexCraft studio console.
import { lazy, Suspense } from "react";
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";

import RequireAdmin from "./RequireAdmin";
import RequirePermission from "./RequirePermission";
import RouteLoading from "./components/RouteLoading";
import AdminLayout from "./layout/AdminLayout";
import { ADMIN_PERMISSION } from "./permissions";

const AdminLoginPage = lazy(() => import("./pages/AdminLoginPage"));
const OverviewPage = lazy(() => import("./pages/OverviewPage"));
const EnquiriesPage = lazy(() => import("./pages/AdminEnquiriesPage"));
const EnquiryDetailPage = lazy(() => import("./pages/EnquiryDetailPage"));
const ContactsPage = lazy(() => import("./pages/AdminContactsPage"));
const ProjectsPage = lazy(() => import("./pages/ProjectsPage"));
const ProjectDetailPage = lazy(() => import("./pages/ProjectDetailPage"));
const ClientsPage = lazy(() => import("./pages/ClientsPage"));
const ClientDetailPage = lazy(() => import("./pages/ClientDetailPage"));
const TeamPage = lazy(() => import("./pages/TeamPage"));
const ServicesPage = lazy(() => import("./pages/ServicesPage"));
const InsightsPage = lazy(() => import("./pages/AdminInsightsPage"));
const PortfolioPage = lazy(() => import("./pages/AdminPortfolioPage"));
const TestimonialsPage = lazy(() => import("./pages/AdminTestimonialsPage"));
const FaqsPage = lazy(() => import("./pages/AdminFaqsPage"));
const PrivacyPolicyPage = lazy(() => import("./pages/PrivacyPolicyPage"));
const AnalyticsPage = lazy(() => import("./pages/AnalyticsPage"));
const AuditPage = lazy(() => import("./pages/AuditPage"));
const AuditDetailPage = lazy(() => import("./pages/AuditDetailPage"));
const EstimatorPage = lazy(() => import("./pages/EstimatorPage"));
const PortalPage = lazy(() => import("./pages/PortalPage"));
const BriefAssistantPage = lazy(() => import("./pages/BriefAssistantPage"));
const TeamAccess = lazy(() =>
  import("./pages/SettingsPage").then(({ TeamAccess }) => ({ default: TeamAccess })),
);
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const ActivityPage = lazy(() => import("./pages/ActivityPage"));

function Lazy({ children }) {
  return <Suspense fallback={<RouteLoading />}>{children}</Suspense>;
}

// Route-level UI guard mirrors the server permission required by the page.
// The server remains authoritative for every request.
function allowed(permission, element) {
  return (
    <RequirePermission permission={permission}>
      <Lazy>{element}</Lazy>
    </RequirePermission>
  );
}

function route(path, element, title, description, permission) {
  return {
    path,
    element: permission ? allowed(permission, element) : <Lazy>{element}</Lazy>,
    handle: {
      title: `${title} | NexCraft Console`,
      description,
    },
  };
}

const router = createBrowserRouter([
  {
    path: "/login",
    element: (
      <Lazy>
        <AdminLoginPage />
      </Lazy>
    ),
    handle: {
      title: "Sign In | NexCraft Studio Console",
      description: "Sign in to the NexCraft studio console.",
    },
  },
  {
    path: "/",
    element: (
      <RequireAdmin>
        <AdminLayout />
      </RequireAdmin>
    ),
    children: [
      {
        index: true,
        element: allowed(ADMIN_PERMISSION.dashboardRead, <OverviewPage />),
        handle: {
          title: "Overview | NexCraft Console",
          description: "Executive overview of studio operations.",
        },
      },
      route("enquiries", <EnquiriesPage />, "Enquiries", "Review and manage project enquiries.", ADMIN_PERMISSION.enquiriesRead),
      route("enquiries/:id", <EnquiryDetailPage />, "Enquiry detail", "Enquiry brief and CRM workspace.", ADMIN_PERMISSION.enquiriesRead),
      route("contacts", <ContactsPage />, "Contact messages", "Messages from the public contact form.", ADMIN_PERMISSION.contactsRead),
      route("projects", <ProjectsPage />, "Projects", "Manage delivery projects and workflow.", ADMIN_PERMISSION.projectsRead),
      route("projects/:id", <ProjectDetailPage />, "Project workspace", "Project milestones, tasks and activity.", ADMIN_PERMISSION.projectsRead),
      route("clients", <ClientsPage />, "Clients", "Client directory and relationship history.", ADMIN_PERMISSION.clientsRead),
      route("clients/:id", <ClientDetailPage />, "Client profile", "Client profile and project history.", ADMIN_PERMISSION.clientsRead),
      route("team", <TeamPage />, "Team", "Team workload and assignments.", ADMIN_PERMISSION.teamRead),
      route("services", <ServicesPage />, "Services", "Manage website service content.", ADMIN_PERMISSION.contentRead),
      route("insights", <InsightsPage />, "Insights", "Draft, review and publish articles.", ADMIN_PERMISSION.contentRead),
      route("portfolio", <PortfolioPage />, "Portfolio", "Draft, review and publish case studies.", ADMIN_PERMISSION.contentRead),
      route("testimonials", <TestimonialsPage />, "Testimonials", "Manage client feedback and consent.", ADMIN_PERMISSION.contentRead),
      route("faqs", <FaqsPage />, "FAQs", "Manage the public FAQ page.", ADMIN_PERMISSION.contentRead),
      route("terms", <PrivacyPolicyPage key="terms" terms />, "Terms & Conditions", "Manage the public terms page.", ADMIN_PERMISSION.contentRead),
      route("privacy-policy", <PrivacyPolicyPage key="privacy" />, "Privacy Policy", "Edit the public privacy policy page.", ADMIN_PERMISSION.contentRead),
      route("analytics", <AnalyticsPage />, "Analytics", "Traffic, conversion and pipeline performance.", ADMIN_PERMISSION.dashboardRead),
      route("audit", <AuditPage />, "Website audit", "Performance and search audit reports.", ADMIN_PERMISSION.dashboardRead),
      route("audit/:id", <AuditDetailPage />, "Audit report", "Website audit results and history.", ADMIN_PERMISSION.dashboardRead),
      route("estimator", <EstimatorPage />, "Project estimator", "Guided project scoping and complexity review.", ADMIN_PERMISSION.clientsRead),
      route("portal", <PortalPage />, "Client portal preview", "Review project details and manage client access.", ADMIN_PERMISSION.projectsRead),
      route("brief-assistant", <BriefAssistantPage />, "AI brief assistant", "Structure a project brief for human review.", ADMIN_PERMISSION.dashboardRead),
      route("activity", <ActivityPage />, "Activity log", "Admin activity across workspace clients, projects and team.", ADMIN_PERMISSION.activityRead),
      route("team-access", <TeamAccess />, "Team Access", "Invite team members and approve admin accounts.", ADMIN_PERMISSION.accountsManage),
      route("settings", <SettingsPage />, "Settings", "Profile, preferences, roles and website configuration."),
    ],
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
