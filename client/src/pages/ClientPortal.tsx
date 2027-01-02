import { KeyRound, FolderKanban } from "lucide-react";
import {
  hasPortalSession, usePortalLoginMutation, usePortalLogoutMutation, usePortalProjectQuery,
} from "../services/baseApi";
import "./ClientPortal.css";

function dateLabel(value: string) {
  return value ? new Date(value + "T00:00:00").toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric",
  }) : "To be confirmed";
}

export default function ClientPortal() {
  const [login, signingIn] = usePortalLoginMutation();
  const [logout, signingOut] = usePortalLogoutMutation();
  const signedIn = hasPortalSession();
  const project = usePortalProjectQuery(undefined, {
    skip: !signedIn, pollingInterval: 30000, refetchOnFocus: true,
  });
  const data = project.currentData;
  const error = signingIn.error;
  const status = error && "status" in error ? error.status : null;

  return (
    <section className="about-card privacy-card client-portal">
      <span className="insights-eyebrow"><FolderKanban size={18} /> Client portal</span>
      {!signedIn ? (
        <form onSubmit={event => {
          event.preventDefault();
          signingOut.reset();
          const code = String(new FormData(event.currentTarget).get("code")).trim();
          login(code);
        }}>
          <h1>View your project</h1>
          <p>Enter the single-use code from your NexCraft email. Codes expire after 15 minutes.</p>
          <label htmlFor="portal-code">Access code</label>
          <input id="portal-code" name="code" required autoComplete="one-time-code"
            autoCapitalize="none" spellCheck={false} maxLength={32} />
          {error && <p role="alert">{status === 401 ? "Invalid or expired code. Ask your project contact for a new one."
            : status === 429 ? "Too many attempts. Please try again later." : "Unable to sign in. Please try again."}</p>}
          {project.isError && <p role="alert">Access ended. Ask your project contact for a new code.</p>}
          {signingOut.isError && <p role="alert">Signed out locally. Server sign-out could not be confirmed.</p>}
          <button className="insights-primary-btn" disabled={signingIn.isLoading || signingOut.isLoading}>
            <KeyRound size={16} /> {signingIn.isLoading ? "Signing in..." : "View project"}
          </button>
        </form>
      ) : (
        <>
          {project.isError ? (
            <div role="alert">Unable to load your project. <button className="insights-secondary-btn" onClick={project.refetch}>Retry</button></div>
          ) : data ? (
            <>
              <h1>{data.name}</h1>
              <p>{data.service}</p>
              <label htmlFor="delivery-progress">Overall progress - {data.progress}%</label>
              <progress id="delivery-progress" value={data.progress} max={100} />
              <dl>
                <div><dt>Status</dt><dd>{data.status.replaceAll("_", " ")}</dd></div>
                <div><dt>Current stage</dt><dd>{data.stage}</dd></div>
                <div><dt>Start date</dt><dd>{dateLabel(data.startDate)}</dd></div>
                <div><dt>Target date</dt><dd>{dateLabel(data.dueDate)}</dd></div>
              </dl>
            </>
          ) : <p role="status">Loading your project...</p>}
          <button className="insights-secondary-btn" onClick={() => { signingIn.reset(); logout(); }}>Sign out</button>
        </>
      )}
    </section>
  );
}
