import { useEffect, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import { adminApi } from "../api";
import { getToken, saveSession } from "../auth";
import PageMeta from "../PageMeta";
import { PUBLIC_SITE_URL } from "../config/urls";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryToken = searchParams.get("invitation")?.trim() || "";
  const initialInvitationToken = /^[a-f0-9]{64}$/i.test(queryToken) ? queryToken : "";
  const [mode, setMode] = useState(initialInvitationToken ? "signup" : "signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [emailLocked, setEmailLocked] = useState(false);
  const [invitationToken, setInvitationToken] = useState(initialInvitationToken);
  const [invitation, setInvitation] = useState(null);
  const [validatingInvitation, setValidatingInvitation] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);

  useEffect(() => {
    if (!resendCooldown) return undefined;
    const timer = window.setTimeout(
      () => setResendCooldown((seconds) => Math.max(0, seconds - 1)),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  if (getToken()) {
    return <Navigate to="/" replace />;
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setInvitation(null);
    setEmailLocked(false);
    setOtpSent(false);
    setOtp("");
    setPassword("");
    setConfirmPassword("");
    setError("");
    setSuccess("");
  }

  function handleInvitationTokenChange(value) {
    setInvitationToken(value);
    setInvitation(null);
    setEmailLocked(false);
    setOtpSent(false);
    setOtp("");
    setResendCooldown(0);
  }

  async function handleValidateInvitation() {
    setError("");
    setSuccess("");
    const token = invitationToken.trim();
    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return setError("Enter the 64-character invitation token from your invitation email.");
    }
    setValidatingInvitation(true);
    try {
      const result = await adminApi.validateInvitation({ token });
      const data = result.data || {};
      setInvitation(data);
      setEmail(data.email || "");
      setEmailLocked(true);
      setOtpSent(false);
      setSuccess(
        `Invitation valid for ${data.email}. Create your password and verify your email. An owner must approve the account before sign-in.`,
      );
      return undefined;
    } catch (validateError) {
      setInvitation(null);
      setEmailLocked(false);
      return setError(validateError.message || "This invitation is invalid, expired, or already used.");
    } finally {
      setValidatingInvitation(false);
    }
  }

  function requireInvitationToken() {
    const token = invitationToken.trim();
    if (!invitation || !/^[a-f0-9]{64}$/i.test(token)) {
      setError("Validate your single-use invitation token first.");
      return null;
    }
    return token;
  }

  async function handleSendCode() {
    setError("");
    setSuccess("");
    const cleanEmail = email.trim();
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError("Enter a valid email address first.");
      return;
    }
    const token = requireInvitationToken();
    if (!token) return;

    setSendingOtp(true);
    try {
      const result = await adminApi.sendSignupOtp({ email: cleanEmail, invitationToken: token });
      setOtpSent(true);
      setResendCooldown(60);
      setSuccess(result?.message || "Check your inbox for the verification code.");
    } catch (sendError) {
      setError(sendError.message || "Unable to send the verification code.");
    } finally {
      setSendingOtp(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      if (mode === "signup") {
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match.");
        }
        if (
          password.length < 12 ||
          !/[a-z]/.test(password) ||
          !/[A-Z]/.test(password) ||
          !/[0-9]/.test(password)
        ) {
          throw new Error(
            "Use at least 12 characters with lowercase, uppercase, and a number.",
          );
        }
        if (!/^\d{6}$/.test(otp)) {
          throw new Error("Enter the 6-digit email verification code.");
        }
        const token = invitationToken.trim();
        if (!invitation || !/^[a-f0-9]{64}$/i.test(token)) {
          throw new Error("Validate your single-use invitation token first.");
        }

        const result = await adminApi.register({
          name,
          email,
          password,
          otp,
          invitationToken: token,
        });
        setSuccess(result?.message || "Account created. Wait for owner approval before signing in.");
        setMode("signin");
        setPassword("");
        setConfirmPassword("");
        setOtp("");
        setInvitationToken("");
        setInvitation(null);
        setEmailLocked(false);
        setOtpSent(false);
        setResendCooldown(0);
        return;
      }

      if (mode === "forgot") {
        if (!EMAIL_PATTERN.test(email.trim())) {
          throw new Error("Enter your registered email address.");
        }
        if (!otpSent) {
          const result = await adminApi.forgotPasswordRequest({ email: email.trim() });
          setOtpSent(true);
          setResendCooldown(60);
          setSuccess(result?.message || "Verification code sent to your email.");
          return;
        }
        if (!/^\d{6}$/.test(otp)) {
          throw new Error("Enter the 6-digit verification code.");
        }
        if (password.length < 8) {
          throw new Error("New password must be at least 8 characters.");
        }
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match.");
        }
        const result = await adminApi.forgotPasswordReset({
          email: email.trim(),
          otp,
          password,
        });
        setSuccess(result?.message || "Password updated. You can now sign in.");
        setMode("signin");
        setPassword("");
        setConfirmPassword("");
        setOtp("");
        setOtpSent(false);
        setResendCooldown(0);
        return;
      }

      const result = await adminApi.login({ email, password });
      const payload = result?.data;
      if (!payload?.token || !payload?.admin) {
        throw new Error("The server did not complete sign-in.");
      }
      saveSession({ token: payload.token, admin: payload.admin });
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(requestError.message || "Unable to continue.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-screen">
      <PageMeta
        title={`${mode === "signup" ? "Create Account" : "Sign In"} | NexCraft Studio Console`}
        description="Secure access to the NexCraft studio console."
      />

      <aside className="login-aside">
        <div className="login-brand">
          <img className="brand-mark" src="/nexcraft.png" alt="" />
          <div>
            <strong>NexCraft</strong>
            <span>Studio console</span>
          </div>
        </div>

        <div className="login-story">
          <span className="eyebrow">PRIVATE / ADMIN ACCESS</span>
          <h1>
            Run the studio with <em>clarity.</em>
          </h1>
          <p>
            Enquiries, projects, client relationships and website content in one
            considered workspace. Built for the people doing the work, not for a
            dashboard template.
          </p>
        </div>

        <div className="login-points">
          <span>Enquiry CRM</span>
          <span>Delivery workspace</span>
          <span>Content control</span>
          <span>Growth insight</span>
        </div>
      </aside>

      <main className="login-main">
        <div className="login-panel">
          <span className="eyebrow">
            {mode === "signup"
              ? "INVITATION-ONLY ACCESS"
              : mode === "forgot"
                ? "PASSWORD RECOVERY"
                : "SECURE SIGN IN"}
          </span>
          <h2>
            {mode === "signup"
              ? "Redeem your invitation."
              : mode === "forgot"
                ? "Reset your password."
                : "Sign in to the studio."}
          </h2>
          <p>
            {mode === "signup"
              ? "Console accounts are invite-only. Validate your single-use invitation, verify your email, then wait for owner approval."
              : mode === "forgot"
                ? "Enter your registered admin email to receive a 6-digit verification code and set a new password."
                : "Use an administrator account to review enquiries, move projects forward and manage published content."}
          </p>

          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            {mode === "signup" && (
              <label className="admin-field">
                <span>Invitation Token</span>
                <div className="login-email-control">
                  <input
                    type="text"
                    name="invitationToken"
                    autoComplete="off"
                    spellCheck="false"
                    value={invitationToken}
                    onChange={(event) => handleInvitationTokenChange(event.target.value)}
                    placeholder="Single-use token from your invitation"
                    maxLength={64}
                    required
                  />
                  <button
                    type="button"
                    className="login-send-code"
                    onClick={handleValidateInvitation}
                    disabled={validatingInvitation || !invitationToken.trim()}
                  >
                    {validatingInvitation ? "Checking…" : invitation ? "Validated" : "Validate"}
                  </button>
                </div>
                {invitation && (
                  <span className="login-form-hint">
                    Invited as {invitation.role === "team_member" ? "team member" : invitation.role === "superadmin" ? "owner" : "administrator"}
                    {Array.isArray(invitation.permissions) && invitation.permissions.length > 0
                      ? ` · ${invitation.permissions.length} assigned permission${invitation.permissions.length === 1 ? "" : "s"}`
                      : ""}
                  </span>
                )}
              </label>
            )}

            {mode === "signup" && (
              <label className="admin-field">
                <span>Full Name</span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={100}
                  required
                />
              </label>
            )}

            {mode === "signup" ? (
              <div className="admin-field">
                <span>Email</span>
                <div className="login-email-control">
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={email}
                    disabled={emailLocked}
                    onChange={(event) => { setEmail(event.target.value); setOtpSent(false); }}
                    placeholder="you@nexcraft.com"
                    required
                  />
                  <button
                    type="button"
                    className="login-send-code"
                    onClick={handleSendCode}
                    disabled={sendingOtp || resendCooldown > 0 || !invitation}
                  >
                    {sendingOtp
                      ? "Sending…"
                      : resendCooldown > 0
                        ? `Resend in ${resendCooldown}s`
                        : otpSent
                          ? "Resend Code"
                          : "Send Code"}
                  </button>
                </div>
              </div>
            ) : (
              <label className="admin-field">
                <span>Email</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@nexcraft.com"
                  required
                />
              </label>
            )}

            {(mode === "signup" || (mode === "forgot" && otpSent)) && (
              <label className="admin-field">
                <span>Email Verification Code</span>
                <input
                  type="text"
                  name="otp"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="6-digit code"
                  maxLength={6}
                  required
                />
              </label>
            )}

            {(mode !== "forgot" || otpSent) && (
              <label className="admin-field">
                <span>{mode === "forgot" ? "New Password" : "Password"}</span>
                <input
                  type="password"
                  name="password"
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={mode === "forgot" ? "At least 8 characters" : "Your password"}
                  minLength={mode === "signup" ? 12 : mode === "forgot" ? 8 : undefined}
                  maxLength={128}
                  required
                />
              </label>
            )}

            {(mode === "signup" || (mode === "forgot" && otpSent)) && (
              <>
                <label className="admin-field">
                  <span>Confirm Password</span>
                  <input
                    type="password"
                    name="confirmPassword"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    maxLength={128}
                    required
                  />
                </label>
                {mode === "signup" && (
                  <span className="login-form-hint">
                    Use 12 or more characters with lowercase, uppercase, and a number.
                  </span>
                )}
              </>
            )}

            {success && (
              <p className="login-success" role="status">
                {success}
              </p>
            )}
            {error && (
              <p className="admin-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="button" disabled={submitting}>
              {submitting
                ? mode === "signup"
                  ? "Creating account…"
                  : mode === "forgot"
                    ? otpSent
                      ? "Resetting password…"
                      : "Sending code…"
                    : "Signing in…"
                : mode === "signup"
                  ? "Create Account"
                  : mode === "forgot"
                    ? otpSent
                      ? "Reset Password"
                      : "Send Reset Code"
                    : "Sign In"}
            </button>

            {mode === "signin" ? (
              <>
                <button
                  type="button"
                  className="login-mode-link"
                  onClick={() => switchMode("forgot")}
                >
                  Forgot password?
                </button>
                <button
                  type="button"
                  className="login-mode-link"
                  onClick={() => switchMode("signup")}
                >
                  Redeem an invitation
                </button>
              </>
            ) : (
              <button
                type="button"
                className="login-mode-link"
                onClick={() => switchMode("signin")}
              >
                Already have an account? Sign in
              </button>
            )}
          </form>

          <footer className="login-foot">
            <span>Private console · no public indexing</span>
            <a href={PUBLIC_SITE_URL} target="_blank" rel="noreferrer">
              View website <ArrowUpRight size={11} aria-hidden="true" />
            </a>
          </footer>
        </div>
      </main>
    </div>
  );
}
