export const MAX_FAILED_LOGIN_ATTEMPTS = 5;
export const LOGIN_LOCK_MS = 15 * 60 * 1000;

export function isLoginLocked(account, now = new Date()) {
  if (!account?.loginLockedUntil) return false;
  const lockedUntil = new Date(account.loginLockedUntil).getTime();
  return Number.isFinite(lockedUntil) && lockedUntil > now.getTime();
}

export function loginLockRetryAfterSeconds(account, now = new Date()) {
  if (!isLoginLocked(account, now)) return 0;
  return Math.max(1, Math.ceil((new Date(account.loginLockedUntil).getTime() - now.getTime()) / 1000));
}

export async function registerFailedLogin({
  AdminModel,
  accountId,
  currentAttempts = 0,
  now = new Date(),
}) {
  const attempts = Math.max(0, Number(currentAttempts) || 0) + 1;
  const locked = attempts >= MAX_FAILED_LOGIN_ATTEMPTS;
  const loginLockedUntil = locked ? new Date(now.getTime() + LOGIN_LOCK_MS) : null;

  await AdminModel.updateOne(
    { _id: accountId },
    {
      $set: {
        failedLoginAttempts: attempts,
        loginLockedUntil,
      },
    },
  );

  return { attempts, locked, loginLockedUntil };
}

export async function clearFailedLogins({ AdminModel, accountId }) {
  await AdminModel.updateOne(
    { _id: accountId },
    { $set: { failedLoginAttempts: 0, loginLockedUntil: null } },
  );
}
