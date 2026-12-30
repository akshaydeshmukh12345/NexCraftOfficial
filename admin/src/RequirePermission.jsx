import { Link } from "react-router-dom";

import { getAdminUser } from "./auth";
import { firstPermittedPath } from "./navigation";
import { hasPermission } from "./permissions";

export default function RequirePermission({ permission, children }) {
  const admin = getAdminUser();

  if (hasPermission(admin, permission)) {
    return children;
  }

  return (
    <div className="state state--error" role="alert">
      <p>
        Access denied. Your account does not have permission to open this
        section, or it is still awaiting owner approval.
      </p>
      <Link className="button button--ghost button--sm" to={firstPermittedPath(admin)}>
        Go to an allowed section
      </Link>
    </div>
  );
}
