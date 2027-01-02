import { useCallback, useEffect, useMemo, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { CalendarClock, FileText, Inbox, Mail } from "lucide-react";

import { adminApi, allPages } from "../api";
import useAdminData from "../hooks/useAdminData";
import { clearSession, getAdminUser } from "../auth";
import { ADMIN_PERMISSION, hasPermission } from "../permissions";
import { useWorkspace } from "../workspace";
import { todayISO } from "../constants";
import RouteMeta from "../RouteMeta";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";
import CommandPalette from "./CommandPalette";

const COLLAPSE_KEY = "nexcraft_admin_sidebar_collapsed";

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const admin = getAdminUser();
  const { settings, updateSettings, enquiryMeta } = useWorkspace();
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(COLLAPSE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const canReadDashboard = hasPermission(admin, ADMIN_PERMISSION.dashboardRead);
  const canReadEnquiries = hasPermission(admin, ADMIN_PERMISSION.enquiriesRead);
  const canReadContacts = hasPermission(admin, ADMIN_PERMISSION.contactsRead);
  const canReadContent = hasPermission(admin, ADMIN_PERMISSION.contentRead);
  const statsLoader = useCallback(
    () => (canReadDashboard ? adminApi.stats() : Promise.resolve(null)),
    [canReadDashboard],
  );
  const { data } = useAdminData(statsLoader);
  const stats = data?.data;
  const loadReminders = useCallback(() => canReadEnquiries
    ? allPages(params => adminApi.enquiries({ ...params, view: "followUps" }))
    : Promise.resolve(null), [canReadEnquiries]);
  const { data: reminders, reload: reloadReminders, error: reminderError } = useAdminData(loadReminders);
  const due = useMemo(() => {
    if (!canReadEnquiries) return [];
    const today = todayISO();
    const entries = [...(reminders?.data || []), ...Object.entries(enquiryMeta || {})
      .map(([_id, meta]) => ({ _id, followUps: meta.followUps }))];
    return entries.flatMap(({ _id, followUps }) => (followUps || [])
      .filter(item => !item.done && item.date && item.date <= today)
      .map(item => ({ ...item, enquiryId: _id })))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [reminders, enquiryMeta, canReadEnquiries]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleUnauthorized() {
      navigate("/login", { replace: true });
    }

    window.addEventListener("nexcraft:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("nexcraft:unauthorized", handleUnauthorized);
  }, [navigate]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  useEffect(() => {
    try {
      localStorage.setItem(COLLAPSE_KEY, collapsed ? "1" : "0");
    } catch {
      // Ignore storage failures.
    }
  }, [collapsed]);

  useEffect(() => {
    function handleShortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const badges = {
    enquiries: stats?.newEnquiries || 0,
  };

  const notifications = useMemo(() => {
    const items = [];
    const newEnquiries = stats?.newEnquiries || 0;
    const newContacts = stats?.newContacts || 0;
    const draftProjects = Math.max(
      0,
      (stats?.totalProjects || 0) - (stats?.publishedProjects || 0),
    );
    const hiddenTestimonials = Math.max(
      0,
      (stats?.totalTestimonials || 0) - (stats?.publishedTestimonials || 0),
    );
    const dueFollowUps = due.length;
    if (newEnquiries && canReadEnquiries) {
      items.push({
        id: "new-enquiries",
        icon: Inbox,
        tone: "gold",
        title: `${newEnquiries} new enquir${newEnquiries === 1 ? "y" : "ies"}`,
        body: "Waiting for first contact",
        to: "/enquiries?status=new",
      });
    }

    if (newContacts && canReadContacts) {
      items.push({
        id: "new-contacts",
        icon: Mail,
        tone: "sky",
        title: `${newContacts} unread contact message${newContacts === 1 ? "" : "s"}`,
        body: "From the public contact form",
        to: "/contacts?status=new",
      });
    }

    if (dueFollowUps && canReadEnquiries) {
      items.push({
        id: "follow-ups",
        icon: CalendarClock,
        tone: "violet",
        title: `${dueFollowUps} follow-up${dueFollowUps === 1 ? "" : "s"} due`,
        body: "Open tasks due today or earlier",
        to: "/enquiries",
      });
    }

    if ((draftProjects || hiddenTestimonials) && canReadContent) {
      items.push({
        id: "content",
        icon: FileText,
        tone: "emerald",
        title: "Content awaiting publication",
        body: `${draftProjects} portfolio draft${draftProjects === 1 ? "" : "s"} · ${hiddenTestimonials} hidden testimonial${hiddenTestimonials === 1 ? "" : "s"}`,
        to: "/portfolio",
      });
    }

    return items;
  }, [stats, due, canReadEnquiries, canReadContacts, canReadContent]);

  async function handleLogout() {
    try {
      await adminApi.logout();
    } catch {
      // Clear the local stateless JWT session even if the API is unavailable.
    }
    clearSession();
    navigate("/login", { replace: true });
  }

  function handleThemeToggle() {
    const next = settings.preferences.theme === "dim" ? "light" : "dim";
    updateSettings({ preferences: { ...settings.preferences, theme: next } });
  }

  return (
    <div className={collapsed ? "app-shell is-collapsed" : "app-shell"}>
      <RouteMeta />
      <AdminSidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        badges={badges}
      />

      <div className="app-main">
        <AdminTopbar
          admin={admin}
          notifications={notifications}
          theme={settings.preferences.theme}
          onToggleTheme={handleThemeToggle}
          onOpenMenu={() => setMobileOpen(true)}
          onOpenSearch={() => setPaletteOpen(true)}
          onLogout={handleLogout}
        />

        <main className="app-content">
          <div className="page-transition" key={location.pathname}>
            <Outlet context={{ due, reloadReminders, reminderError }} />
          </div>
        </main>

        <footer className="app-footer">
          <span>NexCraft Studio Console</span>
          <span>
            Client, project and team records are stored in the workspace database.
          </span>
        </footer>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
