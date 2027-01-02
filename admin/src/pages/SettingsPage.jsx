import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BellRing,
  Building2,
  Check,
  Globe2,
  Moon,
  Palette,
  RotateCcw,
  Save,
  ShieldCheck,
  Sun,
  UserRound,
  UsersRound,
} from "lucide-react";

import {
  Avatar,
  Button,
  Field,
  LocalBadge,
  Modal,
  Notice,
  PageHeader,
  Panel,
  Segmented,
  AdminState,
  AdminTable,
} from "../components";
import { adminApi } from "../api";
import { getAdminUser, getToken, saveSession } from "../auth";
import {
  ADMIN_PERMISSION,
  TEAM_MEMBER_ASSIGNABLE_PERMISSIONS,
  hasPermission,
} from "../permissions";
import useAdminData from "../hooks/useAdminData";
import useAdminMutation from "../hooks/useAdminMutation";
import {
  PERMISSION_AREAS,
  PERMISSION_ROLES,
  STARTER_PERMISSIONS,
} from "../constants";
import { useWorkspace } from "../workspace";

const SECTIONS = [
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "notifications", label: "Notifications", icon: BellRing },
  { id: "website", label: "Website", icon: Globe2 },
  { id: "roles", label: "Roles & access", icon: ShieldCheck },
  { id: "accounts", label: "Team management", icon: UsersRound },
  { id: "danger", label: "Danger zone", icon: RotateCcw },
];

const THEMES = [
  { id: "light", label: "Ivory", swatch: "light" },
  { id: "dim", label: "Forest dim", swatch: "dim" },
  { id: "system", label: "System", swatch: "system" },
];

const NOTIFICATIONS = [
  { id: "newEnquiry", label: "New enquiry", hint: "Notify when a new enquiry arrives." },
  { id: "followUp", label: "Follow-up due", hint: "Surface scheduled CRM follow-ups." },
  { id: "contentApproval", label: "Content to review", hint: "Drafts and hidden content awaiting publish." },
  { id: "weeklyDigest", label: "Weekly digest", hint: "A summary of studio activity (local preference)." },
];

const permissionGroups = {};
for (const permission of TEAM_MEMBER_ASSIGNABLE_PERMISSIONS) {
  const [module, action] = permission.split(":");
  (permissionGroups[module] ??= []).push({ permission, action });
}

function PermissionGrid({ selected, onToggle }) {
  return (
    <div className="access-permissions">
      {Object.entries(permissionGroups).map(([module, actions]) => (
        <fieldset key={module}>
          <legend>{module}</legend>
          {actions.map(({ permission, action }) => (
            <label key={permission}>
              <input
                type="checkbox"
                checked={selected.includes(permission)}
                onChange={() => onToggle(permission)}
              />
              {action}
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}

function AdminInvitationsPanel() {
  const loader = useCallback(() => adminApi.invitations(), []);
  const { data, loading, error, reload } = useAdminData(loader);
  const mutation = useAdminMutation();
  const invitations = data?.data || [];
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("team_member");
  const [permissions, setPermissions] = useState([]);
  const [created, setCreated] = useState(null);
  const [copyMessage, setCopyMessage] = useState("");
  const inviteLink = created?.invitationToken
    ? `${window.location.origin}/login?invitation=${created.invitationToken}`
    : "";

  function togglePermission(permission) {
    setPermissions((current) =>
      current.includes(permission)
        ? current.filter((item) => item !== permission)
        : [...current, permission],
    );
  }

  async function createInvitation(event) {
    event.preventDefault();
    setCreated(null);
    setCopyMessage("");
    const result = await mutation.run(
      () =>
        adminApi.createInvitation({
          email: email.trim(),
          role,
          permissions: role === "team_member" ? permissions : [],
        }),
      { successMessage: "Invitation created." },
    );
    if (result.ok) {
      setCreated(result.result.data);
      setEmail("");
      setRole("team_member");
      setPermissions([]);
      await reload();
    }
  }

  async function resendInvitation(invitation) {
    setCreated(null);
    setCopyMessage("");
    const result = await mutation.run(
      () => adminApi.resendInvitation(invitation.id),
      { successMessage: "New invitation code generated. The previous code is no longer valid." },
    );
    if (result.ok) {
      setCreated(result.result.data);
      await reload();
    }
  }

  async function copyInvitation(value, label) {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopyMessage(label + " copied to clipboard.");
    } catch {
      setCopyMessage("Copy failed. Select and copy the code or link manually.");
    }
  }

  async function revokeInvitation(invitation) {
    const result = await mutation.run(
      () => adminApi.revokeInvitation(invitation.id),
      { successMessage: "Invitation revoked." },
    );
    if (result.ok) {
      if (created?.id === invitation.id) {
        setCreated(null);
        setCopyMessage("");
      }
      await reload();
    }
  }

  return (
    <>
      <Panel
        title="Invite a team member or co-admin"
        description="Choose a role and send a single-use code to the recipient. They have 24 hours to redeem it on the login page and verify their email by OTP. Approve their account below to enable access."
      >
        {mutation.error && <Notice tone="danger">{mutation.error}</Notice>}
        {mutation.success && <Notice tone="success">{mutation.success}</Notice>}
        {created?.invitationToken && (
          <Notice tone="success">
            <strong>Invitation code for {created.email}</strong>
            <br />
            <code style={{ wordBreak: "break-all" }}>{created.invitationToken}</code>
            <br />
            <span className="subtle">Redeem link:</span>
            <br />
            <code style={{ wordBreak: "break-all" }}>{inviteLink}</code>
            <br />
            <span className="subtle">
              {created.emailSent
                ? "The invitation email was also sent."
                : "Email delivery is not configured or failed; share this link or token securely with the invitee."}
            </span>
            <div className="form-actions" style={{ marginTop: 10 }}>
              <Button size="sm" onClick={() => copyInvitation(created.invitationToken, "Code")}>
                Copy code
              </Button>
              <Button size="sm" variant="ghost" onClick={() => copyInvitation(inviteLink, "Link")}>
                Copy link
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setCreated(null)}>
                Dismiss
              </Button>
            </div>
            {copyMessage && <span role="status" className="subtle">{copyMessage}</span>}
          </Notice>
        )}
        <form className="admin-form access-invite" onSubmit={createInvitation}>
          <div className="form-grid">
            <Field label="Recipient email">
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="person@example.com"
                required
              />
            </Field>
            <Field label="Permitted role" hint={PERMISSION_ROLES.find((option) => option.id === role)?.hint}>
              <select
                className="select"
                value={role}
                onChange={(event) => {
                  setRole(event.target.value);
                  if (event.target.value !== "team_member") setPermissions([]);
                }}
              >
                {PERMISSION_ROLES.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.id === "admin" ? "Administrator (Co-admin)" : option.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          {role === "team_member" && (
            <>
              <div className="access-permissions-heading">
                <strong>Assigned permissions</strong>
                <span>{permissions.length} selected</span>
              </div>
              <PermissionGrid selected={permissions} onToggle={togglePermission} />
            </>
          )}
          <div className="form-actions">
            <Button type="submit" disabled={mutation.pending || !email.trim()}>
              Invite member
            </Button>
          </div>
        </form>

        <AdminState loading={loading} error={error} onRetry={reload}>
          <AdminTable
            head={["Email", "Role", "Status", "Expires", "Actions"]}
            isEmpty={invitations.length === 0}
            emptyMessage="No invitations have been created."
          >
            {invitations.map((invitation) => (
              <tr key={invitation.id}>
                <td>{invitation.email}</td>
                <td>{invitation.role}</td>
                <td>{invitation.status}</td>
                <td>{invitation.expiresAt ? new Date(invitation.expiresAt).toLocaleString() : "—"}</td>
                <td>
                  {invitation.status === "active" || invitation.status === "expired" ? (
                    <div className="row wrap">
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={mutation.pending}
                        onClick={() => resendInvitation(invitation)}
                      >
                        Resend
                      </Button>
                      {invitation.status === "active" && (
                        <Button
                          size="sm"
                          variant="danger"
                          disabled={mutation.pending}
                          onClick={() => revokeInvitation(invitation)}
                        >
                          Revoke
                        </Button>
                      )}
                    </div>
                  ) : (
                    <span className="subtle">—</span>
                  )}
                </td>
              </tr>
            ))}
          </AdminTable>
        </AdminState>
      </Panel>
    </>
  );
}

function AdminAccountsPanel({ currentAdmin }) {
  const loader = useCallback(() => adminApi.accounts(), []);
  const { data, loading, refreshing, error, reload } = useAdminData(loader);
  const mutation = useAdminMutation();
  const accounts = data?.data || [];
  const [permissionAccount, setPermissionAccount] = useState(null);
  const [selectedPermissions, setSelectedPermissions] = useState([]);

  async function updateAccount(account, patch, successMessage = "Admin account updated.") {
    const result = await mutation.run(() => adminApi.updateAccount(account.id, patch), {
      successMessage,
    });
    if (result.ok) await reload();
    return result.ok;
  }

  function openPermissions(account) {
    setPermissionAccount(account);
    setSelectedPermissions(Array.isArray(account.permissions) ? account.permissions : []);
  }

  function toggleSelectedPermission(permission) {
    setSelectedPermissions((current) =>
      current.includes(permission)
        ? current.filter((item) => item !== permission)
        : [...current, permission],
    );
  }

  async function savePermissions() {
    if (!permissionAccount) return;
    const ok = await updateAccount(
      permissionAccount,
      { permissions: selectedPermissions },
      "Team member permissions updated.",
    );
    if (ok) setPermissionAccount(null);
  }

  return (
    <AdminState loading={loading} error={error} onRetry={reload}>
      <Panel
        title="Admin accounts"
        actions={
          <Button size="sm" variant="ghost" onClick={() => reload()} disabled={refreshing}>
            {refreshing ? "Refreshing..." : "Refresh accounts"}
          </Button>
        }
        description="Approve pending invitees, manage roles and permissions, suspend or revoke access. Server-side checks protect every change."
      >
        {mutation.error && <Notice tone="danger">{mutation.error}</Notice>}
        {mutation.success && <Notice tone="success">{mutation.success}</Notice>}
        <AdminTable
          head={["Account", "Role", "Status", "Access actions"]}
          isEmpty={accounts.length === 0}
          emptyMessage="No admin accounts are available."
        >
          {accounts.map((account) => {
            const isSelf = String(account.id) === String(currentAdmin?.id);
            return (
              <tr key={account.id}>
                <td>
                  <strong>{account.name}</strong>
                  <br />
                  <span className="subtle">{account.email}</span>
                </td>
                <td>
                  {isSelf ? (
                    <span>{account.role}</span>
                  ) : (
                    <select
                      className="select"
                      value={account.role}
                      disabled={mutation.pending}
                      onChange={(event) =>
                        updateAccount(account, { role: event.target.value }, "Admin role updated.")
                      }
                    >
                      {PERMISSION_ROLES.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  )}
                </td>
                <td>{account.status}</td>
                <td>
                  {isSelf ? (
                    <span className="subtle">Current account</span>
                  ) : (
                    <div className="row wrap">
                      {account.status !== "active" && (
                        <Button
                          size="sm"
                          disabled={mutation.pending}
                          onClick={() => updateAccount(account, { status: "active" }, "Admin account approved.")}
                        >
                          Approve / enable
                        </Button>
                      )}
                      {account.status === "active" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={mutation.pending}
                          onClick={() => updateAccount(account, { status: "suspended" }, "Admin account suspended.")}
                        >
                          Suspend
                        </Button>
                      )}
                      {account.status !== "revoked" && (
                        <Button
                          size="sm"
                          variant="danger"
                          disabled={mutation.pending}
                          onClick={() => updateAccount(account, { status: "revoked" }, "Admin access revoked.")}
                        >
                          Revoke
                        </Button>
                      )}
                      {account.role === "team_member" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={mutation.pending}
                          onClick={() => openPermissions(account)}
                        >
                          Permissions
                        </Button>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </AdminTable>
        <Modal
          open={Boolean(permissionAccount)}
          onClose={() => setPermissionAccount(null)}
          title="Assign team member permissions"
          description={permissionAccount ? `Choose the modules ${permissionAccount.email} may access. Owner-only capabilities cannot be assigned.` : ""}
          size="narrow"
          footer={
            <>
              <Button variant="ghost" onClick={() => setPermissionAccount(null)}>
                Cancel
              </Button>
              <Button disabled={mutation.pending} onClick={savePermissions}>
                Save permissions
              </Button>
            </>
          }
        >
          <PermissionGrid selected={selectedPermissions} onToggle={toggleSelectedPermission} />
        </Modal>
      </Panel>
    </AdminState>
  );
}

export function TeamAccess({ currentAdmin = getAdminUser(), embedded = false }) {
  if (!hasPermission(currentAdmin, ADMIN_PERMISSION.accountsManage)) return null;

  return (
    <>
      {!embedded && (
        <PageHeader
          eyebrow="SYSTEM"
          title="Team Access"
          description="Manage invitations, account approvals and permissions for the admin panel."
        />
      )}
      <div className="team-access-panels">
        <AdminInvitationsPanel />
        <AdminAccountsPanel currentAdmin={currentAdmin} />
      </div>
    </>
  );
}

export default function SettingsPage() {
  const {
    settings,
    updateSettings,
    resetWorkspace,
    audits,
    enquiryMeta,
    brief,
    portfolioMeta,
    testimonialMeta,
    serviceDrafts,
  } = useWorkspace();
  const [admin, setAdmin] = useState(() => getAdminUser());
  useEffect(() => {
    const syncAdmin = () => setAdmin(getAdminUser());
    window.addEventListener("nexcraft:session", syncAdmin);
    return () => window.removeEventListener("nexcraft:session", syncAdmin);
  }, []);
  const canManageAccounts = hasPermission(admin, ADMIN_PERMISSION.accountsManage);
  const canManageSettings = hasPermission(admin, ADMIN_PERMISSION.settingsManage);
  const visibleSections = SECTIONS.filter(
    (item) =>
      (item.id !== "accounts" || canManageAccounts) &&
      (item.id !== "website" || canManageSettings),
  );
  const [section, setSection] = useState("profile");
  const [profile, setProfile] = useState({
    name: settings.profile?.name || admin?.name || "",
    title: settings.profile?.title || "",
    phone: settings.profile?.phone || "",
  });
  const [website, setWebsite] = useState({
    ...settings.website,
    supportEmail:
      settings.website?.supportEmail || "supportnexcraft@gmail.com",
  });
  const [notice, setNotice] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);

  const localCounts = useMemo(
    () => [
      ["Audit reports", audits.length],
      ["Enquiry CRM notes", Object.keys(enquiryMeta || {}).length],
      ["Saved briefs", brief ? 1 : 0],
      ["Portfolio notes", Object.keys(portfolioMeta || {}).length],
      ["Testimonial notes", Object.keys(testimonialMeta || {}).length],
      ["Service notes", serviceDrafts.length],
    ],
    [audits, enquiryMeta, brief, portfolioMeta, testimonialMeta, serviceDrafts],
  );
  const localTotal = localCounts.reduce((sum, [, value]) => sum + value, 0);

  function flash(message) {
    setNotice(message);
  }

  function saveProfile() {
    updateSettings({ profile });
    flash("Profile preferences saved.");
  }

  function setTheme(theme) {
    updateSettings({ preferences: { ...settings.preferences, theme } });
  }

  function setDensity(density) {
    updateSettings({ preferences: { ...settings.preferences, density } });
  }

  function toggleNotification(key) {
    updateSettings({
      notifications: {
        ...settings.notifications,
        [key]: !settings.notifications[key],
      },
    });
  }

  function saveWebsite() {
    updateSettings({ website });
    flash("Website preferences saved.");
  }

  function handleReset() {
    resetWorkspace();
    setProfile({ name: admin?.name || "", title: "", phone: "" });
    setWebsite({
      siteName: "NexCraft",
      supportEmail: "supportnexcraft@gmail.com",
      bookingUrl: "",
      maintenanceMode: false,
    });
    setConfirmReset(false);
    flash("Local browser data has been reset.");
  }

  return (
    <>
      <PageHeader
        eyebrow="SYSTEM"
        title="Settings that keep the studio consistent."
        description="Profile, appearance, notifications, website preferences and access reference. Account credentials remain managed by the existing auth system."
        meta={
          <>
            <span>Signed in as {admin?.email || "an admin"}</span>
            <span>{localTotal} local record{localTotal === 1 ? "" : "s"}</span>
          </>
        }
        actions={<LocalBadge label="Preferences are local" />}
      />

      {notice && (
        <div style={{ marginBottom: 14 }}>
          <Notice
            tone="success"
            action={
              <button type="button" className="button button--plain button--sm" onClick={() => setNotice("")}>
                Dismiss
              </button>
            }
          >
            {notice}
          </Notice>
        </div>
      )}

      <div className="settings-layout">
        <aside className="settings-aside">
          <nav className="subnav" aria-label="Settings sections">
            {visibleSections.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={section === item.id ? "subnav-link is-active" : "subnav-link"}
                  onClick={() => setSection(item.id)}
                >
                  <Icon size={15} aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="settings-main">
          {section === "profile" && (
            <>
            <Panel title="Studio profile" description="Displayed on internal activity and the console header.">
              <div className="profile-card">
                <Avatar name={profile.name || admin?.name || "NexCraft"} size="lg" tone="forest" />
                <div>
                  <h2>{profile.name || "Studio administrator"}</h2>
                  <p>
                    {[profile.title || admin?.role, admin?.email].filter(Boolean).join(" · ") ||
                      "Administrator"}
                  </p>
                </div>
              </div>

              <div className="form-grid" style={{ marginTop: 16 }}>
                <Field label="Display name">
                  <input
                    value={profile.name}
                    onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))}
                    maxLength={120}
                    placeholder="Your name"
                  />
                </Field>
                <Field label="Role label">
                  <input
                    value={profile.title}
                    onChange={(event) => setProfile((current) => ({ ...current, title: event.target.value }))}
                    maxLength={120}
                    placeholder="e.g. Studio lead"
                  />
                </Field>
                <Field label="Contact number">
                  <input
                    value={profile.phone}
                    onChange={(event) => setProfile((current) => ({ ...current, phone: event.target.value }))}
                    maxLength={40}
                    placeholder="Optional"
                  />
                </Field>
                <Field label="Sign-in email" hint="Managed by the authentication system.">
                  <input value={admin?.email || ""} disabled readOnly />
                </Field>
              </div>
              <div className="form-actions" style={{ marginTop: 12 }}>
                <Button icon={Save} onClick={saveProfile}>
                  Save profile
                </Button>
              </div>
            </Panel>
            </>
          )}

          {section === "appearance" && (
            <Panel
              title="Appearance"
              description="Theme and density apply instantly across the whole console."
              actions={<LocalBadge />}
            >
              <h3 className="settings-section-title">Theme</h3>
              <p className="settings-section-sub">
                Ivory is the default studio look. Forest dim reduces glare in low light.
              </p>
              <div className="theme-choice-grid">
                {THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    className={settings.preferences.theme === theme.id ? "theme-choice is-active" : "theme-choice"}
                    onClick={() => setTheme(theme.id)}
                  >
                    <span className={`theme-swatch theme-swatch--${theme.swatch}`} aria-hidden="true">
                      {theme.swatch === "system" ? null : theme.swatch === "dim" ? <Moon size={10} /> : <Sun size={10} />}
                    </span>
                    {theme.label}
                    {settings.preferences.theme === theme.id && <Check size={13} aria-hidden="true" style={{ marginLeft: "auto" }} />}
                  </button>
                ))}
              </div>

              <div className="divider" style={{ margin: "18px 0" }} />

              <h3 className="settings-section-title">Density</h3>
              <p className="settings-section-sub">
                Compact tightens spacing for long working sessions.
              </p>
              <Segmented
                label="Density"
                value={settings.preferences.density}
                onChange={setDensity}
                options={[
                  { id: "comfortable", label: "Comfortable" },
                  { id: "compact", label: "Compact" },
                ]}
              />
            </Panel>
          )}

          {section === "notifications" && (
            <Panel
              title="Notifications"
              description="Preferences for in-console signals. No email is sent by this console."
              actions={<LocalBadge />}
            >
              {NOTIFICATIONS.map((item) => (
                <div className="settings-row" key={item.id}>
                  <div className="settings-row-copy">
                    <strong>{item.label}</strong>
                    <p>{item.hint}</p>
                  </div>
                  <div className="settings-row-control">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(settings.notifications[item.id])}
                      aria-label={item.label}
                      className={settings.notifications[item.id] ? "switch is-on" : "switch"}
                      onClick={() => toggleNotification(item.id)}
                    />
                  </div>
                </div>
              ))}
              <p className="subtle" style={{ margin: "10px 0 0" }}>
                These preferences shape the console only. Transactional email requires
                backend configuration.
              </p>
            </Panel>
          )}

          {section === "website" && canManageSettings && (
            <Panel
              title="Website preferences"
              description="Reference values for the public site. They are saved locally and do not alter the live website."
              actions={<LocalBadge />}
            >
              <div className="form-grid">
                <Field label="Site name">
                  <input
                    value={website.siteName}
                    onChange={(event) => setWebsite((current) => ({ ...current, siteName: event.target.value }))}
                    maxLength={120}
                  />
                </Field>
                <Field label="Support email">
                  <input
                    type="email"
                    value={website.supportEmail}
                    onChange={(event) => setWebsite((current) => ({ ...current, supportEmail: event.target.value }))}
                    placeholder="supportnexcraft@gmail.com"
                  />
                </Field>
                <Field label="Booking URL" className="field--full" hint="A scheduling link shown to prospective clients.">
                  <input
                    value={website.bookingUrl}
                    onChange={(event) => setWebsite((current) => ({ ...current, bookingUrl: event.target.value }))}
                    maxLength={300}
                    placeholder="https://"
                  />
                </Field>
              </div>

              <div className="divider" style={{ margin: "16px 0" }} />

              <div className="settings-row">
                <div className="settings-row-copy">
                  <strong>Maintenance notice</strong>
                  <p>
                    A local flag for planning. Toggling it does not take the public site
                    offline.
                  </p>
                </div>
                <div className="settings-row-control">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(website.maintenanceMode)}
                    aria-label="Maintenance notice"
                    className={website.maintenanceMode ? "switch is-on" : "switch"}
                    onClick={() =>
                      setWebsite((current) => ({ ...current, maintenanceMode: !current.maintenanceMode }))
                    }
                  />
                </div>
              </div>

              <div className="form-actions" style={{ marginTop: 12 }}>
                <Button icon={Save} onClick={saveWebsite}>
                  Save website preferences
                </Button>
              </div>
            </Panel>
          )}

          {section === "roles" && (
            <>
              <Panel
                title="Access reference"
                description="Permissions enforced by the backend for the existing account roles."
              >
                <div className="table-wrap">
                  <table className="permission-table">
                    <thead>
                      <tr>
                        <th>Area</th>
                        {PERMISSION_ROLES.map((role) => (
                          <th key={role.id}>{role.label}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {PERMISSION_AREAS.map((area) => (
                        <tr key={area.id}>
                          <td>{area.label}</td>
                          {PERMISSION_ROLES.map((role) => {
                            const level = STARTER_PERMISSIONS[role.id][area.id] || "none";
                            return (
                              <td key={role.id}>
                                <span className={`permission-cell permission-cell--${level}`}>
                                  {level}
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>

              <Panel title="Role definitions" description="How each role is intended to operate.">
                <div className="role-cards">
                  {PERMISSION_ROLES.map((role) => (
                    <div className="role-card" key={role.id}>
                      <strong>{role.label}</strong>
                      <span>{role.hint}</span>
                    </div>
                  ))}
                </div>
                <p className="subtle" style={{ margin: "12px 0 0" }}>
                  Onboarding is invitation-only. Invited accounts remain pending until an owner
                  approves them, and server checks remain authoritative for every request.
                </p>
              </Panel>
            </>
          )}

          {section === "accounts" && canManageAccounts && (
            <TeamAccess currentAdmin={admin} embedded />
          )}

          {section === "danger" && (
            <>
              <Panel
                title="Local browser data"
                description="Everything below is stored only in this browser. Clients, projects, team members and other API records are not touched by the reset."
              >
                <div className="kv-grid">
                  {localCounts.map(([label, value]) => (
                    <div className="kv" key={label}>
                      <span className="kv-label">{label}</span>
                      <span className="kv-value">{value}</span>
                    </div>
                  ))}
                </div>
              </Panel>

              <Panel
                className="danger-zone"
                title="Reset local browser data"
                description="Remove local audits, enquiry notes, saved briefs and draft notes from this browser."
              >
                <p className="subtle" style={{ marginTop: 0 }}>
                  This does not delete clients, projects, team members, enquiries, contacts,
                  portfolio, testimonials, FAQs or services. Those live in the database and
                  remain untouched.
                </p>
                <Button variant="danger" icon={RotateCcw} onClick={() => setConfirmReset(true)}>
                  Reset local data
                </Button>
              </Panel>
            </>
          )}

          <div className="local-banner">
            <Building2 size={16} aria-hidden="true" />
            <span>
              <strong>Workspace data is stored server-side.</strong> Clients, projects and
              team members live in the workspace database. Preferences on this page remain
              a local browser layer, while authentication and accounts use the backend.
            </span>
          </div>
        </div>
      </div>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset local browser data?"
        description="This removes local-only browser data. Server workspace records are not affected."
        size="narrow"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmReset(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleReset} icon={RotateCcw}>
              Reset local data
            </Button>
          </>
        }
      >
        <p className="subtle" style={{ margin: 0 }}>
          {localTotal} local browser record{localTotal === 1 ? "" : "s"} will be cleared,
          including audits, enquiry notes, draft notes and the saved brief. Server workspace
          records are not affected. This cannot be undone.
        </p>
      </Modal>
    </>
  );
}
